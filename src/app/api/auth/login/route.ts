import { NextRequest, NextResponse } from "next/server";
import { query } from "@/db/client";
import { ensureDbReady } from "@/db/init";
import {
  getSessionCookieConfig,
  signSessionToken,
  verifyPassword,
} from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    await ensureDbReady();
    const body = (await request.json()) as {
      username?: string;
      password?: string;
    };
    const username = (body.username || "").trim();
    const password = body.password || "";

    if (!username || !password) {
      return NextResponse.json(
        { error: "Username and password are required" },
        { status: 400 }
      );
    }

    const { rows } = await query<{ username: string; password_hash: string }>(
      "SELECT username, password_hash FROM admin_users WHERE username = $1",
      [username]
    );
    const user = rows[0];

    if (!user || !verifyPassword(password, user.password_hash)) {
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 }
      );
    }

    const token = signSessionToken(user.username);
    const res = NextResponse.json({
      authenticated: true,
      username: user.username,
    });
    res.cookies.set(getSessionCookieConfig(token));
    return res;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json({ error: "Login failed" }, { status: 500 });
  }
}
