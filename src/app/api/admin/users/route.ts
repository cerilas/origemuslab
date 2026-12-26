import { NextRequest, NextResponse } from "next/server";
import { query } from "@/db/client";
import { ensureDbReady } from "@/db/init";
import {
  ALL_ADMIN_TABS,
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

function sanitizeUsernameFromEmail(email: string, fallbackName: string): string {
  const local = (email.split("@")[0] || fallbackName || "user")
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, ".")
    .replace(/^[._-]+|[._-]+$/g, "")
    .slice(0, 32);
  return local || "user";
}

function getPermissionLabels(perms: AdminTabId[]): string[] {
  const map = new Map<string, string>();
  for (const grp of PERMISSION_TREE) {
    for (const item of grp.items) {
      map.set(item.id, `${item.label_tr} (${item.label_en})`);
    }
  }
  return perms.map((p) => map.get(p) || p);
}

export async function GET() {
  try {
    const actor = await getAdminUserFromSession();
    if (!actor) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (actor.role !== "super_admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await ensureDbReady();
    const { rows } = await query<{
      id: number;
      username: string;
      full_name: string;
      email: string;
      role: string;
      permissions: unknown;
      is_active: boolean;
      created_at: string | Date;
      updated_at: string | Date;
    }>(
      `SELECT id, username, full_name, email, role, permissions, is_active, created_at, updated_at
       FROM admin_users
       ORDER BY CASE WHEN role = 'super_admin' THEN 0 ELSE 1 END, id ASC`
    );

    const items = rows.map((r) => ({
      id: Number(r.id),
      username: r.username,
      full_name: r.full_name || "",
      email: r.email || "",
      role: r.role === "super_admin" ? "super_admin" : "editor",
      permissions:
        r.role === "super_admin"
          ? ALL_ADMIN_TABS
          : sanitizePermissions(r.permissions),
      is_active: Boolean(r.is_active),
      created_at:
        r.created_at instanceof Date
          ? r.created_at.toISOString()
          : String(r.created_at),
      updated_at:
        r.updated_at instanceof Date
          ? r.updated_at.toISOString()
          : String(r.updated_at),
    }));

    return NextResponse.json({ items });
  } catch (error) {
    console.error("GET /api/admin/users error:", error);
    return NextResponse.json(
      { error: "Failed to load users" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const actor = await getAdminUserFromSession();
    if (!actor) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (actor.role !== "super_admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await ensureDbReady();
    const body = (await request.json()) as {
      full_name?: string;
      email?: string;
      username?: string;
      role?: string;
      permissions?: unknown;
      is_active?: boolean;
      send_password_email?: boolean;
    };

    const fullName = (body.full_name || "").trim();
    const email = (body.email || "").trim().toLowerCase();
    const isActive = body.is_active !== false;
    const role = body.role === "super_admin" ? "super_admin" : "editor";
    const permissions =
      role === "super_admin"
        ? ALL_ADMIN_TABS
        : sanitizePermissions(body.permissions);

    if (!fullName) {
      return NextResponse.json(
        { error: "Ad soyad zorunludur." },
        { status: 400 }
      );
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Geçerli bir e-posta adresi girin." },
        { status: 400 }
      );
    }

    const emailCheck = await query<{ id: number }>(
      "SELECT id FROM admin_users WHERE LOWER(email) = LOWER($1) LIMIT 1",
      [email]
    );
    if (emailCheck.rows[0]) {
      return NextResponse.json(
        { error: "Bu e-posta adresiyle kayıtlı bir kullanıcı zaten var." },
        { status: 409 }
      );
    }

    let baseUsername = (body.username || "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9._-]+/g, "");
    if (!baseUsername) {
      baseUsername = sanitizeUsernameFromEmail(email, fullName);
    }

    let candidateUsername = baseUsername;
    for (let attempt = 0; attempt < 15; attempt++) {
      const exists = await query<{ id: number }>(
        "SELECT id FROM admin_users WHERE LOWER(username) = LOWER($1) LIMIT 1",
        [candidateUsername]
      );
      if (!exists.rows[0]) break;
      candidateUsername = `${baseUsername}${attempt + 2}`;
    }

    const tempPassword = generateTemporaryPassword(12);
    const passwordHash = hashPassword(tempPassword);

    const { rows } = await query<{
      id: number;
      username: string;
      full_name: string;
      email: string;
      role: string;
      permissions: unknown;
      is_active: boolean;
      created_at: string | Date;
      updated_at: string | Date;
    }>(
      `INSERT INTO admin_users
         (username, password_hash, full_name, email, role, permissions, is_active, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7, NOW(), NOW())
       RETURNING id, username, full_name, email, role, permissions, is_active, created_at, updated_at`,
      [
        candidateUsername,
        passwordHash,
        fullName,
        email,
        role,
        JSON.stringify(permissions),
        isActive,
      ]
    );

    const created = rows[0];
    const origin =
      request.headers.get("origin") ||
      `${request.nextUrl.protocol}//${request.nextUrl.host}`;
    const loginUrl = `${origin.replace(/\/+$/, "")}/admin`;

    let mailResult = { sent: false, skipped: true as boolean | undefined, reason: "" as string | undefined };
    if (body.send_password_email !== false) {
      try {
        const res = await sendAdminCredentialsEmail({
          to: email,
          fullName,
          username: created.username,
          password: tempPassword,
          loginUrl,
          permissionLabels:
            role === "super_admin"
              ? ["Tüm Yönetim Paneli (Süper Admin)"]
              : getPermissionLabels(permissions),
          isReset: false,
        });
        mailResult = { sent: res.sent, skipped: res.skipped, reason: res.reason };
      } catch (err) {
        mailResult = {
          sent: false,
          skipped: false,
          reason: err instanceof Error ? err.message : "Mail gönderilemedi",
        };
      }
    }

    return NextResponse.json(
      {
        item: {
          id: Number(created.id),
          username: created.username,
          full_name: created.full_name,
          email: created.email,
          role: created.role === "super_admin" ? "super_admin" : "editor",
          permissions:
            created.role === "super_admin"
              ? ALL_ADMIN_TABS
              : sanitizePermissions(created.permissions),
          is_active: Boolean(created.is_active),
          created_at:
            created.created_at instanceof Date
              ? created.created_at.toISOString()
              : String(created.created_at),
          updated_at:
            created.updated_at instanceof Date
              ? created.updated_at.toISOString()
              : String(created.updated_at),
        },
        mail: mailResult,
        temporaryPassword: mailResult.sent ? undefined : tempPassword,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/admin/users error:", error);
    return NextResponse.json(
      { error: "Kullanıcı oluşturulamadı." },
      { status: 500 }
    );
  }
}
