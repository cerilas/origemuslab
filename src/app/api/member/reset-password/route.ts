import { NextRequest, NextResponse } from "next/server";
import { query } from "@/db/client";
import { ensureDbReady } from "@/db/init";
import { hashPassword } from "@/lib/auth";
import {
  getMemberCookieConfig,
  hashResetToken,
  signMemberToken,
} from "@/lib/member-auth";

export async function POST(request: NextRequest) {
  try {
    await ensureDbReady();
    const body = (await request.json()) as {
      token?: string;
      password?: string;
    };

    const rawToken = (body.token || "").trim();
    const password = body.password || "";

    if (!rawToken) {
      return NextResponse.json(
        { error: "Sıfırlama bağlantısı geçersiz veya eksik." },
        { status: 400 }
      );
    }
    if (password.length < 6) {
      return NextResponse.json(
        { error: "Yeni şifre en az 6 karakter olmalıdır." },
        { status: 400 }
      );
    }

    const tokenHash = hashResetToken(rawToken);
    const { rows } = await query<{
      reset_id: number;
      member_id: number;
      email: string;
      full_name: string;
      affiliation: string;
      title_role: string;
      bio: string;
      created_at: string | Date;
    }>(
      `SELECT r.id AS reset_id, m.id AS member_id, m.email, m.full_name, m.affiliation, m.title_role, m.bio, m.created_at
       FROM member_password_resets r
       JOIN site_members m ON m.id = r.member_id
       WHERE r.token_hash = $1
         AND r.used_at IS NULL
         AND r.expires_at > NOW()
         AND m.is_active = TRUE
       LIMIT 1`,
      [tokenHash]
    );

    const record = rows[0];
    if (!record) {
      return NextResponse.json(
        { error: "Sıfırlama bağlantısı geçersiz veya süresi dolmuş." },
        { status: 400 }
      );
    }

    const passwordHash = hashPassword(password);
    await query(
      "UPDATE site_members SET password_hash = $1, updated_at = NOW() WHERE id = $2",
      [passwordHash, record.member_id]
    );
    await query(
      "UPDATE member_password_resets SET used_at = NOW() WHERE id = $1",
      [record.reset_id]
    );

    const isHttps =
      request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() ===
        "https" || request.nextUrl.protocol === "https:";
    const sessionToken = signMemberToken(Number(record.member_id), record.email);

    const res = NextResponse.json({
      ok: true,
      member: {
        id: Number(record.member_id),
        full_name: record.full_name,
        email: record.email,
        affiliation: record.affiliation || "",
        title_role: record.title_role || "",
        bio: record.bio || "",
        created_at:
          record.created_at instanceof Date
            ? record.created_at.toISOString()
            : String(record.created_at),
      },
    });
    res.cookies.set(getMemberCookieConfig(sessionToken, isHttps));
    return res;
  } catch (error) {
    console.error("POST /api/member/reset-password error:", error);
    return NextResponse.json(
      { error: "Şifre güncellenemedi." },
      { status: 500 }
    );
  }
}
