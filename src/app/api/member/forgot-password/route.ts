import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { query } from "@/db/client";
import { ensureDbReady } from "@/db/init";
import { hashResetToken } from "@/lib/member-auth";
import { sendMemberPasswordResetEmail } from "@/lib/mailer";

export async function POST(request: NextRequest) {
  try {
    await ensureDbReady();
    const body = (await request.json()) as { email?: string };
    const email = (body.email || "").trim().toLowerCase();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Geçerli bir e-posta adresi girin." },
        { status: 400 }
      );
    }

    const { rows } = await query<{
      id: number;
      full_name: string;
      email: string;
      is_active: boolean;
    }>(
      `SELECT id, full_name, email, is_active
       FROM site_members
       WHERE LOWER(email) = LOWER($1)
       LIMIT 1`,
      [email]
    );

    const member = rows[0];
    if (!member || !member.is_active) {
      return NextResponse.json({
        ok: true,
        sent: true,
      });
    }

    const rawToken = crypto.randomBytes(32).toString("hex");
    const tokenHash = hashResetToken(rawToken);
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();

    await query(
      `INSERT INTO member_password_resets (member_id, token_hash, expires_at)
       VALUES ($1, $2, $3)`,
      [member.id, tokenHash, expiresAt]
    );

    const origin =
      request.headers.get("origin") ||
      `${request.nextUrl.protocol}//${request.nextUrl.host}`;
    const resetUrl = `${origin.replace(/\/+$/, "")}/account/reset-password?token=${encodeURIComponent(
      rawToken
    )}`;

    let mailResult = { sent: false, skipped: true as boolean | undefined };
    try {
      const res = await sendMemberPasswordResetEmail({
        to: member.email,
        fullName: member.full_name,
        resetUrl,
      });
      mailResult = { sent: res.sent, skipped: res.skipped };
    } catch {
      mailResult = { sent: false, skipped: false };
    }

    return NextResponse.json({
      ok: true,
      sent: mailResult.sent,
      devResetUrl: mailResult.skipped ? resetUrl : undefined,
    });
  } catch (error) {
    console.error("POST /api/member/forgot-password error:", error);
    return NextResponse.json(
      { error: "Şifre sıfırlama talebi işlenemedi." },
      { status: 500 }
    );
  }
}
