/**
 * The fixed token our own /api/probe endpoint answers with.
 * The portal/interception probe compares the response against this value:
 * if a network swaps, blocks, or redirects the answer, the token will not
 * match and the probe reports what it found.
 */
export const PROBE_TOKEN = "truthlens-wifi-guard::probe::v1";
