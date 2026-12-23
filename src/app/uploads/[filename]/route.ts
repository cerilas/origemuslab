import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/auth";
import { touchSiteLastUpdated } from "@/db/queries";
import { deleteUploadedMedia, readUploadedMedia } from "@/lib/uploads";

export async function GET(
  _request: NextRequest,
  context: RouteContext<"/uploads/[filename]">
) {
  const { filename } = await context.params;
  const file = await readUploadedMedia(filename);
  if (!file) {
    return NextResponse.json(
      { error: "File not found" },
      {
        status: 404,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  }

  return new NextResponse(new Uint8Array(file.buffer), {
    status: 200,
    headers: {
      "Content-Type": file.mimeType,
      "Content-Disposition": `inline; filename="${file.safeName}"`,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

export async function DELETE(
  _request: NextRequest,
  context: RouteContext<"/uploads/[filename]">
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { filename } = await context.params;
  const ok = await deleteUploadedMedia(filename);
  if (!ok) {
    return NextResponse.json({ error: "File not found" }, { status: 404 });
  }
  await touchSiteLastUpdated().catch(() => {});
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
