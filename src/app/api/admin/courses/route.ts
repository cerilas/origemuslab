import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminTab } from "@/lib/auth";
import {
  createCoursePackageFromZip,
  listCoursePackages,
} from "@/lib/course-packages";

export async function GET() {
  const auth = await requireAdminTab("courses");
  if (!auth.user) {
    return NextResponse.json(
      { error: auth.status === 403 ? "Forbidden" : "Unauthorized" },
      { status: auth.status }
    );
  }
  try {
    const items = await listCoursePackages(true);
    return NextResponse.json({ items });
  } catch (error) {
    console.error("GET /api/admin/courses error:", error);
    return NextResponse.json(
      { error: "Ders paketleri yüklenemedi." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminTab("courses");
  if (!auth.user) {
    return NextResponse.json(
      { error: auth.status === 403 ? "Forbidden" : "Unauthorized" },
      { status: auth.status }
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json(
        { error: "Lütfen bir ZIP (.zip) paketi seçin." },
        { status: 400 }
      );
    }

    const slug = String(formData.get("slug") || "");
    const courseCode = String(formData.get("course_code") || "");
    const category = String(formData.get("category") || "Courses").trim() || "Courses";
    const titleEn = String(formData.get("title_en") || "");
    const titleTr = String(formData.get("title_tr") || "");
    const descriptionEn = String(formData.get("description_en") || "");
    const descriptionTr = String(formData.get("description_tr") || "");
    const termEn = String(formData.get("term_en") || "");
    const termTr = String(formData.get("term_tr") || "");
    const coverImage = String(formData.get("cover_image") || "");
    const isPublished = formData.get("is_published") !== "false";
    const isListed = formData.get("is_listed") !== "false";
    const membersOnly = formData.get("members_only") === "true";
    const sortOrder = Number(formData.get("sort_order") || 0);

    const arrayBuffer = await file.arrayBuffer();
    const zipBuffer = Buffer.from(arrayBuffer);

    const created = await createCoursePackageFromZip({
      slug,
      course_code: courseCode,
      category,
      title_en: titleEn,
      title_tr: titleTr,
      description_en: descriptionEn,
      description_tr: descriptionTr,
      term_en: termEn,
      term_tr: termTr,
      cover_image: coverImage,
      is_published: isPublished,
      is_listed: isListed,
      members_only: membersOnly,
      sort_order: sortOrder,
      zipFileName: file.name,
      zipBuffer,
    });

    revalidatePath("/", "layout");
    return NextResponse.json({ item: created }, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/courses error:", error);
    const msg =
      error instanceof Error
        ? error.message
        : "Ders ZIP paketi yüklenirken bir hata oluştu.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
