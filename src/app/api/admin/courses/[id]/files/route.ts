import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminTab } from "@/lib/auth";
import {
  deleteSingleCourseFile,
  getCoursePackageById,
  isEditableTextFile,
  listCoursePackageFiles,
  readCoursePackageFile,
  upsertSingleCourseFile,
} from "@/lib/course-packages";

export async function GET(
  request: NextRequest,
  context: RouteContext<"/api/admin/courses/[id]/files">
) {
  const auth = await requireAdminTab("courses");
  if (!auth.user) {
    return NextResponse.json(
      { error: auth.status === 403 ? "Forbidden" : "Unauthorized" },
      { status: auth.status }
    );
  }

  const { id: idStr } = await context.params;
  const id = Number(idStr);
  if (!Number.isInteger(id)) {
    return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
  }

  const pkg = await getCoursePackageById(id);
  if (!pkg) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const filePath = request.nextUrl.searchParams.get("path");
  if (filePath) {
    if (!isEditableTextFile(filePath)) {
      return NextResponse.json(
        { error: "Bu dosya türü metin olarak düzenlenemez." },
        { status: 400 }
      );
    }
    const file = await readCoursePackageFile(pkg, filePath);
    if (!file) {
      return NextResponse.json({ error: "Dosya bulunamadı." }, { status: 404 });
    }
    return NextResponse.json({
      file_path: file.resolvedPath,
      mime_type: file.mimeType,
      size_bytes: file.buffer.length,
      content: file.buffer.toString("utf8"),
    });
  }

  const files = await listCoursePackageFiles(id);
  return NextResponse.json({ files });
}

export async function PUT(
  request: NextRequest,
  context: RouteContext<"/api/admin/courses/[id]/files">
) {
  const auth = await requireAdminTab("courses");
  if (!auth.user) {
    return NextResponse.json(
      { error: auth.status === 403 ? "Forbidden" : "Unauthorized" },
      { status: auth.status }
    );
  }

  const { id: idStr } = await context.params;
  const id = Number(idStr);
  if (!Number.isInteger(id)) {
    return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
  }

  try {
    const contentType = request.headers.get("content-type") || "";
    if (contentType.includes("multipart/form-data")) {
      const fd = await request.formData();
      const file = fd.get("file");
      if (!(file instanceof File)) {
        return NextResponse.json(
          { error: "Dosya seçilmedi." },
          { status: 400 }
        );
      }
      const targetPath = String(fd.get("file_path") || file.name).trim();
      const buf = Buffer.from(await file.arrayBuffer());
      const updated = await upsertSingleCourseFile({
        packageId: id,
        filePath: targetPath,
        data: buf,
      });
      revalidatePath("/", "layout");
      return NextResponse.json({ item: updated });
    }

    const body = (await request.json()) as {
      file_path?: string;
      content?: string;
    };
    if (!body.file_path || typeof body.content !== "string") {
      return NextResponse.json(
        { error: "Dosya yolu ve içerik zorunludur." },
        { status: 400 }
      );
    }
    const updated = await upsertSingleCourseFile({
      packageId: id,
      filePath: body.file_path,
      data: Buffer.from(body.content, "utf8"),
    });
    revalidatePath("/", "layout");
    return NextResponse.json({ item: updated });
  } catch (error) {
    const msg =
      error instanceof Error ? error.message : "Dosya kaydedilemedi.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

export async function DELETE(
  request: NextRequest,
  context: RouteContext<"/api/admin/courses/[id]/files">
) {
  const auth = await requireAdminTab("courses");
  if (!auth.user) {
    return NextResponse.json(
      { error: auth.status === 403 ? "Forbidden" : "Unauthorized" },
      { status: auth.status }
    );
  }

  const { id: idStr } = await context.params;
  const id = Number(idStr);
  const filePath = request.nextUrl.searchParams.get("path");
  if (!Number.isInteger(id) || !filePath) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  try {
    const updated = await deleteSingleCourseFile({
      packageId: id,
      filePath,
    });
    revalidatePath("/", "layout");
    return NextResponse.json({ item: updated });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Dosya silinemedi.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
