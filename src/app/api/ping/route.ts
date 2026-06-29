import { NextResponse } from "next/server";

// Keep-warm / health endpoint (family pattern).
export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json({ ok: true, service: "airfarecompare" });
}
