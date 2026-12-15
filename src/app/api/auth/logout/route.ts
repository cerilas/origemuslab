import { NextRequest, NextResponse } from "next/server";
import { getClearSessionCookieConfig } from "@/lib/auth";

export async function POST(request: NextRequest) {
  const isHttps =
    request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() ===
      "https" || request.nextUrl.protocol === "https:";
  const res = NextResponse.json({ authenticated: false });
  res.cookies.set(getClearSessionCookieConfig(isHttps));
  return res;
}
