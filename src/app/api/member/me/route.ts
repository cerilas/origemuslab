import { NextRequest, NextResponse } from "next/server";
import { query } from "@/db/client";
import { ensureDbReady } from "@/db/init";
import { hashPassword, verifyPassword } from "@/lib/auth";
import { getMemberFromSession } from "@/lib/member-auth";

export async function GET() {
  try {
    const member = await getMemberFromSession();
    if (!member) {
      return NextResponse.json({ authenticated: false, member: null });
    }
    return NextResponse.json({ authenticated: true, member });
  } catch {
    return NextResponse.json({ authenticated: false, member: null });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const current = await getMemberFromSession();
    if (!current) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await ensureDbReady();
    const body = (await request.json()) as {
      full_name?: string;
      affiliation?: string;
      title_role?: string;
      bio?: string;
      current_password?: string;
      new_password?: string;
    };

    // Password change request
    if (body.new_password !== undefined) {
      const currPass = body.current_password || "";
      const nextPass = body.new_password || "";
      if (nextPass.length < 6) {
        return NextResponse.json(
          { error: "Yeni şifre en az 6 karakter olmalıdır." },
          { status: 400 }
        );
      }
      const pwRes = await query<{ password_hash: string }>(
        "SELECT password_hash FROM site_members WHERE id = $1 LIMIT 1",
        [current.id]
      );
      if (!pwRes.rows[0] || !verifyPassword(currPass, pwRes.rows[0].password_hash)) {
        return NextResponse.json(
          { error: "Mevcut şifreniz hatalı." },
          { status: 400 }
        );
      }
      await query(
        "UPDATE site_members SET password_hash = $1, updated_at = NOW() WHERE id = $2",
        [hashPassword(nextPass), current.id]
      );
      return NextResponse.json({ ok: true, passwordUpdated: true });
    }

    const fullName = (body.full_name ?? current.full_name).trim();
    if (!fullName || fullName.length < 2) {
      return NextResponse.json(
        { error: "Ad soyad en az 2 karakter olmalıdır." },
        { status: 400 }
      );
    }

    const affiliation = (body.affiliation ?? current.affiliation).trim();
    const titleRole = (body.title_role ?? current.title_role).trim();
    const bio = (body.bio ?? current.bio).trim();

    const { rows } = await query<{
      id: number;
      full_name: string;
      email: string;
      affiliation: string;
      title_role: string;
      bio: string;
      created_at: string | Date;
    }>(
      `UPDATE site_members
       SET full_name = $1,
           affiliation = $2,
           title_role = $3,
           bio = $4,
           updated_at = NOW()
       WHERE id = $5
       RETURNING id, full_name, email, affiliation, title_role, bio, created_at`,
      [fullName, affiliation, titleRole, bio, current.id]
    );

    const updated = rows[0];
    return NextResponse.json({
      ok: true,
      member: {
        id: Number(updated.id),
        full_name: updated.full_name,
        email: updated.email,
        affiliation: updated.affiliation || "",
        title_role: updated.title_role || "",
        bio: updated.bio || "",
        created_at:
          updated.created_at instanceof Date
            ? updated.created_at.toISOString()
            : String(updated.created_at),
      },
    });
  } catch (error) {
    console.error("PUT /api/member/me error:", error);
    return NextResponse.json(
      { error: "Profil güncellenemedi." },
      { status: 500 }
    );
  }
}
