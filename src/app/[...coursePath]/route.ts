import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import {
  getCoursePackageBySlug,
  readCoursePackageFile,
  RESERVED_COURSE_SLUGS,
} from "@/lib/course-packages";

function buildNotFoundHtml(pathname: string): string {
  const safePath = pathname.replace(/[<>&"']/g, "");
  return `<!doctype html>
<html lang="tr">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>404 · Sayfa Bulunamadı — Origemus Decision Lab</title>
  <style>
    body {
      margin: 0;
      min-height: 100dvh;
      display: grid;
      place-items: center;
      padding: 24px;
      background: #f6f4dd;
      color: #310f2b;
      font-family: system-ui, -apple-system, sans-serif;
    }
    .card {
      max-width: 480px;
      width: 100%;
      background: #fffcf2;
      border: 1px solid rgba(49, 15, 43, 0.18);
      border-radius: 12px;
      padding: 28px;
    }
    .code {
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #84143f;
    }
    h1 {
      margin: 8px 0 10px;
      font-size: 24px;
      line-height: 1.2;
    }
    p {
      margin: 0 0 18px;
      font-size: 14.5px;
      line-height: 1.55;
      color: #532349;
    }
    a {
      display: inline-flex;
      align-items: center;
      padding: 9px 15px;
      border-radius: 6px;
      background: #84143f;
      color: #ffffff;
      font-weight: 700;
      font-size: 13.5px;
      text-decoration: none;
    }
  </style>
</head>
<body>
  <main class="card">
    <div class="code">404 // NOT FOUND</div>
    <h1>İçerik veya Ders Modülü Bulunamadı</h1>
    <p><code>${safePath}</code> adresinde aktif bir sayfa veya yayınlanmış ders modülü bulunmuyor.</p>
    <a href="/">Ana Sayfaya Dön →</a>
  </main>
</body>
</html>`;
}

export async function GET(
  request: NextRequest,
  context: RouteContext<"/[...coursePath]">
) {
  const { coursePath } = await context.params;
  if (!Array.isArray(coursePath) || coursePath.length === 0) {
    return new NextResponse(buildNotFoundHtml(request.nextUrl.pathname), {
      status: 404,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    });
  }

  const rawSlug = coursePath[0] || "";
  if (RESERVED_COURSE_SLUGS.has(rawSlug.toLowerCase())) {
    return new NextResponse(buildNotFoundHtml(request.nextUrl.pathname), {
      status: 404,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    });
  }

  let pkg = await getCoursePackageBySlug(rawSlug, false);
  if (!pkg) {
    const admin = await getAdminSession();
    if (admin) {
      pkg = await getCoursePackageBySlug(rawSlug, true);
    }
  }

  if (!pkg) {
    return new NextResponse(buildNotFoundHtml(request.nextUrl.pathname), {
      status: 404,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    });
  }

  const pathname = request.nextUrl.pathname;

  // Ensure trailing slash on root course URL (/ie275 -> /ie275/) so relative assets & hash links resolve cleanly
  if (coursePath.length === 1 && !pathname.endsWith("/")) {
    const targetUrl = new URL(
      `/${pkg.slug}/${request.nextUrl.search}`,
      request.url
    );
    return NextResponse.redirect(targetUrl, 307);
  }

  const relPath =
    coursePath.length === 1 ? "" : coursePath.slice(1).join("/");

  const file = await readCoursePackageFile(pkg, relPath);
  if (!file) {
    return new NextResponse(buildNotFoundHtml(pathname), {
      status: 404,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    });
  }

  if (file.isSubdirIndexRedirect && !pathname.endsWith("/")) {
    const targetUrl = new URL(
      `${pathname}/${request.nextUrl.search}`,
      request.url
    );
    return NextResponse.redirect(targetUrl, 307);
  }

  const total = file.buffer.length;
  const rangeHeader = request.headers.get("range");

  if (rangeHeader && total > 0) {
    const m = /^bytes=(\d*)-(\d*)$/i.exec(rangeHeader.trim());
    if (m) {
      const start = m[1] ? parseInt(m[1], 10) : 0;
      const end = m[2] ? Math.min(parseInt(m[2], 10), total - 1) : total - 1;
      if (
        Number.isFinite(start) &&
        Number.isFinite(end) &&
        start >= 0 &&
        start <= end &&
        start < total
      ) {
        const chunk = new Uint8Array(file.buffer.subarray(start, end + 1));
        return new NextResponse(chunk, {
          status: 206,
          headers: {
            "Content-Type": file.mimeType,
            "Content-Range": `bytes ${start}-${end}/${total}`,
            "Content-Length": String(chunk.byteLength),
            "Accept-Ranges": "bytes",
            "Cache-Control": "public, max-age=60, must-revalidate",
            "X-Content-Type-Options": "nosniff",
          },
        });
      }
    }
  }

  const isHtml = file.mimeType.startsWith("text/html");
  const body = new Uint8Array(file.buffer);
  return new NextResponse(body, {
    status: 200,
    headers: {
      "Content-Type": file.mimeType,
      "Content-Length": String(body.byteLength),
      "Accept-Ranges": "bytes",
      "Cache-Control": isHtml
        ? "no-cache"
        : "public, max-age=120, must-revalidate",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
