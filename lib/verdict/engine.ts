import type { ProbeResult } from "../probes/types";

/**
 * The verdict engine. Pure and independent of where probe results came
 * from: today the web probe suite, tomorrow an Android wrapper feeding the
 * same shapes. Every rule here is explainable in one sentence, and the
 * reasons list quotes the actual findings so a student can see *why*.
 *
 * The rules, in order:
 *  1. Any sign of interception or a tampered address book
 *     → "Avoid sensitive logins". These mean someone or something on the
 *     network is touching traffic, so passwords do not belong here.
 *  2. Any failed check, any caution, or too few checks completing to
 *     judge → "Use with care". Nothing proved tampering, but the network
 *     did not earn full trust either.
 *  3. Everything that ran passed → "Looks safe". We never say a network
 *     is "100% safe" — only that we found no warning signs.
 */

export type VerdictLevel = "safe" | "care" | "avoid";

export interface Verdict {
  level: VerdictLevel;
  title: string;
  /** The "what to do" line for this verdict. */
  advice: string;
  /** Plain-language reasons, quoting the findings behind the verdict. */
  reasons: string[];
}

const ADVICE: Record<VerdictLevel, string> = {
  safe: "You can use this network for your schoolwork and sign-ins. Keep your usual care: look for the padlock on pages where you type a password.",
  care: "Fine for reading, videos, and general browsing. For sign-ins and anything private, your own mobile data is the safer choice.",
  avoid:
    "Do not sign in to email, banking, or school accounts on this network. Use your own mobile data for anything private, and switch Wi-Fi off when you are done.",
};

const TITLES: Record<VerdictLevel, string> = {
  safe: "Looks safe",
  care: "Use with care",
  avoid: "Avoid sensitive logins",
};

/** How many checks must actually complete before "Looks safe" is allowed. */
const MIN_COMPLETED_CHECKS = 2;

export function judge(results: ProbeResult[]): Verdict {
  const completed = results.filter((r) => r.status !== "unavailable");
  const tampered = results.some(
    (r) => r.signal === "interception" || r.signal === "dns-hijack",
  );
  const failed = results.filter((r) => r.status === "fail");
  const cautions = results.filter((r) => r.status === "caution");

  if (tampered) {
    const reasons = results
      .filter(
        (r) =>
          r.signal === "interception" ||
          r.signal === "dns-hijack" ||
          r.status === "fail" ||
          r.status === "caution",
      )
      .map((r) => r.finding);
    return {
      level: "avoid",
      title: TITLES.avoid,
      advice: ADVICE.avoid,
      reasons,
    };
  }

  if (failed.length > 0 || cautions.length > 0 || completed.length < MIN_COMPLETED_CHECKS) {
    const reasons = [...failed, ...cautions].map((r) => r.finding);
    if (completed.length < MIN_COMPLETED_CHECKS) {
      reasons.push(
        "We could not run enough checks on this network to judge it properly, so treat it with care until you can check again.",
      );
    }
    if (reasons.length === 0) {
      reasons.push("Some checks did not pass cleanly.");
    }
    return {
      level: "care",
      title: TITLES.care,
      advice: ADVICE.care,
      reasons,
    };
  }

  return {
    level: "safe",
    title: TITLES.safe,
    advice: ADVICE.safe,
    reasons: [
      ...results.filter((r) => r.status === "pass").map((r) => r.finding),
      "We found no warning signs on this network.",
    ],
  };
}
