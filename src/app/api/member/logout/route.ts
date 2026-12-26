import { NextRequest, NextResponse } from "next/server";
import { getClearMemberCookieConfig } from "@/lib/member-auth";

export async function POST(request: NextRequest) {
  const isHttps =
    request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() ===
      "https" || request.nextUrl.protocol === "https:";
  const res = NextResponse.json({ ok: true });
  res.cookies.set(getClearMemberCookieConfig(isHttps));
  return res;
}
