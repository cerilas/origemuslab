import { NextRequest, NextResponse } from "next/server";
import { query } from "@/db/client";
import { ensureDbReady } from "@/db/init";
import {
  ALL_ADMIN_TABS,
  sanitizePermissions,
} from "@/lib/admin-permissions";
import { getAdminUserFromSession } from "@/lib/auth";

export async function PUT(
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

    const existingRes = await query<{
      id: number;
      username: string;
      full_name: string;
      email: string;
      role: string;
      permissions: unknown;
      is_active: boolean;
    }>(
      "SELECT id, username, full_name, email, role, permissions, is_active FROM admin_users WHERE id = $1 LIMIT 1",
      [id]
    );
    const existing = existingRes.rows[0];
    if (!existing) {
      return NextResponse.json({ error: "Kullanıcı bulunamadı." }, { status: 404 });
    }

    const body = (await request.json()) as {
      full_name?: string;
      email?: string;
      role?: string;
      permissions?: unknown;
      is_active?: boolean;
    };

    const fullName =
      body.full_name !== undefined ? body.full_name.trim() : existing.full_name;
    const email =
      body.email !== undefined ? body.email.trim().toLowerCase() : existing.email;

    if (!fullName) {
      return NextResponse.json({ error: "Ad soyad zorunludur." }, { status: 400 });
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Geçerli bir e-posta adresi girin." },
        { status: 400 }
      );
    }

    if (email) {
      const dup = await query<{ id: number }>(
        "SELECT id FROM admin_users WHERE LOWER(email) = LOWER($1) AND id <> $2 LIMIT 1",
        [email, id]
      );
      if (dup.rows[0]) {
        return NextResponse.json(
          { error: "Bu e-posta adresi başka bir kullanıcıda kayıtlı." },
          { status: 409 }
        );
      }
    }

    const envAdmin = (process.env.ADMIN_USERNAME || "admin").trim().toLowerCase();
    const isEnvSuperAdmin = existing.username.toLowerCase() === envAdmin;
    let nextRole =
      body.role === "super_admin"
        ? "super_admin"
        : body.role === "editor"
        ? "editor"
        : existing.role === "super_admin"
        ? "super_admin"
        : "editor";

    if (isEnvSuperAdmin || id === actor.id) {
      nextRole = "super_admin";
    }

    const nextActive =
      id === actor.id
        ? true
        : body.is_active !== undefined
        ? Boolean(body.is_active)
        : existing.is_active;

    const nextPermissions =
      nextRole === "super_admin"
        ? ALL_ADMIN_TABS
        : body.permissions !== undefined
        ? sanitizePermissions(body.permissions)
        : sanitizePermissions(existing.permissions);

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
      `UPDATE admin_users
       SET full_name = $1,
           email = $2,
           role = $3,
           permissions = $4::jsonb,
           is_active = $5,
           updated_at = NOW()
       WHERE id = $6
       RETURNING id, username, full_name, email, role, permissions, is_active, created_at, updated_at`,
      [
        fullName,
        email,
        nextRole,
        JSON.stringify(nextPermissions),
        nextActive,
        id,
      ]
    );

    const updated = rows[0];
    return NextResponse.json({
      item: {
        id: Number(updated.id),
        username: updated.username,
        full_name: updated.full_name,
        email: updated.email,
        role: updated.role === "super_admin" ? "super_admin" : "editor",
        permissions:
          updated.role === "super_admin"
            ? ALL_ADMIN_TABS
            : sanitizePermissions(updated.permissions),
        is_active: Boolean(updated.is_active),
        created_at:
          updated.created_at instanceof Date
            ? updated.created_at.toISOString()
            : String(updated.created_at),
        updated_at:
          updated.updated_at instanceof Date
            ? updated.updated_at.toISOString()
            : String(updated.updated_at),
      },
    });
  } catch (error) {
    console.error("PUT /api/admin/users/[id] error:", error);
    return NextResponse.json(
      { error: "Kullanıcı güncellenemedi." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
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
    if (id === actor.id) {
      return NextResponse.json(
        { error: "Kendi süper admin hesabınızı silemezsiniz." },
        { status: 400 }
      );
    }

    const targetRes = await query<{ id: number; username: string; role: string }>(
      "SELECT id, username, role FROM admin_users WHERE id = $1 LIMIT 1",
      [id]
    );
    const target = targetRes.rows[0];
    if (!target) {
      return NextResponse.json({ error: "Kullanıcı bulunamadı." }, { status: 404 });
    }

    const envAdmin = (process.env.ADMIN_USERNAME || "admin").trim().toLowerCase();
    if (target.username.toLowerCase() === envAdmin) {
      return NextResponse.json(
        { error: "Ana sistem süper admin hesabı silinemez." },
        { status: 400 }
      );
    }

    await query("DELETE FROM admin_users WHERE id = $1", [id]);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/admin/users/[id] error:", error);
    return NextResponse.json(
      { error: "Kullanıcı silinemedi." },
      { status: 500 }
    );
  }
}
