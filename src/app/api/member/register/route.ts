import { NextRequest, NextResponse } from "next/server";
import { query } from "@/db/client";
import { ensureDbReady } from "@/db/init";
import { hashPassword } from "@/lib/auth";
import {
  getMemberCookieConfig,
  signMemberToken,
} from "@/lib/member-auth";

export async function POST(request: NextRequest) {
  try {
    await ensureDbReady();
    const body = (await request.json()) as {
      full_name?: string;
      email?: string;
      password?: string;
      affiliation?: string;
      title_role?: string;
    };

    const fullName = (body.full_name || "").trim();
    const email = (body.email || "").trim().toLowerCase();
    const password = body.password || "";
    const affiliation = (body.affiliation || "").trim();
    const titleRole = (body.title_role || "").trim();

    if (!fullName || fullName.length < 2) {
      return NextResponse.json(
        { error: "Ad soyad en az 2 karakter olmalıdır." },
        { status: 400 }
      );
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Geçerli bir e-posta adresi girin." },
        { status: 400 }
      );
    }
    if (password.length < 6) {
      return NextResponse.json(
        { error: "Şifre en az 6 karakter olmalıdır." },
        { status: 400 }
      );
    }

    const existing = await query<{ id: number }>(
      "SELECT id FROM site_members WHERE LOWER(email) = LOWER($1) LIMIT 1",
      [email]
    );
    if (existing.rows[0]) {
      return NextResponse.json(
        { error: "Bu e-posta adresi ile zaten bir üyelik mevcut." },
        { status: 409 }
      );
    }

    const passwordHash = hashPassword(password);
    const { rows } = await query<{
      id: number;
      full_name: string;
      email: string;
      affiliation: string;
      title_role: string;
      bio: string;
      created_at: string | Date;
    }>(
      `INSERT INTO site_members (full_name, email, password_hash, affiliation, title_role)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, full_name, email, affiliation, title_role, bio, created_at`,
      [fullName, email, passwordHash, affiliation, titleRole]
    );

    const created = rows[0];
    const isHttps =
      request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() ===
        "https" || request.nextUrl.protocol === "https:";
    const token = signMemberToken(Number(created.id), created.email);

    const res = NextResponse.json(
      {
        authenticated: true,
        member: {
          id: Number(created.id),
          full_name: created.full_name,
          email: created.email,
          affiliation: created.affiliation,
          title_role: created.title_role,
          bio: created.bio,
          created_at:
            created.created_at instanceof Date
              ? created.created_at.toISOString()
              : String(created.created_at),
        },
      },
      { status: 201 }
    );
    res.cookies.set(getMemberCookieConfig(token, isHttps));
    return res;
  } catch (error) {
    console.error("POST /api/member/register error:", error);
    return NextResponse.json(
      { error: "Üyelik kaydı oluşturulamadı." },
      { status: 500 }
    );
  }
}
