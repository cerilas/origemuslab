import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { query } from "@/db/client";
import { ensureDbReady } from "@/db/init";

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

export function sanitizeExactFilename(rawName: string): string | null {
  const trimmed = rawName.trim();
  const base = path.basename(trimmed);
  if (
    !base ||
    base !== trimmed ||
    base.startsWith(".") ||
    base.length > 200 ||
    !/^[a-zA-Z0-9._-]+$/.test(base)
  ) {
    return null;
  }
  const ext = path.extname(base).toLowerCase();
  if (!EXT_MIME[ext]) return null;
  return base;
}

export function saveUploadedFile(
  originalName: string,
  mimeType: string,
  buffer: Buffer,
  exactFilename?: string | null
): { storedName: string; url: string; sizeBytes: number } {
  let storedName: string;
  if (exactFilename) {
    const clean = sanitizeExactFilename(exactFilename);
    if (!clean) {
      throw new Error("Invalid exact filename");
    }
    storedName = clean;
  } else {
    const rawBase = path
      .basename(originalName, path.extname(originalName))
      .replace(/[^a-zA-Z0-9_-]/g, "_")
      .slice(0, 80);
    const ext =
      path.extname(originalName).toLowerCase() || MIME_EXT[mimeType] || ".bin";
    const safeExt = EXT_MIME[ext] ? ext : MIME_EXT[mimeType] || ".bin";
    const suffix = crypto.randomBytes(4).toString("hex");
    storedName = `${Date.now()}-${suffix}-${rawBase || "asset"}${safeExt}`;
  }
  try {
    const dir = ensureUploadDir();
    const fullPath = path.join(/*turbopackIgnore: true*/ dir, storedName);
    fs.writeFileSync(/*turbopackIgnore: true*/ fullPath, buffer);
  } catch {
    // Disk cache write is best-effort; PostgreSQL is the durable store
  }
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

export async function saveUploadedMedia(
  originalName: string,
  mimeType: string,
  buffer: Buffer,
  exactFilename?: string | null
): Promise<{ storedName: string; url: string; sizeBytes: number }> {
  await ensureDbReady();
  const saved = saveUploadedFile(originalName, mimeType, buffer, exactFilename);
  await query(
    `INSERT INTO uploaded_media (filename, mime_type, size_bytes, data, created_at)
     VALUES ($1, $2, $3, $4, NOW())
     ON CONFLICT (filename) DO UPDATE
       SET mime_type = EXCLUDED.mime_type,
           size_bytes = EXCLUDED.size_bytes,
           data = EXCLUDED.data`,
    [saved.storedName, mimeType || getMimeFromFilename(saved.storedName), saved.sizeBytes, buffer]
  );
  return saved;
}

export async function readUploadedMedia(filename: string): Promise<{
  buffer: Buffer;
  mimeType: string;
  safeName: string;
} | null> {
  const safeName = path.basename(filename);
  if (!safeName || safeName !== filename || safeName.startsWith(".")) {
    return null;
  }

  // 1) Fast path: disk cache
  const diskFile = readUploadedFile(safeName);
  if (diskFile) return diskFile;

  // 2) Durable path: PostgreSQL uploaded_media
  await ensureDbReady();
  const { rows } = await query<{
    mime_type: string;
    data: Buffer | Uint8Array;
  }>(
    `SELECT mime_type, data
     FROM uploaded_media
     WHERE filename = $1
     LIMIT 1`,
    [safeName]
  );
  if (!rows[0]) return null;

  const buffer = Buffer.from(rows[0].data);
  const mimeType = rows[0].mime_type || getMimeFromFilename(safeName);

  // Best-effort rehydrate onto disk cache
  try {
    const dir = ensureUploadDir();
    fs.writeFileSync(path.join(/*turbopackIgnore: true*/ dir, safeName), buffer);
  } catch {
    // ignore
  }

  return { buffer, mimeType, safeName };
}

export async function listUploadedMedia(): Promise<
  Array<{
    filename: string;
    url: string;
    mime_type: string;
    size_bytes: number;
    created_at: string;
  }>
> {
  await ensureDbReady();
  const byName = new Map<
    string,
    {
      filename: string;
      url: string;
      mime_type: string;
      size_bytes: number;
      created_at: string;
    }
  >();

  try {
    for (const item of listUploadedFiles()) {
      byName.set(item.filename, item);
    }
  } catch {
    // ignore disk errors
  }

  const { rows } = await query<{
    filename: string;
    mime_type: string;
    size_bytes: number;
    created_at: string | Date;
  }>(
    `SELECT filename, mime_type, size_bytes, created_at
     FROM uploaded_media
     ORDER BY created_at DESC`
  );

  for (const row of rows) {
    byName.set(row.filename, {
      filename: row.filename,
      url: `/uploads/${row.filename}`,
      mime_type: row.mime_type || getMimeFromFilename(row.filename),
      size_bytes: Number(row.size_bytes) || 0,
      created_at:
        row.created_at instanceof Date
          ? row.created_at.toISOString()
          : String(row.created_at),
    });
  }

  return Array.from(byName.values()).sort((a, b) =>
    b.created_at.localeCompare(a.created_at)
  );
}

export async function deleteUploadedMedia(filename: string): Promise<boolean> {
  const safeName = path.basename(filename);
  if (!safeName || safeName !== filename || safeName.startsWith(".")) {
    return false;
  }
  await ensureDbReady();
  let deletedDisk = false;
  try {
    deletedDisk = deleteUploadedFile(safeName);
  } catch {
    deletedDisk = false;
  }
  const res = await query<{ filename: string }>(
    `DELETE FROM uploaded_media WHERE filename = $1 RETURNING filename`,
    [safeName]
  );
  return deletedDisk || res.rows.length > 0;
}
