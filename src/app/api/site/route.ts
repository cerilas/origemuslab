import { NextRequest, NextResponse } from "next/server";
import { connection } from "next/server";
import { revalidatePath } from "next/cache";
import { query } from "@/db/client";
import { ensureDbReady } from "@/db/init";
import { getSiteSettings, touchSiteLastUpdated } from "@/db/queries";
import { getAdminSession } from "@/lib/auth";

const ALLOWED_KEYS = new Set([
  "global",
  "home",
  "about",
  "pages_meta",
  "highlights_config",
  "people_config",
]);

export async function GET() {
  await connection();
  try {
    const [data, session] = await Promise.all([
      getSiteSettings(),
      getAdminSession(),
    ]);
    if (!session) {
      const publicGlobal = { ...data.global };
      delete publicGlobal.notification_email;
      return NextResponse.json({
        ...data,
        global: publicGlobal,
      });
    }
    return NextResponse.json(data);
  } catch (error) {
    console.error("GET /api/site error:", error);
    return NextResponse.json(
      { error: "Failed to load site settings" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await ensureDbReady();
    const body = (await request.json()) as {
      key?: string;
      value?: unknown;
    };

    if (!body.key || !ALLOWED_KEYS.has(body.key) || !body.value || typeof body.value !== "object") {
      return NextResponse.json(
        { error: "Invalid settings key or value" },
        { status: 400 }
      );
    }

    await query(
      `INSERT INTO site_settings (key, value, updated_at)
       VALUES ($1, $2::jsonb, NOW())
       ON CONFLICT (key) DO UPDATE
       SET value = EXCLUDED.value, updated_at = NOW()`,
      [body.key, JSON.stringify(body.value)]
    );

    await touchSiteLastUpdated();
    revalidatePath("/", "layout");

    const updated = await getSiteSettings();
    return NextResponse.json(updated);
  } catch (error) {
    console.error("PUT /api/site error:", error);
    return NextResponse.json(
      { error: "Failed to save site settings" },
      { status: 500 }
    );
  }
}
