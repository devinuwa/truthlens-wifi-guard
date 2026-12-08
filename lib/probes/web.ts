import { PROBE_TOKEN } from "../probe-token";
import type { Probe, ProbeResult } from "./types";

/**
 * The web implementation of the probe suite. Every probe runs from the
 * browser over the network the student is currently connected to, never
 * throws, and always comes back with a plain-language finding.
 */

const TIMEOUT_MS = 8000;

function fetchWithTimeout(
  input: string,
  init: RequestInit = {},
  timeoutMs = TIMEOUT_MS,
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  return fetch(input, { ...init, signal: controller.signal }).finally(() =>
    clearTimeout(timer),
  );
}

interface NetworkInformationLike {
  type?: string;
  effectiveType?: string;
  downlink?: number;
}

/** What kind of connection the device says it is using. */
export const connectionInfoProbe: Probe = {
  id: "connection",
  label: "Connection type",
  async run(): Promise<ProbeResult> {
    const base = { id: this.id, label: this.label };
    const conn = (
      navigator as Navigator & {
        connection?: NetworkInformationLike;
      }
    ).connection;
    if (!conn || (!conn.effectiveType && !conn.type)) {
      return {
        ...base,
        status: "unavailable",
        finding:
          "This browser does not share connection details, so we could not check the connection type.",
      };
    }
    const parts: string[] = [];
    if (conn.type) parts.push(`a ${conn.type} connection`);
    if (conn.effectiveType)
      parts.push(`running at roughly ${conn.effectiveType.toUpperCase()} speed`);
    if (typeof conn.downlink === "number")
      parts.push(`with an estimated speed of about ${conn.downlink} megabits per second`);
    return {
      ...base,
      status: "pass",
      finding: `Your device reports ${parts.join(", ")}.`,
    };
  },
};

/**
 * Interception / captive-portal probe: ask our own server for a fixed,
 * known answer. A healthy network delivers it untouched. A login portal
 * or an intercepting network redirects it, replaces it, or blocks it.
 */
export const portalProbe: Probe = {
  id: "portal",
  label: "Interception check",
  async run(): Promise<ProbeResult> {
    const base = { id: this.id, label: this.label };
    let res: Response;
    try {
      res = await fetchWithTimeout("/api/probe", { cache: "no-store" });
    } catch {
      return {
        ...base,
        status: "caution",
        signal: "blocked",
        finding:
          "Our test page could not be reached at all. This network may be blocking it, or the connection dropped while we checked.",
      };
    }
    if (res.redirected) {
      return {
        ...base,
        status: "fail",
        signal: "interception",
        finding:
          "Our test page was sent somewhere else instead of answering directly. This network may be intercepting connections or holding them at a login page.",
      };
    }
    let body: unknown = null;
    try {
      body = await res.json();
    } catch {
      body = null;
    }
    const token =
      body && typeof body === "object" && "token" in body
        ? (body as { token?: unknown }).token
        : undefined;
    if (!res.ok || token !== PROBE_TOKEN) {
      return {
        ...base,
        status: "fail",
        signal: "interception",
        finding:
          "Our test page answered, but the answer was changed on the way. Something on this network is touching the traffic that passes through it.",
      };
    }
    return {
      ...base,
      status: "pass",
      finding:
        "Our test page answered exactly as expected — nothing was added, removed, or sent somewhere else.",
    };
  },
};

interface DohResponse {
  Status?: number;
  Answer?: unknown[];
}

async function dohQuery(name: string): Promise<DohResponse> {
  const url = `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(
    name,
  )}&type=A`;
  const res = await fetchWithTimeout(url, {
    headers: { Accept: "application/dns-json" },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`DoH lookup failed: ${res.status}`);
  return (await res.json()) as DohResponse;
}

/** Address-book sanity: a well-known name should resolve to a real address. */
export const dnsSanityProbe: Probe = {
  id: "dns-known",
  label: "Address book — known name",
  async run(): Promise<ProbeResult> {
    const base = { id: this.id, label: this.label };
    try {
      const data = await dohQuery("example.com");
      if (data.Status === 0 && Array.isArray(data.Answer) && data.Answer.length > 0) {
        return {
          ...base,
          status: "pass",
          finding:
            "A well-known website name resolved to a real address, the way it should.",
        };
      }
      return {
        ...base,
        status: "caution",
        signal: "weak",
        finding:
          "A well-known website name did not resolve cleanly. The address book on this network may be unreliable.",
      };
    } catch {
      return {
        ...base,
        status: "unavailable",
        finding:
          "The address-book check could not run — the lookup service was unreachable from this network.",
      };
    }
  },
};

/**
 * Address-book honesty: a made-up name must NOT resolve. If the network
 * answers for a name that does not exist, its address book is inventing
 * answers — a classic sign of tampering or of an advertising redirect.
 */
export const dnsWildcardProbe: Probe = {
  id: "dns-fake",
  label: "Address book — made-up name",
  async run(): Promise<ProbeResult> {
    const base = { id: this.id, label: this.label };
    const randomLabel = `twg-${Math.random().toString(36).slice(2, 12)}`;
    try {
      const data = await dohQuery(`${randomLabel}.example.com`);
      if (data.Status === 3) {
        return {
          ...base,
          status: "pass",
          finding:
            "A made-up website name was correctly reported as not existing. The address book is answering honestly.",
        };
      }
      if (data.Status === 0 && Array.isArray(data.Answer) && data.Answer.length > 0) {
        return {
          ...base,
          status: "fail",
          signal: "dns-hijack",
          finding:
            "This network answered for a website name that does not exist — a sign its address book may be tampered with.",
        };
      }
      return {
        ...base,
        status: "caution",
        signal: "weak",
        finding:
          "The address book gave an unclear answer for a made-up website name, so we cannot fully trust it.",
      };
    } catch {
      return {
        ...base,
        status: "unavailable",
        finding:
          "The made-up-name check could not run — the lookup service was unreachable from this network.",
      };
    }
  },
};

/**
 * Secure-page probe: a well-known HTTPS endpoint should load without the
 * network interfering. With `no-cors` the request resolves as an opaque
 * response when it gets through; a rejection means something stopped it.
 */
export const httpsProbe: Probe = {
  id: "https",
  label: "Secure page check",
  async run(): Promise<ProbeResult> {
    const base = { id: this.id, label: this.label };
    try {
      await fetchWithTimeout("https://www.google.com/generate_204", {
        mode: "no-cors",
        cache: "no-store",
      });
      return {
        ...base,
        status: "pass",
        finding: "A secure page loaded without interference from this network.",
      };
    } catch {
      return {
        ...base,
        status: "caution",
        signal: "weak",
        finding:
          "A secure page did not load cleanly. Some secure pages may struggle on this network.",
      };
    }
  },
};

/** The full web probe suite, in the order shown to the student. */
export const webProbes: Probe[] = [
  connectionInfoProbe,
  portalProbe,
  dnsSanityProbe,
  dnsWildcardProbe,
  httpsProbe,
];

/**
 * Run every probe in order, reporting each result as it lands so the UI
 * can show progress. Never throws.
 */
export async function runAllProbes(
  probes: Probe[] = webProbes,
  onResult?: (result: ProbeResult) => void,
): Promise<ProbeResult[]> {
  const results: ProbeResult[] = [];
  for (const probe of probes) {
    let result: ProbeResult;
    try {
      result = await probe.run();
    } catch {
      result = {
        id: probe.id,
        label: probe.label,
        status: "unavailable",
        finding: "This check could not run on this device.",
      };
    }
    results.push(result);
    onResult?.(result);
  }
  return results;
}
