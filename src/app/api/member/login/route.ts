import { NextRequest, NextResponse } from "next/server";
import { query } from "@/db/client";
import { ensureDbReady } from "@/db/init";
import { verifyPassword } from "@/lib/auth";
import {
  getMemberCookieConfig,
  signMemberToken,
} from "@/lib/member-auth";

export async function POST(request: NextRequest) {
  try {
    await ensureDbReady();
    const body = (await request.json()) as {
      email?: string;
      password?: string;
    };

    const email = (body.email || "").trim().toLowerCase();
    const password = body.password || "";

    if (!email || !password) {
      return NextResponse.json(
        { error: "E-posta ve şifre zorunludur." },
        { status: 400 }
      );
    }

    const { rows } = await query<{
      id: number;
      full_name: string;
      email: string;
      password_hash: string;
      affiliation: string;
      title_role: string;
      bio: string;
      is_active: boolean;
      created_at: string | Date;
    }>(
      `SELECT id, full_name, email, password_hash, affiliation, title_role, bio, is_active, created_at
       FROM site_members
       WHERE LOWER(email) = LOWER($1)
       LIMIT 1`,
      [email]
    );

    const member = rows[0];
    if (!member || !verifyPassword(password, member.password_hash)) {
      return NextResponse.json(
        { error: "E-posta veya şifre hatalı." },
        { status: 401 }
      );
    }

    if (!member.is_active) {
      return NextResponse.json(
        { error: "Üyelik hesabınız şu anda pasif durumda." },
        { status: 403 }
      );
    }

    const isHttps =
      request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() ===
        "https" || request.nextUrl.protocol === "https:";
    const token = signMemberToken(Number(member.id), member.email);

    const res = NextResponse.json({
      authenticated: true,
      member: {
        id: Number(member.id),
        full_name: member.full_name,
        email: member.email,
        affiliation: member.affiliation || "",
        title_role: member.title_role || "",
        bio: member.bio || "",
        created_at:
          member.created_at instanceof Date
            ? member.created_at.toISOString()
            : String(member.created_at),
      },
    });
    res.cookies.set(getMemberCookieConfig(token, isHttps));
    return res;
  } catch (error) {
    console.error("POST /api/member/login error:", error);
    return NextResponse.json(
      { error: "Giriş yapılamadı." },
      { status: 500 }
    );
  }
}
