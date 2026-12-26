import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminTab } from "@/lib/auth";
import {
  deleteCoursePackage,
  updateCoursePackage,
} from "@/lib/course-packages";

export async function PUT(
  request: NextRequest,
  context: RouteContext<"/api/admin/courses/[id]">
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
      let zipBuffer: Buffer | undefined;
      let zipFileName: string | undefined;
      if (file instanceof File && file.size > 0) {
        zipBuffer = Buffer.from(await file.arrayBuffer());
        zipFileName = file.name;
      }

      const updated = await updateCoursePackage({
        id,
        slug: fd.has("slug") ? String(fd.get("slug") || "") : undefined,
        course_code: fd.has("course_code")
          ? String(fd.get("course_code") || "")
          : undefined,
        category: fd.has("category")
          ? String(fd.get("category") || "Courses")
          : undefined,
        title_en: fd.has("title_en") ? String(fd.get("title_en") || "") : undefined,
        title_tr: fd.has("title_tr") ? String(fd.get("title_tr") || "") : undefined,
        description_en: fd.has("description_en")
          ? String(fd.get("description_en") || "")
          : undefined,
        description_tr: fd.has("description_tr")
          ? String(fd.get("description_tr") || "")
          : undefined,
        term_en: fd.has("term_en") ? String(fd.get("term_en") || "") : undefined,
        term_tr: fd.has("term_tr") ? String(fd.get("term_tr") || "") : undefined,
        cover_image: fd.has("cover_image")
          ? String(fd.get("cover_image") || "")
          : undefined,
        entry_file: fd.has("entry_file")
          ? String(fd.get("entry_file") || "")
          : undefined,
        is_published: fd.has("is_published")
          ? fd.get("is_published") !== "false"
          : undefined,
        is_listed: fd.has("is_listed")
          ? fd.get("is_listed") !== "false"
          : undefined,
        members_only: fd.has("members_only")
          ? fd.get("members_only") === "true"
          : undefined,
        sort_order: fd.has("sort_order")
          ? Number(fd.get("sort_order") || 0)
          : undefined,
        zipFileName,
        zipBuffer,
      });

      revalidatePath("/", "layout");
      return NextResponse.json({ item: updated });
    }

    const body = (await request.json()) as Record<string, unknown>;
    const updated = await updateCoursePackage({
      id,
      slug: body.slug !== undefined ? String(body.slug) : undefined,
      course_code:
        body.course_code !== undefined ? String(body.course_code) : undefined,
      category:
        body.category !== undefined ? String(body.category) : undefined,
      title_en: body.title_en !== undefined ? String(body.title_en) : undefined,
      title_tr: body.title_tr !== undefined ? String(body.title_tr) : undefined,
      description_en:
        body.description_en !== undefined
          ? String(body.description_en)
          : undefined,
      description_tr:
        body.description_tr !== undefined
          ? String(body.description_tr)
          : undefined,
      term_en: body.term_en !== undefined ? String(body.term_en) : undefined,
      term_tr: body.term_tr !== undefined ? String(body.term_tr) : undefined,
      cover_image:
        body.cover_image !== undefined ? String(body.cover_image) : undefined,
      entry_file:
        body.entry_file !== undefined ? String(body.entry_file) : undefined,
      is_published:
        body.is_published !== undefined
          ? Boolean(body.is_published)
          : undefined,
      is_listed:
        body.is_listed !== undefined ? Boolean(body.is_listed) : undefined,
      members_only:
        body.members_only !== undefined
          ? Boolean(body.members_only)
          : undefined,
      sort_order:
        body.sort_order !== undefined ? Number(body.sort_order) : undefined,
    });

    revalidatePath("/", "layout");
    return NextResponse.json({ item: updated });
  } catch (error) {
    console.error(`PUT /api/admin/courses/${id} error:`, error);
    const msg =
      error instanceof Error ? error.message : "Ders paketi güncellenemedi.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

export async function DELETE(
  _request: NextRequest,
  context: RouteContext<"/api/admin/courses/[id]">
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
    const deleted = await deleteCoursePackage(id);
    if (!deleted) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    revalidatePath("/", "layout");
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error(`DELETE /api/admin/courses/${id} error:`, error);
    return NextResponse.json(
      { error: "Ders paketi silinemedi." },
      { status: 500 }
    );
  }
}
