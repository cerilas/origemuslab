import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/auth";
import { touchSiteLastUpdated } from "@/db/queries";
import {
  getUploadDir,
  listUploadedMedia,
  saveUploadedMedia,
} from "@/lib/uploads";

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/svg+xml",
  "image/gif",
  "application/pdf",
]);

const MAX_BYTES = 15 * 1024 * 1024; // 15MB

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const items = await listUploadedMedia();
    return NextResponse.json({
      items,
      uploadDir: getUploadDir(),
    });
  } catch (error) {
    console.error("GET /api/media error:", error);
    return NextResponse.json(
      { error: "Failed to load uploaded media" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "File is required" }, { status: 400 });
    }
    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return NextResponse.json(
        {
          error:
            "Unsupported file type. Allowed: JPG, PNG, WebP, SVG, GIF, PDF.",
        },
        { status: 400 }
      );
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "File exceeds 15 MB limit." },
        { status: 400 }
      );
    }

    const exactFilenameRaw = formData.get("exactFilename");
    const exactFilename =
      typeof exactFilenameRaw === "string" && exactFilenameRaw.trim()
        ? exactFilenameRaw.trim()
        : null;

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const saved = await saveUploadedMedia(
      file.name,
      file.type,
      buffer,
      exactFilename
    );
    await touchSiteLastUpdated().catch(() => {});
    revalidatePath("/", "layout");

    return NextResponse.json(
      {
        filename: saved.storedName,
        url: saved.url,
        mime_type: file.type,
        size_bytes: saved.sizeBytes,
        created_at: new Date().toISOString(),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/media error:", error);
    return NextResponse.json(
      { error: "Failed to upload media" },
      { status: 500 }
    );
  }
}
