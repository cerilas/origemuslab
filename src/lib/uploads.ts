import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const EXT_MIME: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".gif": "image/gif",
  ".pdf": "application/pdf",
};

const MIME_EXT: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/svg+xml": ".svg",
  "image/gif": ".gif",
  "application/pdf": ".pdf",
};

export function getUploadDir(): string {
  if (process.env.UPLOAD_DIR) {
    return process.env.UPLOAD_DIR;
  }
  if (process.env.RAILWAY_VOLUME_MOUNT_PATH) {
    return process.env.RAILWAY_VOLUME_MOUNT_PATH;
  }
  if (fs.existsSync("/uploads")) {
    return "/uploads";
  }
  return path.join(process.cwd(), "storage", "uploads");
}

export function ensureUploadDir(): string {
  const dir = getUploadDir();
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

export function getMimeFromFilename(filename: string): string {
  const ext = path.extname(filename).toLowerCase();
  return EXT_MIME[ext] || "application/octet-stream";
}

export function saveUploadedFile(
  originalName: string,
  mimeType: string,
  buffer: Buffer
): { storedName: string; url: string; sizeBytes: number } {
  const dir = ensureUploadDir();
  const rawBase = path
    .basename(originalName, path.extname(originalName))
    .replace(/[^a-zA-Z0-9_-]/g, "_")
    .slice(0, 80);
  const ext =
    path.extname(originalName).toLowerCase() || MIME_EXT[mimeType] || ".bin";
  const safeExt = EXT_MIME[ext] ? ext : MIME_EXT[mimeType] || ".bin";
  const suffix = crypto.randomBytes(4).toString("hex");
  const storedName = `${Date.now()}-${suffix}-${rawBase || "asset"}${safeExt}`;
  const fullPath = path.join(/*turbopackIgnore: true*/ dir, storedName);
  fs.writeFileSync(/*turbopackIgnore: true*/ fullPath, buffer);
  return {
    storedName,
    url: `/uploads/${storedName}`,
    sizeBytes: buffer.length,
  };
}

export function listUploadedFiles(): Array<{
  filename: string;
  url: string;
  mime_type: string;
  size_bytes: number;
  created_at: string;
}> {
  const dir = ensureUploadDir();
  const entries = fs.readdirSync(/*turbopackIgnore: true*/ dir, { withFileTypes: true });
  const results: Array<{
    filename: string;
    url: string;
    mime_type: string;
    size_bytes: number;
    created_at: string;
  }> = [];

  for (const entry of entries) {
    if (!entry.isFile() || entry.name.startsWith(".")) continue;
    const fullPath = path.join(/*turbopackIgnore: true*/ dir, entry.name);
    const stat = fs.statSync(/*turbopackIgnore: true*/ fullPath);
    results.push({
      filename: entry.name,
      url: `/uploads/${entry.name}`,
      mime_type: getMimeFromFilename(entry.name),
      size_bytes: stat.size,
      created_at: stat.mtime.toISOString(),
    });
  }

  return results.sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export function readUploadedFile(filename: string): {
  buffer: Buffer;
  mimeType: string;
  safeName: string;
} | null {
  const safeName = path.basename(filename);
  if (!safeName || safeName !== filename || safeName.startsWith(".")) {
    return null;
  }
  const fullPath = path.join(/*turbopackIgnore: true*/ getUploadDir(), safeName);
  if (!fs.existsSync(/*turbopackIgnore: true*/ fullPath)) return null;
  const stat = fs.statSync(/*turbopackIgnore: true*/ fullPath);
  if (!stat.isFile()) return null;
  return {
    buffer: fs.readFileSync(/*turbopackIgnore: true*/ fullPath),
    mimeType: getMimeFromFilename(safeName),
    safeName,
  };
}

export function deleteUploadedFile(filename: string): boolean {
  const safeName = path.basename(filename);
  if (!safeName || safeName !== filename || safeName.startsWith(".")) {
    return false;
  }
  const fullPath = path.join(/*turbopackIgnore: true*/ getUploadDir(), safeName);
  if (!fs.existsSync(/*turbopackIgnore: true*/ fullPath)) return false;
  fs.unlinkSync(/*turbopackIgnore: true*/ fullPath);
  return true;
}
