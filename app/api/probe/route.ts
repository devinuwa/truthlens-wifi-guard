import { NextResponse } from "next/server";
import { PROBE_TOKEN } from "@/lib/probe-token";

/**
 * The fixed, known answer the interception probe checks against.
 * A healthy network delivers this untouched. A login portal or an
 * intercepting network redirects it, replaces it, or blocks it — and the
 * probe reports exactly that.
 */
export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json(
    { ok: true, token: PROBE_TOKEN },
    {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    },
  );
}
