import crypto from "node:crypto";
import { cookies } from "next/headers";
import { query } from "@/db/client";
import { ensureDbReady } from "@/db/init";
import {
  ALL_ADMIN_TABS,
  hasTabPermission,
  sanitizePermissions,
  type AdminRole,
  type AdminTabId,
  type AdminUserProfile,
} from "./admin-permissions";

const SESSION_COOKIE_NAME = "origemus_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getSessionSecret(): string {
  return (
    process.env.SESSION_SECRET ||
    process.env.ADMIN_SECRET ||
    "origemus-dev-secret-change-in-railway-env"
  );
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function safeEqualString(a: string, b: string): boolean {
  const hashA = crypto.createHash("sha256").update(a).digest();
  const hashB = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, originalHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const original = Buffer.from(originalHex, "hex");
  if (derived.length !== original.length) return false;
  return crypto.timingSafeEqual(derived, original);
}

interface SessionPayload {
  username: string;
  exp: number;
}

export function signSessionToken(username: string): string {
  const payload: SessionPayload = {
    username,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string): SessionPayload | null {
  try {
    const [encoded, sig] = token.split(".");
    if (!encoded || !sig) return null;
    const expectedSig = crypto
      .createHmac("sha256", getSessionSecret())
      .update(encoded)
      .digest("base64url");
    const a = Buffer.from(sig);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    const payload = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as SessionPayload;
    if (!payload.username || !payload.exp || payload.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export async function getAdminUserFromSession(): Promise<AdminUserProfile | null> {
  const session = await getAdminSession();
  if (!session) return null;

  await ensureDbReady();
  const { rows } = await query<{
    id: number;
    username: string;
    full_name: string;
    email: string;
    role: string;
    permissions: unknown;
    is_active: boolean;
  }>(
    `SELECT id, username, full_name, email, role, permissions, is_active
     FROM admin_users
     WHERE LOWER(username) = LOWER($1)
     LIMIT 1`,
    [session.username]
  );

  const row = rows[0];
  if (!row || !row.is_active) return null;

  const envAdmin = (process.env.ADMIN_USERNAME || "admin").trim().toLowerCase();
  const role: AdminRole =
    row.role === "super_admin" || row.username.toLowerCase() === envAdmin
      ? "super_admin"
      : "editor";

  const permissions: AdminTabId[] =
    role === "super_admin"
      ? ALL_ADMIN_TABS
      : sanitizePermissions(row.permissions);

  return {
    id: Number(row.id),
    username: row.username,
    full_name: row.full_name || "",
    email: row.email || "",
    role,
    permissions,
    is_active: Boolean(row.is_active),
  };
}

export async function requireAdminTab(
  tab: AdminTabId
): Promise<{ user: AdminUserProfile | null; status: 200 | 401 | 403 }> {
  const user = await getAdminUserFromSession();
  if (!user) return { user: null, status: 401 };
  if (!hasTabPermission(user, tab)) return { user: null, status: 403 };
  return { user, status: 200 };
}

export function generateTemporaryPassword(length = 12): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
  const bytes = crypto.randomBytes(length);
  let out = "";
  for (let i = 0; i < length; i++) {
    out += chars[bytes[i] % chars.length];
  }
  return out;
}

export function getSessionCookieConfig(token: string, secure?: boolean) {
  return {
    name: SESSION_COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: secure ?? process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  };
}

export function getClearSessionCookieConfig(secure?: boolean) {
  return {
    name: SESSION_COOKIE_NAME,
    value: "",
    httpOnly: true,
    sameSite: "lax" as const,
    secure: secure ?? process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  };
}
