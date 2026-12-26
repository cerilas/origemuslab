import crypto from "node:crypto";
import { cookies } from "next/headers";
import { query } from "@/db/client";
import { ensureDbReady } from "@/db/init";

const MEMBER_COOKIE_NAME = "origemus_member_session";
const MEMBER_TTL_SECONDS = 60 * 60 * 24 * 14; // 14 days

function getMemberSessionSecret(): string {
  return (
    process.env.SESSION_SECRET ||
    process.env.ADMIN_SECRET ||
    "origemus-dev-secret-change-in-railway-env"
  );
}

export interface MemberProfile {
  id: number;
  full_name: string;
  email: string;
  affiliation: string;
  title_role: string;
  bio: string;
  created_at: string;
}

interface MemberTokenPayload {
  memberId: number;
  email: string;
  exp: number;
}

export function signMemberToken(memberId: number, email: string): string {
  const payload: MemberTokenPayload = {
    memberId,
    email,
    exp: Math.floor(Date.now() / 1000) + MEMBER_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getMemberSessionSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifyMemberToken(token: string): MemberTokenPayload | null {
  try {
    const [encoded, sig] = token.split(".");
    if (!encoded || !sig) return null;
    const expectedSig = crypto
      .createHmac("sha256", getMemberSessionSecret())
      .update(encoded)
      .digest("base64url");
    const a = Buffer.from(sig);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    const payload = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as MemberTokenPayload;
    if (
      !Number.isInteger(payload.memberId) ||
      !payload.email ||
      !payload.exp ||
      payload.exp < Math.floor(Date.now() / 1000)
    ) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export async function getMemberFromSession(): Promise<MemberProfile | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(MEMBER_COOKIE_NAME)?.value;
  if (!token) return null;
  const payload = verifyMemberToken(token);
  if (!payload) return null;

  await ensureDbReady();
  const { rows } = await query<{
    id: number;
    full_name: string;
    email: string;
    affiliation: string;
    title_role: string;
    bio: string;
    is_active: boolean;
    created_at: string | Date;
  }>(
    `SELECT id, full_name, email, affiliation, title_role, bio, is_active, created_at
     FROM site_members
     WHERE id = $1
     LIMIT 1`,
    [payload.memberId]
  );

  const row = rows[0];
  if (!row || !row.is_active) return null;

  return {
    id: Number(row.id),
    full_name: row.full_name,
    email: row.email,
    affiliation: row.affiliation || "",
    title_role: row.title_role || "",
    bio: row.bio || "",
    created_at:
      row.created_at instanceof Date
        ? row.created_at.toISOString()
        : String(row.created_at),
  };
}

export function hashResetToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

export function getMemberCookieConfig(token: string, secure?: boolean) {
  return {
    name: MEMBER_COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: secure ?? process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MEMBER_TTL_SECONDS,
  };
}

export function getClearMemberCookieConfig(secure?: boolean) {
  return {
    name: MEMBER_COOKIE_NAME,
    value: "",
    httpOnly: true,
    sameSite: "lax" as const,
    secure: secure ?? process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  };
}
