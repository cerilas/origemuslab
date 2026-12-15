import { NextRequest, NextResponse } from "next/server";
import { query } from "@/db/client";
import { ensureDbReady } from "@/db/init";
import { getAdminSession } from "@/lib/auth";

export async function GET(
  _request: NextRequest,
  context: RouteContext<"/api/media/[id]">
) {
  try {
    await ensureDbReady();
    const { id: idStr } = await context.params;
    const id = Number(idStr);
    if (!Number.isInteger(id)) {
      return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
    }

    const { rows } = await query<{
      filename: string;
      mime_type: string;
      data: Buffer | Uint8Array;
    }>("SELECT filename, mime_type, data FROM media_assets WHERE id = $1", [
      id,
    ]);

    const asset = rows[0];
    if (!asset) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const body = new Uint8Array(asset.data);
    return new NextResponse(body, {
      status: 200,
      headers: {
        "Content-Type": asset.mime_type,
        "Content-Disposition": `inline; filename="${asset.filename}"`,
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("GET /api/media/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to serve media" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: RouteContext<"/api/media/[id]">
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    await ensureDbReady();
    const { id: idStr } = await context.params;
    const id = Number(idStr);
    if (!Number.isInteger(id)) {
      return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
    }
    await query("DELETE FROM media_assets WHERE id = $1", [id]);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/media/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to delete media" },
      { status: 500 }
    );
  }
}
