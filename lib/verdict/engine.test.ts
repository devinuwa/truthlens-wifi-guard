import { describe, expect, it } from "vitest";
import type { ProbeResult } from "../probes/types";
import { judge } from "./engine";

function result(partial: Partial<ProbeResult> & { id: string }): ProbeResult {
  return {
    label: partial.id,
    status: "pass",
    finding: `${partial.id} finding`,
    ...partial,
  };
}

const allPass: ProbeResult[] = [
  result({ id: "connection" }),
  result({ id: "portal" }),
  result({ id: "dns-known" }),
  result({ id: "dns-fake" }),
  result({ id: "https" }),
];

describe("judge", () => {
  it("says Looks safe when every check passes", () => {
    const verdict = judge(allPass);
    expect(verdict.level).toBe("safe");
    expect(verdict.title).toBe("Looks safe");
    expect(verdict.reasons).toContain("We found no warning signs on this network.");
    expect(verdict.advice).not.toBe("");
  });

  it("never claims a network is 100% safe", () => {
    const verdict = judge(allPass);
    const text = [verdict.title, verdict.advice, ...verdict.reasons].join(" ");
    expect(text).not.toMatch(/100\s?%/);
    expect(text).not.toMatch(/completely safe|totally safe|guaranteed/i);
  });

  it("says Use with care when a check raises a caution", () => {
    const verdict = judge([
      ...allPass.slice(0, 4),
      result({ id: "https", status: "caution", signal: "weak", finding: "Secure page struggled." }),
    ]);
    expect(verdict.level).toBe("care");
    expect(verdict.title).toBe("Use with care");
    expect(verdict.reasons).toContain("Secure page struggled.");
  });

  it("says Use with care when a check fails without signs of tampering", () => {
    const verdict = judge([
      ...allPass.slice(0, 4),
      result({ id: "https", status: "fail", finding: "Secure page failed." }),
    ]);
    expect(verdict.level).toBe("care");
    expect(verdict.reasons).toContain("Secure page failed.");
  });

  it("a plain failure caps the verdict at Use with care, never Looks safe", () => {
    const verdict = judge([
      result({ id: "a" }),
      result({ id: "b" }),
      result({ id: "c", status: "fail", finding: "Something failed." }),
    ]);
    expect(verdict.level).toBe("care");
  });

  it("says Avoid sensitive logins when the portal probe sees interception", () => {
    const verdict = judge([
      ...allPass.slice(0, 4),
      result({
        id: "portal",
        status: "fail",
        signal: "interception",
        finding: "Test page was sent somewhere else.",
      }),
    ]);
    expect(verdict.level).toBe("avoid");
    expect(verdict.title).toBe("Avoid sensitive logins");
    expect(verdict.reasons).toContain("Test page was sent somewhere else.");
  });

  it("says Avoid sensitive logins when the address book answers for a made-up name", () => {
    const verdict = judge([
      ...allPass.slice(0, 4),
      result({
        id: "dns-fake",
        status: "fail",
        signal: "dns-hijack",
        finding: "Answered for a name that does not exist.",
      }),
    ]);
    expect(verdict.level).toBe("avoid");
    expect(verdict.reasons).toContain("Answered for a name that does not exist.");
  });

  it("tampering beats cautions and passes combined", () => {
    const verdict = judge([
      result({ id: "a" }),
      result({ id: "b", status: "caution", finding: "A caution." }),
      result({
        id: "portal",
        status: "fail",
        signal: "interception",
        finding: "Intercepted.",
      }),
    ]);
    expect(verdict.level).toBe("avoid");
    expect(verdict.reasons).toContain("Intercepted.");
    expect(verdict.reasons).toContain("A caution.");
  });

  it("says Use with care when every probe is unavailable", () => {
    const verdict = judge([
      result({ id: "a", status: "unavailable", finding: "Could not run." }),
      result({ id: "b", status: "unavailable", finding: "Could not run." }),
      result({ id: "c", status: "unavailable", finding: "Could not run." }),
    ]);
    expect(verdict.level).toBe("care");
    expect(verdict.reasons.join(" ")).toMatch(/could not run enough checks/i);
  });

  it("says Use with care when only one check completes, even if it passes", () => {
    const verdict = judge([
      result({ id: "a" }),
      result({ id: "b", status: "unavailable", finding: "Could not run." }),
      result({ id: "c", status: "unavailable", finding: "Could not run." }),
    ]);
    expect(verdict.level).toBe("care");
  });

  it("allows Looks safe when enough checks pass and the rest are unavailable", () => {
    const verdict = judge([
      result({ id: "a" }),
      result({ id: "b" }),
      result({ id: "c", status: "unavailable", finding: "Could not run." }),
      result({ id: "d", status: "unavailable", finding: "Could not run." }),
    ]);
    expect(verdict.level).toBe("safe");
  });

  it("handles an empty result set without crashing", () => {
    const verdict = judge([]);
    expect(verdict.level).toBe("care");
    expect(verdict.reasons.length).toBeGreaterThan(0);
  });
});
