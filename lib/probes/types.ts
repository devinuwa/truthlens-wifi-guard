/**
 * The probe adapter interface.
 *
 * Every check the app runs is a `Probe`: a small, self-contained test that
 * returns a plain-language result. The web implementation lives in
 * `web.ts`. An Android wrapper can later supply its own probes (reading the
 * real network name, encryption type, and signal strength from the phone)
 * through this same interface, and the verdict engine will not need to
 * change — it only ever sees `ProbeResult` values.
 */

export type ProbeStatus = "pass" | "caution" | "fail" | "unavailable";

/**
 * Machine-readable flags the verdict engine keys off. Findings are for
 * people; signals are for rules.
 *
 * - "interception": something answered in place of the real destination,
 *   or sent our request somewhere else.
 * - "dns-hijack": the network's address book answered for a name that does
 *   not exist, which means its answers cannot be trusted.
 * - "blocked": a request could not get through at all.
 * - "weak": a check behaved oddly but proves nothing on its own.
 */
export type ProbeSignal = "interception" | "dns-hijack" | "blocked" | "weak";

export interface ProbeResult {
  id: string;
  label: string;
  status: ProbeStatus;
  /** One plain-language sentence describing what the check found. */
  finding: string;
  signal?: ProbeSignal;
}

export interface Probe {
  id: string;
  label: string;
  run: () => Promise<ProbeResult>;
}
