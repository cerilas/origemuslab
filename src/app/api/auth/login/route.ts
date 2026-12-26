import { NextRequest, NextResponse } from "next/server";
import { query } from "@/db/client";
import { ensureDbReady } from "@/db/init";
import {
  getSessionCookieConfig,
  hashPassword,
  safeEqualString,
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

    const isHttps =
      request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() ===
        "https" || request.nextUrl.protocol === "https:";

    const { rows } = await query<{
      username: string;
      password_hash: string;
      is_active: boolean;
    }>(
      `SELECT username, password_hash, is_active
       FROM admin_users
       WHERE LOWER(username) = LOWER($1)
          OR (email <> '' AND LOWER(email) = LOWER($1))
       LIMIT 1`,
      [username]
    );
    const user = rows[0];

    if (user && !user.is_active) {
      return NextResponse.json(
        { error: "This account is currently disabled." },
        { status: 403 }
      );
    }

    let authenticatedUsername: string | null =
      user && verifyPassword(password, user.password_hash)
        ? user.username
        : null;

    if (!authenticatedUsername) {
      const envUser = (process.env.ADMIN_USERNAME || "admin").trim();
      const envPass = process.env.ADMIN_PASSWORD;
      if (
        envPass &&
        username.toLowerCase() === envUser.toLowerCase() &&
        (safeEqualString(password, envPass) ||
          safeEqualString(password, envPass.trim()))
      ) {
        const syncedHash = hashPassword(password);
        await query(
          `INSERT INTO admin_users (username, password_hash, full_name, role, is_active, updated_at)
           VALUES ($1, $2, 'Super Admin', 'super_admin', TRUE, NOW())
           ON CONFLICT (username) DO UPDATE
           SET password_hash = EXCLUDED.password_hash,
               role = 'super_admin',
               is_active = TRUE,
               updated_at = NOW()`,
          [envUser, syncedHash]
        );
        authenticatedUsername = envUser;
      }
    }

    if (!authenticatedUsername) {
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 }
      );
    }

    const token = signSessionToken(authenticatedUsername);
    const res = NextResponse.json({
      authenticated: true,
      username: authenticatedUsername,
    });
    res.cookies.set(getSessionCookieConfig(token, isHttps));
    return res;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json({ error: "Login failed" }, { status: 500 });
  }
}
