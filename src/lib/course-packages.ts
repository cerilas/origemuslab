import fs from "node:fs";
import path from "node:path";
import AdmZip from "adm-zip";
import { query } from "@/db/client";
import { ensureDbReady } from "@/db/init";
import { touchSiteLastUpdated } from "@/db/queries";
import { getUploadDir } from "@/lib/uploads";
import type {
  CoursePackageFileMeta,
  CoursePackageItem,
  CourseValidationCheck,
  CourseValidationReport,
} from "@/lib/types";

export const RESERVED_COURSE_SLUGS = new Set([
  "about",
  "admin",
  "api",
  "apple-icon.png",
  "brand",
  "contact",
  "courses",
  "favicon.ico",
  "highlights",
  "icon.svg",
  "img",
  "index.html",
  "logo.png",
  "logo.svg",
  "model-library",
  "pages",
  "people",
  "projects",
  "publications",
  "research-programs",
  "robots.txt",
  "sitemap.xml",
  "training-consulting",
  "uploads",
  "_next",
  ".well-known",
]);

const COURSE_MIME_MAP: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".htm": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".map": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".md": "text/plain; charset=utf-8",
  ".csv": "text/csv; charset=utf-8",
  ".tsv": "text/tab-separated-values; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".py": "text/plain; charset=utf-8",
  ".r": "text/plain; charset=utf-8",
  ".m": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".avif": "image/avif",
  ".ico": "image/x-icon",
  ".pdf": "application/pdf",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".otf": "font/otf",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".ogg": "audio/ogg",
  ".wasm": "application/wasm",
  ".zip": "application/zip",
  ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ".xls": "application/vnd.ms-excel",
  ".pptx":
    "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  ".docx":
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

const EDITABLE_TEXT_EXTS = new Set([
  ".html",
  ".htm",
  ".css",
  ".js",
  ".mjs",
  ".json",
  ".txt",
  ".md",
  ".csv",
  ".xml",
  ".svg",
  ".py",
  ".r",
]);

const MAX_ZIP_FILES = 600;
const MAX_TOTAL_UNCOMPRESSED_BYTES = 220 * 1024 * 1024; // 220 MB

export function getCourseMimeType(filePath: string): string {
  const ext = path.posix.extname(filePath).toLowerCase();
  return COURSE_MIME_MAP[ext] || "application/octet-stream";
}

export function isEditableTextFile(filePath: string): boolean {
  const ext = path.posix.extname(filePath).toLowerCase();
  return EDITABLE_TEXT_EXTS.has(ext);
}

export function normalizeCourseSlug(raw: string): string {
  return (raw || "")
    .trim()
    .replace(/^\/+|\/+$/g, "")
    .replace(/İ/g, "i")
    .replace(/I/g, "i")
    .replace(/ı/g, "i")
    .toLowerCase()
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ş/g, "s")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c")
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function validateCourseSlug(slug: string): {
  ok: boolean;
  errorEn?: string;
  errorTr?: string;
} {
  if (!slug || slug.length < 2 || slug.length > 64) {
    return {
      ok: false,
      errorEn: "URL path must be between 2 and 64 characters (e.g. ie275).",
      errorTr: "URL adresi 2 ile 64 karakter arasında olmalıdır (örn. ie275).",
    };
  }
  if (!/^[a-z0-9][a-z0-9_-]*$/.test(slug)) {
    return {
      ok: false,
      errorEn: "URL path can only contain lowercase letters, numbers, hyphens, and underscores.",
      errorTr: "URL adresi yalnızca küçük harf, rakam, tire (-) ve alt çizgi (_) içerebilir.",
    };
  }
  if (RESERVED_COURSE_SLUGS.has(slug)) {
    return {
      ok: false,
      errorEn: `/${slug} is reserved by a core site page. Please choose another URL (e.g. /${slug}-course).`,
      errorTr: `/${slug} adresi sitenin ana sayfalarından biri tarafından kullanılıyor. Lütfen farklı bir URL girin (örn. /${slug}-ders).`,
    };
  }
  return { ok: true };
}

export function sanitizePackageFilePath(rawPath: string): string | null {
  const normalized = (rawPath || "")
    .replace(/\\/g, "/")
    .replace(/^\/+/, "")
    .trim();
  if (!normalized || normalized.includes("\0")) return null;

  const segments = normalized.split("/").filter(Boolean);
  if (segments.length === 0) return null;

  for (const seg of segments) {
    if (
      seg === "." ||
      seg === ".." ||
      seg === "__MACOSX" ||
      seg === ".git" ||
      seg === ".DS_Store" ||
      seg === "Thumbs.db" ||
      seg.startsWith("._")
    ) {
      return null;
    }
  }
  return segments.join("/");
}

export interface ExtractedCourseFile {
  filePath: string;
  mimeType: string;
  sizeBytes: number;
  data: Buffer;
}

function inspectEntryHtmlAndBuildReport(
  files: ExtractedCourseFile[],
  slug: string,
  strippedRootFolder: string | null,
  preferredEntry?: string
): {
  entryFile: string;
  report: CourseValidationReport;
} {
  const pathSet = new Set(files.map((f) => f.filePath));
  const pathSetLower = new Map(
    files.map((f) => [f.filePath.toLowerCase(), f.filePath])
  );

  const htmlFiles = files.filter((f) => {
    const ext = path.posix.extname(f.filePath).toLowerCase();
    return ext === ".html" || ext === ".htm";
  });

  let entryFile = "";
  if (preferredEntry && pathSet.has(preferredEntry)) {
    entryFile = preferredEntry;
  } else if (pathSetLower.has("index.html")) {
    entryFile = pathSetLower.get("index.html")!;
  } else if (pathSetLower.has("index.htm")) {
    entryFile = pathSetLower.get("index.htm")!;
  } else {
    const rootHtml = htmlFiles.find((f) => !f.filePath.includes("/"));
    entryFile = rootHtml?.filePath || htmlFiles[0]?.filePath || "";
  }

  let scriptAndStyleFiles = 0;
  let pdfAndDocFiles = 0;
  let imageAndMediaFiles = 0;

  for (const f of files) {
    const ext = path.posix.extname(f.filePath).toLowerCase();
    if ([".css", ".js", ".mjs", ".json"].includes(ext)) {
      scriptAndStyleFiles += 1;
    } else if ([".pdf", ".docx", ".pptx", ".xlsx", ".xls", ".txt", ".md", ".csv"].includes(ext)) {
      pdfAndDocFiles += 1;
    } else if (
      [".png", ".jpg", ".jpeg", ".webp", ".gif", ".svg", ".avif", ".ico", ".mp4", ".webm", ".mp3", ".wav"].includes(ext)
    ) {
      imageAndMediaFiles += 1;
    }
  }

  let detectedTitle = "";
  const missingAssets: string[] = [];

  if (entryFile) {
    const entryObj = files.find((f) => f.filePath === entryFile);
    if (entryObj) {
      const htmlText = entryObj.data.toString("utf8");
      const titleMatch = htmlText.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
      if (titleMatch?.[1]) {
        detectedTitle = titleMatch[1].replace(/\s+/g, " ").trim().slice(0, 140);
      }

      const attrRegex = /\b(?:href|src)\s*=\s*["']([^"']+)["']/gi;
      const entryDir = path.posix.dirname(entryFile);
      let m: RegExpExecArray | null;
      const checkedRefs = new Set<string>();
      while ((m = attrRegex.exec(htmlText)) !== null) {
        const rawRef = m[1].trim();
        if (
          !rawRef ||
          rawRef.startsWith("#") ||
          rawRef.startsWith("http://") ||
          rawRef.startsWith("https://") ||
          rawRef.startsWith("//") ||
          rawRef.startsWith("data:") ||
          rawRef.startsWith("mailto:") ||
          rawRef.startsWith("tel:") ||
          rawRef.startsWith("javascript:")
        ) {
          continue;
        }
        const cleanRef = rawRef.split("#")[0].split("?")[0].trim();
        if (!cleanRef) continue;
        const resolved = cleanRef.startsWith("/")
          ? cleanRef.replace(/^\/+/, "")
          : path.posix.normalize(
              entryDir === "." ? cleanRef : `${entryDir}/${cleanRef}`
            );
        if (
          !resolved ||
          resolved.startsWith("..") ||
          checkedRefs.has(resolved)
        ) {
          continue;
        }
        checkedRefs.add(resolved);
        if (
          !pathSet.has(resolved) &&
          !pathSetLower.has(resolved.toLowerCase()) &&
          !pathSetLower.has(`${resolved.toLowerCase()}/index.html`)
        ) {
          missingAssets.push(resolved);
        }
      }
    }
  }

  const checks: CourseValidationCheck[] = [
    {
      id: "archive",
      ok: files.length > 0,
      label_en: "Package Extraction & Security",
      label_tr: "Paket Açma & Güvenlik Kontrolü",
      detail_en: `${files.length} safe files extracted${
        strippedRootFolder
          ? ` (wrapper folder "${strippedRootFolder}/" normalized automatically)`
          : ""
      }.`,
      detail_tr: `${files.length} güvenli dosya doğrulandı${
        strippedRootFolder
          ? ` ("${strippedRootFolder}/" üst klasörü otomatik kök dizine alındı)`
          : ""
      }.`,
    },
    {
      id: "entry",
      ok: Boolean(entryFile),
      label_en: "Main HTML Entry Page",
      label_tr: "Ana HTML Açılış Sayfası",
      detail_en: entryFile
        ? `Entry file "${entryFile}" ready${
            detectedTitle ? ` — Title: "${detectedTitle}"` : ""
          }.`
        : "No HTML file (.html) found inside the ZIP package.",
      detail_tr: entryFile
        ? `Açılış dosyası "${entryFile}" hazır${
            detectedTitle ? ` — Başlık: "${detectedTitle}"` : ""
          }.`
        : "ZIP paketi içinde hiçbir HTML (.html) dosyası bulunamadı.",
    },
    {
      id: "assets",
      ok: missingAssets.length === 0,
      warning: missingAssets.length > 0,
      label_en: "Internal Links & Assets",
      label_tr: "İç Bağlantılar & Kaynak Dosyaları",
      detail_en:
        missingAssets.length === 0
          ? `All linked CSS, JS, and media references in ${entryFile || "entry"} are present.`
          : `${missingAssets.length} referenced path(s) not found in archive: ${missingAssets.slice(0, 3).join(", ")}`,
      detail_tr:
        missingAssets.length === 0
          ? `${entryFile || "Açılış"} sayfasındaki tüm CSS, JS ve medya bağlantıları eksiksiz.`
          : `Pakette bulunamayan ${missingAssets.length} referans: ${missingAssets.slice(0, 3).join(", ")}`,
    },
    {
      id: "route",
      ok: true,
      label_en: "Subfolder Route Readiness",
      label_tr: "Alt Klasör URL Yayını",
      detail_en: `Course site mapped cleanly to /${slug} (${htmlFiles.length} HTML, ${scriptAndStyleFiles} JS/CSS, ${pdfAndDocFiles} PDF/docs).`,
      detail_tr: `Ders sitesi /${slug} adresine bağlandı (${htmlFiles.length} HTML sayfa, ${scriptAndStyleFiles} JS/CSS, ${pdfAndDocFiles} PDF/doküman).`,
    },
  ];

  return {
    entryFile,
    report: {
      valid: Boolean(entryFile) && files.length > 0,
      detectedTitle,
      entryFile,
      strippedRootFolder,
      counts: {
        totalFiles: files.length,
        htmlFiles: htmlFiles.length,
        scriptAndStyleFiles,
        pdfAndDocFiles,
        imageAndMediaFiles,
      },
      missingAssets,
      checks,
      checkedAt: new Date().toISOString(),
    },
  };
}

export function extractAndValidateCourseZip(
  zipBuffer: Buffer,
  slug: string
): {
  files: ExtractedCourseFile[];
  totalBytes: number;
  entryFile: string;
  report: CourseValidationReport;
} {
  let zip: AdmZip;
  try {
    zip = new AdmZip(zipBuffer);
  } catch {
    throw new Error(
      "Geçersiz veya bozuk ZIP dosyası. Lütfen standart bir .zip paketi yükleyin. / Invalid ZIP archive."
    );
  }

  const entries = zip.getEntries();
  const rawFiles: Array<{ path: string; data: Buffer }> = [];
  let totalBytes = 0;

  for (const entry of entries) {
    if (entry.isDirectory) continue;
    const cleanPath = sanitizePackageFilePath(entry.entryName);
    if (!cleanPath) continue;

    const data = entry.getData();
    totalBytes += data.length;
    if (totalBytes > MAX_TOTAL_UNCOMPRESSED_BYTES) {
      throw new Error(
        "ZIP paketi açıldığında 220 MB sınırını aşıyor. / Uncompressed ZIP exceeds 220 MB limit."
      );
    }
    rawFiles.push({ path: cleanPath, data });
    if (rawFiles.length > MAX_ZIP_FILES) {
      throw new Error(
        `ZIP paketi en fazla ${MAX_ZIP_FILES} dosya içerebilir. / ZIP exceeds ${MAX_ZIP_FILES} files limit.`
      );
    }
  }

  if (rawFiles.length === 0) {
    throw new Error(
      "Yüklenen ZIP paketi boş görünüyor. / Uploaded ZIP archive contains no valid files."
    );
  }

  // Check if all files sit under a single top-level wrapper folder without root index.html
  const hasRootHtml = rawFiles.some((f) => {
    if (f.path.includes("/")) return false;
    const ext = path.posix.extname(f.path).toLowerCase();
    return ext === ".html" || ext === ".htm";
  });

  let strippedRootFolder: string | null = null;
  if (!hasRootHtml) {
    const firstSegments = new Set(
      rawFiles.map((f) => (f.path.includes("/") ? f.path.split("/")[0] : ""))
    );
    if (firstSegments.size === 1) {
      const onlyRoot = Array.from(firstSegments)[0];
      if (onlyRoot) {
        strippedRootFolder = onlyRoot;
        const prefix = `${onlyRoot}/`;
        for (const f of rawFiles) {
          f.path = f.path.slice(prefix.length);
        }
      }
    }
  }

  // Deduplicate by final path (last entry wins)
  const fileMap = new Map<string, ExtractedCourseFile>();
  for (const item of rawFiles) {
    if (!item.path) continue;
    fileMap.set(item.path, {
      filePath: item.path,
      mimeType: getCourseMimeType(item.path),
      sizeBytes: item.data.length,
      data: item.data,
    });
  }

  const files = Array.from(fileMap.values()).sort((a, b) =>
    a.filePath.localeCompare(b.filePath)
  );
  const finalTotalBytes = files.reduce((acc, f) => acc + f.sizeBytes, 0);

  const { entryFile, report } = inspectEntryHtmlAndBuildReport(
    files,
    slug,
    strippedRootFolder
  );

  if (!entryFile) {
    throw new Error(
      "ZIP paketi içinde açılış HTML dosyası (index.html) bulunamadı. / No HTML entry file (index.html) found in ZIP."
    );
  }

  return {
    files,
    totalBytes: finalTotalBytes,
    entryFile,
    report,
  };
}

function getCourseCacheRoot(slug: string): string {
  return path.join(/*turbopackIgnore: true*/ getUploadDir(), "courses", slug);
}

function writeFilesToDiskCache(slug: string, files: ExtractedCourseFile[]): void {
  try {
    const rootDir = getCourseCacheRoot(slug);
    fs.rmSync(/*turbopackIgnore: true*/ rootDir, { recursive: true, force: true });
    fs.mkdirSync(/*turbopackIgnore: true*/ rootDir, { recursive: true });
    for (const f of files) {
      const target = path.join(/*turbopackIgnore: true*/ rootDir, f.filePath);
      fs.mkdirSync(/*turbopackIgnore: true*/ path.dirname(target), {
        recursive: true,
      });
      fs.writeFileSync(/*turbopackIgnore: true*/ target, f.data);
    }
  } catch {
    // Disk cache is an acceleration layer; PostgreSQL course_package_files is primary source of truth.
  }
}

function removeDiskCache(slug: string): void {
  try {
    const rootDir = getCourseCacheRoot(slug);
    fs.rmSync(/*turbopackIgnore: true*/ rootDir, { recursive: true, force: true });
  } catch {
    // ignore
  }
}

function mapRowToCoursePackage(row: Record<string, unknown>): CoursePackageItem {
  const rawReport =
    (row.validation_report as Partial<CourseValidationReport>) || {};
  return {
    id: Number(row.id),
    slug: String(row.slug || ""),
    course_code: String(row.course_code || ""),
    category: String(row.category || "").trim() || "Courses",
    title_en: String(row.title_en || ""),
    title_tr: String(row.title_tr || ""),
    description_en: String(row.description_en || ""),
    description_tr: String(row.description_tr || ""),
    term_en: String(row.term_en || ""),
    term_tr: String(row.term_tr || ""),
    cover_image: String(row.cover_image || ""),
    entry_file: String(row.entry_file || "index.html"),
    source_zip_name: String(row.source_zip_name || ""),
    file_count: Number(row.file_count || 0),
    total_bytes: Number(row.total_bytes || 0),
    validation_report: {
      valid: rawReport.valid !== false,
      detectedTitle: rawReport.detectedTitle || "",
      entryFile: rawReport.entryFile || String(row.entry_file || "index.html"),
      strippedRootFolder: rawReport.strippedRootFolder ?? null,
      counts: rawReport.counts || {
        totalFiles: Number(row.file_count || 0),
        htmlFiles: 1,
        scriptAndStyleFiles: 0,
        pdfAndDocFiles: 0,
        imageAndMediaFiles: 0,
      },
      missingAssets: rawReport.missingAssets || [],
      checks: rawReport.checks || [],
      checkedAt: rawReport.checkedAt || String(row.updated_at || ""),
    },
    is_published: Boolean(row.is_published),
    is_listed: row.is_listed !== undefined ? Boolean(row.is_listed) : true,
    members_only: row.members_only !== undefined ? Boolean(row.members_only) : false,
    sort_order: Number(row.sort_order || 0),
    created_at: String(row.created_at || ""),
    updated_at: String(row.updated_at || ""),
  };
}

export async function listCoursePackages(
  includeUnpublished = false
): Promise<CoursePackageItem[]> {
  await ensureDbReady();
  const where = includeUnpublished ? "" : "WHERE is_published = TRUE";
  const { rows } = await query<Record<string, unknown>>(
    `SELECT
       id, slug, course_code, category, title_en, title_tr, description_en, description_tr,
       term_en, term_tr, cover_image, entry_file, source_zip_name, file_count, total_bytes,
       validation_report, is_published, is_listed, members_only, sort_order,
       created_at::text, updated_at::text
     FROM course_packages
     ${where}
     ORDER BY sort_order ASC, updated_at DESC, id DESC`
  );
  return rows.map(mapRowToCoursePackage);
}

export async function getCoursePackageBySlug(
  rawSlug: string,
  includeUnpublished = false
): Promise<CoursePackageItem | null> {
  await ensureDbReady();
  const slug = normalizeCourseSlug(rawSlug);
  if (!slug) return null;
  const pubClause = includeUnpublished ? "" : "AND is_published = TRUE";
  const { rows } = await query<Record<string, unknown>>(
    `SELECT
       id, slug, course_code, category, title_en, title_tr, description_en, description_tr,
       term_en, term_tr, cover_image, entry_file, source_zip_name, file_count, total_bytes,
       validation_report, is_published, is_listed, members_only, sort_order,
       created_at::text, updated_at::text
     FROM course_packages
     WHERE slug = $1 ${pubClause}
     LIMIT 1`,
    [slug]
  );
  return rows[0] ? mapRowToCoursePackage(rows[0]) : null;
}

export async function getCoursePackageById(
  id: number
): Promise<CoursePackageItem | null> {
  await ensureDbReady();
  const { rows } = await query<Record<string, unknown>>(
    `SELECT
       id, slug, course_code, category, title_en, title_tr, description_en, description_tr,
       term_en, term_tr, cover_image, entry_file, source_zip_name, file_count, total_bytes,
       validation_report, is_published, is_listed, members_only, sort_order,
       created_at::text, updated_at::text
     FROM course_packages
     WHERE id = $1
     LIMIT 1`,
    [id]
  );
  return rows[0] ? mapRowToCoursePackage(rows[0]) : null;
}

export async function createCoursePackageFromZip(params: {
  slug: string;
  course_code?: string;
  category?: string;
  title_en?: string;
  title_tr?: string;
  description_en?: string;
  description_tr?: string;
  term_en?: string;
  term_tr?: string;
  cover_image?: string;
  is_published?: boolean;
  is_listed?: boolean;
  members_only?: boolean;
  sort_order?: number;
  zipFileName: string;
  zipBuffer: Buffer;
}): Promise<CoursePackageItem> {
  await ensureDbReady();
  const slug = normalizeCourseSlug(params.slug);
  const slugCheck = validateCourseSlug(slug);
  if (!slugCheck.ok) {
    throw new Error(slugCheck.errorTr || slugCheck.errorEn);
  }

  const existing = await getCoursePackageBySlug(slug, true);
  if (existing) {
    throw new Error(
      `/${slug} adresi zaten "${existing.title_tr || existing.title_en}" dersi tarafından kullanılıyor.`
    );
  }

  const extracted = extractAndValidateCourseZip(params.zipBuffer, slug);
  const fallbackTitle =
    extracted.report.detectedTitle ||
    params.course_code?.trim() ||
    slug.toUpperCase();
  const titleEn = params.title_en?.trim() || fallbackTitle;
  const titleTr = params.title_tr?.trim() || titleEn;
  const courseCode =
    params.course_code?.trim() || slug.toUpperCase().slice(0, 16);

  const { rows } = await query<Record<string, unknown>>(
    `INSERT INTO course_packages (
       slug, course_code, category, title_en, title_tr, description_en, description_tr,
       term_en, term_tr, cover_image, entry_file, source_zip_name, file_count, total_bytes,
       validation_report, is_published, is_listed, members_only, sort_order, updated_at
     )
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15::jsonb,$16,$17,$18,$19,NOW())
     RETURNING
       id, slug, course_code, category, title_en, title_tr, description_en, description_tr,
       term_en, term_tr, cover_image, entry_file, source_zip_name, file_count, total_bytes,
       validation_report, is_published, is_listed, members_only, sort_order,
       created_at::text, updated_at::text`,
    [
      slug,
      courseCode,
      params.category?.trim() || "Courses",
      titleEn,
      titleTr,
      params.description_en?.trim() || "",
      params.description_tr?.trim() || "",
      params.term_en?.trim() || "",
      params.term_tr?.trim() || "",
      params.cover_image?.trim() || "",
      extracted.entryFile,
      params.zipFileName,
      extracted.files.length,
      extracted.totalBytes,
      JSON.stringify(extracted.report),
      params.is_published !== false,
      params.is_listed !== false,
      Boolean(params.members_only),
      Number(params.sort_order || 0),
    ]
  );

  const created = mapRowToCoursePackage(rows[0]);

  for (const file of extracted.files) {
    await query(
      `INSERT INTO course_package_files (package_id, file_path, mime_type, size_bytes, data, updated_at)
       VALUES ($1, $2, $3, $4, $5, NOW())`,
      [created.id, file.filePath, file.mimeType, file.sizeBytes, file.data]
    );
  }

  writeFilesToDiskCache(slug, extracted.files);
  await touchSiteLastUpdated();
  return created;
}

export async function updateCoursePackage(params: {
  id: number;
  slug?: string;
  course_code?: string;
  category?: string;
  title_en?: string;
  title_tr?: string;
  description_en?: string;
  description_tr?: string;
  term_en?: string;
  term_tr?: string;
  cover_image?: string;
  entry_file?: string;
  is_published?: boolean;
  is_listed?: boolean;
  members_only?: boolean;
  sort_order?: number;
  zipFileName?: string;
  zipBuffer?: Buffer;
}): Promise<CoursePackageItem> {
  await ensureDbReady();
  const current = await getCoursePackageById(params.id);
  if (!current) {
    throw new Error("Ders paketi bulunamadı.");
  }

  const nextSlug =
    params.slug !== undefined
      ? normalizeCourseSlug(params.slug)
      : current.slug;
  const slugCheck = validateCourseSlug(nextSlug);
  if (!slugCheck.ok) {
    throw new Error(slugCheck.errorTr || slugCheck.errorEn);
  }

  if (nextSlug !== current.slug) {
    const conflict = await getCoursePackageBySlug(nextSlug, true);
    if (conflict && conflict.id !== current.id) {
      throw new Error(
        `/${nextSlug} adresi zaten başka bir ders tarafından kullanılıyor.`
      );
    }
  }

  let entryFile = params.entry_file?.trim() || current.entry_file;
  let sourceZipName = current.source_zip_name;
  let fileCount = current.file_count;
  let totalBytes = current.total_bytes;
  let report = current.validation_report;

  if (params.zipBuffer && params.zipBuffer.length > 0) {
    const extracted = extractAndValidateCourseZip(params.zipBuffer, nextSlug);
    entryFile = extracted.entryFile;
    sourceZipName = params.zipFileName || current.source_zip_name;
    fileCount = extracted.files.length;
    totalBytes = extracted.totalBytes;
    report = extracted.report;

    await query("DELETE FROM course_package_files WHERE package_id = $1", [
      current.id,
    ]);
    for (const file of extracted.files) {
      await query(
        `INSERT INTO course_package_files (package_id, file_path, mime_type, size_bytes, data, updated_at)
         VALUES ($1, $2, $3, $4, $5, NOW())`,
        [current.id, file.filePath, file.mimeType, file.sizeBytes, file.data]
      );
    }
    if (nextSlug !== current.slug) {
      removeDiskCache(current.slug);
    }
    writeFilesToDiskCache(nextSlug, extracted.files);
  } else if (nextSlug !== current.slug) {
    removeDiskCache(current.slug);
  }

  const titleEn =
    params.title_en !== undefined
      ? params.title_en.trim() || current.title_en
      : current.title_en;
  const titleTr =
    params.title_tr !== undefined
      ? params.title_tr.trim() || titleEn
      : current.title_tr;

  const { rows } = await query<Record<string, unknown>>(
    `UPDATE course_packages
     SET slug = $1,
         course_code = $2,
         category = $3,
         title_en = $4,
         title_tr = $5,
         description_en = $6,
         description_tr = $7,
         term_en = $8,
         term_tr = $9,
         cover_image = $10,
         entry_file = $11,
         source_zip_name = $12,
         file_count = $13,
         total_bytes = $14,
         validation_report = $15::jsonb,
         is_published = $16,
         is_listed = $17,
         members_only = $18,
         sort_order = $19,
         updated_at = NOW()
     WHERE id = $20
     RETURNING
       id, slug, course_code, category, title_en, title_tr, description_en, description_tr,
       term_en, term_tr, cover_image, entry_file, source_zip_name, file_count, total_bytes,
       validation_report, is_published, is_listed, members_only, sort_order,
       created_at::text, updated_at::text`,
    [
      nextSlug,
      params.course_code !== undefined
        ? params.course_code.trim()
        : current.course_code,
      params.category !== undefined
        ? params.category.trim() || "Courses"
        : current.category || "Courses",
      titleEn,
      titleTr,
      params.description_en !== undefined
        ? params.description_en.trim()
        : current.description_en,
      params.description_tr !== undefined
        ? params.description_tr.trim()
        : current.description_tr,
      params.term_en !== undefined ? params.term_en.trim() : current.term_en,
      params.term_tr !== undefined ? params.term_tr.trim() : current.term_tr,
      params.cover_image !== undefined
        ? params.cover_image.trim()
        : current.cover_image,
      entryFile,
      sourceZipName,
      fileCount,
      totalBytes,
      JSON.stringify(report),
      params.is_published !== undefined
        ? params.is_published
        : current.is_published,
      params.is_listed !== undefined ? params.is_listed : current.is_listed,
      params.members_only !== undefined
        ? Boolean(params.members_only)
        : current.members_only,
      params.sort_order !== undefined
        ? Number(params.sort_order)
        : current.sort_order,
      current.id,
    ]
  );

  await touchSiteLastUpdated();
  return mapRowToCoursePackage(rows[0]);
}

export async function deleteCoursePackage(id: number): Promise<boolean> {
  await ensureDbReady();
  const current = await getCoursePackageById(id);
  if (!current) return false;
  await query("DELETE FROM course_packages WHERE id = $1", [id]);
  removeDiskCache(current.slug);
  await touchSiteLastUpdated();
  return true;
}

export async function listCoursePackageFiles(
  packageId: number
): Promise<CoursePackageFileMeta[]> {
  await ensureDbReady();
  const { rows } = await query<{
    id: number;
    file_path: string;
    mime_type: string;
    size_bytes: number;
    updated_at: string;
  }>(
    `SELECT id, file_path, mime_type, size_bytes, updated_at::text
     FROM course_package_files
     WHERE package_id = $1
     ORDER BY file_path ASC`,
    [packageId]
  );
  return rows.map((r) => ({
    id: Number(r.id),
    file_path: r.file_path,
    mime_type: r.mime_type,
    size_bytes: Number(r.size_bytes),
    is_editable_text: isEditableTextFile(r.file_path),
    updated_at: r.updated_at,
  }));
}

export async function readCoursePackageFile(
  pkg: CoursePackageItem,
  rawRelPath: string
): Promise<{
  buffer: Buffer;
  mimeType: string;
  resolvedPath: string;
  isSubdirIndexRedirect?: boolean;
} | null> {
  await ensureDbReady();
  const cleanRel =
    rawRelPath === "" || rawRelPath === "/"
      ? pkg.entry_file || "index.html"
      : sanitizePackageFilePath(rawRelPath);
  if (!cleanRel) return null;

  // 1) Try exact file from fast disk cache
  const diskTarget = path.join(
    /*turbopackIgnore: true*/ getCourseCacheRoot(pkg.slug),
    cleanRel
  );
  try {
    if (fs.existsSync(/*turbopackIgnore: true*/ diskTarget)) {
      const st = fs.statSync(/*turbopackIgnore: true*/ diskTarget);
      if (st.isFile()) {
        return {
          buffer: fs.readFileSync(/*turbopackIgnore: true*/ diskTarget),
          mimeType: getCourseMimeType(cleanRel),
          resolvedPath: cleanRel,
        };
      }
    }
  } catch {
    // fallback to DB
  }

  // 2) Read from PostgreSQL course_package_files (exact or case-insensitive fallback)
  let { rows } = await query<{
    file_path: string;
    mime_type: string;
    data: Buffer | Uint8Array;
  }>(
    `SELECT file_path, mime_type, data
     FROM course_package_files
     WHERE package_id = $1 AND file_path = $2
     LIMIT 1`,
    [pkg.id, cleanRel]
  );

  if (!rows[0]) {
    const ciRes = await query<{
      file_path: string;
      mime_type: string;
      data: Buffer | Uint8Array;
    }>(
      `SELECT file_path, mime_type, data
       FROM course_package_files
       WHERE package_id = $1 AND LOWER(file_path) = LOWER($2)
       LIMIT 1`,
      [pkg.id, cleanRel]
    );
    rows = ciRes.rows;
  }

  // 3) Check if cleanRel is a subdirectory containing index.html
  if (!rows[0] && !path.posix.extname(cleanRel)) {
    const subIndex = `${cleanRel.replace(/\/+$/, "")}/index.html`;
    const subRes = await query<{
      file_path: string;
      mime_type: string;
      data: Buffer | Uint8Array;
    }>(
      `SELECT file_path, mime_type, data
       FROM course_package_files
       WHERE package_id = $1 AND LOWER(file_path) = LOWER($2)
       LIMIT 1`,
      [pkg.id, subIndex]
    );
    if (subRes.rows[0]) {
      const buf = Buffer.from(subRes.rows[0].data);
      return {
        buffer: buf,
        mimeType: subRes.rows[0].mime_type || getCourseMimeType(subRes.rows[0].file_path),
        resolvedPath: subRes.rows[0].file_path,
        isSubdirIndexRedirect: true,
      };
    }
  }

  if (!rows[0]) return null;

  const buffer = Buffer.from(rows[0].data);
  const resolvedPath = rows[0].file_path;
  const mimeType = rows[0].mime_type || getCourseMimeType(resolvedPath);

  // Warm disk cache opportunistically
  try {
    const warmPath = path.join(
      /*turbopackIgnore: true*/ getCourseCacheRoot(pkg.slug),
      resolvedPath
    );
    fs.mkdirSync(/*turbopackIgnore: true*/ path.dirname(warmPath), {
      recursive: true,
    });
    fs.writeFileSync(/*turbopackIgnore: true*/ warmPath, buffer);
  } catch {
    // ignore
  }

  return {
    buffer,
    mimeType,
    resolvedPath,
  };
}

async function refreshPackageSummaryAfterFileEdit(
  pkg: CoursePackageItem
): Promise<CoursePackageItem> {
  const { rows } = await query<{
    file_path: string;
    mime_type: string;
    size_bytes: number;
    data: Buffer | Uint8Array;
  }>(
    `SELECT file_path, mime_type, size_bytes, data
     FROM course_package_files
     WHERE package_id = $1
     ORDER BY file_path ASC`,
    [pkg.id]
  );

  const files: ExtractedCourseFile[] = rows.map((r) => ({
    filePath: r.file_path,
    mimeType: r.mime_type,
    sizeBytes: Number(r.size_bytes),
    data: Buffer.from(r.data),
  }));
  const totalBytes = files.reduce((acc, f) => acc + f.sizeBytes, 0);
  const { entryFile, report } = inspectEntryHtmlAndBuildReport(
    files,
    pkg.slug,
    pkg.validation_report?.strippedRootFolder ?? null,
    pkg.entry_file
  );

  const updated = await query<Record<string, unknown>>(
    `UPDATE course_packages
     SET entry_file = $1,
         file_count = $2,
         total_bytes = $3,
         validation_report = $4::jsonb,
         updated_at = NOW()
     WHERE id = $5
     RETURNING
       id, slug, course_code, title_en, title_tr, description_en, description_tr,
       term_en, term_tr, entry_file, source_zip_name, file_count, total_bytes,
       validation_report, is_published, is_listed, sort_order,
       created_at::text, updated_at::text`,
    [entryFile || pkg.entry_file, files.length, totalBytes, JSON.stringify(report), pkg.id]
  );
  await touchSiteLastUpdated();
  return mapRowToCoursePackage(updated.rows[0]);
}

export async function upsertSingleCourseFile(params: {
  packageId: number;
  filePath: string;
  data: Buffer;
}): Promise<CoursePackageItem> {
  await ensureDbReady();
  const pkg = await getCoursePackageById(params.packageId);
  if (!pkg) throw new Error("Ders paketi bulunamadı.");

  const cleanPath = sanitizePackageFilePath(params.filePath);
  if (!cleanPath) {
    throw new Error("Geçersiz dosya yolu.");
  }
  const mimeType = getCourseMimeType(cleanPath);

  await query(
    `INSERT INTO course_package_files (package_id, file_path, mime_type, size_bytes, data, updated_at)
     VALUES ($1, $2, $3, $4, $5, NOW())
     ON CONFLICT (package_id, file_path) DO UPDATE
     SET mime_type = EXCLUDED.mime_type,
         size_bytes = EXCLUDED.size_bytes,
         data = EXCLUDED.data,
         updated_at = NOW()`,
    [pkg.id, cleanPath, mimeType, params.data.length, params.data]
  );

  try {
    const cacheTarget = path.join(
      /*turbopackIgnore: true*/ getCourseCacheRoot(pkg.slug),
      cleanPath
    );
    fs.mkdirSync(/*turbopackIgnore: true*/ path.dirname(cacheTarget), {
      recursive: true,
    });
    fs.writeFileSync(/*turbopackIgnore: true*/ cacheTarget, params.data);
  } catch {
    // ignore
  }

  return refreshPackageSummaryAfterFileEdit(pkg);
}

export async function deleteSingleCourseFile(params: {
  packageId: number;
  filePath: string;
}): Promise<CoursePackageItem> {
  await ensureDbReady();
  const pkg = await getCoursePackageById(params.packageId);
  if (!pkg) throw new Error("Ders paketi bulunamadı.");

  const cleanPath = sanitizePackageFilePath(params.filePath);
  if (!cleanPath) throw new Error("Geçersiz dosya yolu.");
  if (cleanPath === pkg.entry_file) {
    throw new Error(
      `Ana açılış dosyası (${pkg.entry_file}) silinemez; içeriğini düzenleyebilir veya yeni ZIP yükleyebilirsiniz.`
    );
  }

  await query(
    `DELETE FROM course_package_files WHERE package_id = $1 AND file_path = $2`,
    [pkg.id, cleanPath]
  );

  try {
    const cacheTarget = path.join(
      /*turbopackIgnore: true*/ getCourseCacheRoot(pkg.slug),
      cleanPath
    );
    fs.rmSync(/*turbopackIgnore: true*/ cacheTarget, { force: true });
  } catch {
    // ignore
  }

  return refreshPackageSummaryAfterFileEdit(pkg);
}
