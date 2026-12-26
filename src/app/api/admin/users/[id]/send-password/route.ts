import { NextRequest, NextResponse } from "next/server";
import { query } from "@/db/client";
import { ensureDbReady } from "@/db/init";
import {
  PERMISSION_TREE,
  sanitizePermissions,
  type AdminTabId,
} from "@/lib/admin-permissions";
import {
  generateTemporaryPassword,
  getAdminUserFromSession,
  hashPassword,
} from "@/lib/auth";
import { sendAdminCredentialsEmail } from "@/lib/mailer";

function getPermissionLabels(perms: AdminTabId[]): string[] {
  const map = new Map<string, string>();
  for (const grp of PERMISSION_TREE) {
    for (const item of grp.items) {
      map.set(item.id, `${item.label_tr} (${item.label_en})`);
    }
  }
  return perms.map((p) => map.get(p) || p);
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await getAdminUserFromSession();
    if (!actor) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (actor.role !== "super_admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await ensureDbReady();
    const { id: idStr } = await context.params;
    const id = Number(idStr);
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: "Geçersiz kullanıcı ID." }, { status: 400 });
    }

    const { rows } = await query<{
      id: number;
      username: string;
      full_name: string;
      email: string;
      role: string;
      permissions: unknown;
    }>(
      "SELECT id, username, full_name, email, role, permissions FROM admin_users WHERE id = $1 LIMIT 1",
      [id]
    );
    const target = rows[0];
    if (!target) {
      return NextResponse.json({ error: "Kullanıcı bulunamadı." }, { status: 404 });
    }
    if (!target.email) {
      return NextResponse.json(
        { error: "Bu kullanıcının e-posta adresi tanımlı değil." },
        { status: 400 }
      );
    }

    const newPassword = generateTemporaryPassword(12);
    const passwordHash = hashPassword(newPassword);

    await query(
      "UPDATE admin_users SET password_hash = $1, updated_at = NOW() WHERE id = $2",
      [passwordHash, id]
    );

    const origin =
      request.headers.get("origin") ||
      `${request.nextUrl.protocol}//${request.nextUrl.host}`;
    const loginUrl = `${origin.replace(/\/+$/, "")}/admin`;

    const perms = sanitizePermissions(target.permissions);
    const mailRes = await sendAdminCredentialsEmail({
      to: target.email,
      fullName: target.full_name || target.username,
      username: target.username,
      password: newPassword,
      loginUrl,
      permissionLabels:
        target.role === "super_admin"
          ? ["Tüm Yönetim Paneli (Süper Admin)"]
          : getPermissionLabels(perms),
      isReset: true,
    });

    return NextResponse.json({
      ok: true,
      mail: mailRes,
      temporaryPassword: mailRes.sent ? undefined : newPassword,
    });
  } catch (error) {
    console.error("POST /api/admin/users/[id]/send-password error:", error);
    return NextResponse.json(
      { error: "Şifre sıfırlama maili gönderilemedi." },
      { status: 500 }
    );
  }
}
