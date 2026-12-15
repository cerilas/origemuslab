import { NextResponse } from "next/server";
import { connection } from "next/server";
import { getDbDiagnostics, query } from "@/db/client";
import { ensureDbReady } from "@/db/init";

export async function GET() {
  await connection();
  const diag = getDbDiagnostics();
  try {
    await ensureDbReady();
    await query("SELECT 1 AS ok");
    return NextResponse.json({ status: "ok", db: "connected", host: diag.host });
  } catch (error) {
    console.error("Healthcheck error:", error);
    const code =
      (error as { code?: string } | null)?.code ||
      (!diag.hasDatabaseUrl ? "MISSING_DATABASE_URL" : "DB_ERROR");
    const rawDetail =
      error instanceof Error ? error.message : "Unknown database error";
    const detail = rawDetail
      .replace(/postgres(?:ql)?:\/\/[^\s]+/gi, "[redacted-url]")
      .slice(0, 200);

    return NextResponse.json(
      {
        status: "error",
        message: "Database connection failed",
        code,
        detail,
        db: diag,
      },
      { status: 500 }
    );
  }
}
