import { NextResponse } from "next/server";
import { connection } from "next/server";
import { query } from "@/db/client";
import { ensureDbReady } from "@/db/init";

export async function GET() {
  await connection();
  try {
    await ensureDbReady();
    await query("SELECT 1 AS ok");
    return NextResponse.json({ status: "ok", db: "connected" });
  } catch (error) {
    console.error("Healthcheck error:", error);
    return NextResponse.json(
      { status: "error", message: "Database connection failed" },
      { status: 500 }
    );
  }
}
