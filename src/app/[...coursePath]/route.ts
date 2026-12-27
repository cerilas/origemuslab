import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getMemberFromSession } from "@/lib/member-auth";
import {
  getCoursePackageBySlug,
  readCoursePackageFile,
  RESERVED_COURSE_SLUGS,
} from "@/lib/course-packages";

function buildMembersOnlyHtml(nextPath: string, courseTitle?: string): string {
  const safeTarget = `/account?next=${encodeURIComponent(nextPath)}`;
  const safeTitle = (courseTitle || "Bu ders paketi")
    .replace(/[<>&"']/g, "")
    .slice(0, 140);

  return `<!doctype html>
<html lang="tr">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Üyelere Özel İçerik — Origemus Decision Lab</title>
  <noscript><meta http-equiv="refresh" content="3;url=${safeTarget}" /></noscript>
  <style>
    body {
      margin: 0;
      min-height: 100dvh;
      display: grid;
      place-items: center;
      padding: 24px;
      background: #f6f4dd;
      color: #310f2b;
      font-family: Roboto, system-ui, -apple-system, sans-serif;
    }
    .card {
      max-width: 500px;
      width: 100%;
      background: #fffcf2;
      border: 1px solid rgba(132, 20, 63, 0.28);
      border-radius: 12px;
      padding: 28px;
      box-shadow: 0 14px 36px rgba(49, 15, 43, 0.08);
    }
    .code {
      display: inline-block;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #84143f;
      background: rgba(132, 20, 63, 0.1);
      padding: 4px 9px;
      border-radius: 999px;
    }
    h1 {
      margin: 12px 0 10px;
      font-size: 22px;
      line-height: 1.25;
    }
    p {
      margin: 0 0 18px;
      font-size: 14.5px;
      line-height: 1.6;
      color: #532349;
    }
    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      align-items: center;
    }
    .btn-primary {
      display: inline-flex;
      align-items: center;
      padding: 10px 16px;
      border-radius: 6px;
      background: #84143f;
      color: #ffffff;
      font-weight: 700;
      font-size: 13.5px;
      text-decoration: none;
    }
    .btn-ghost {
      display: inline-flex;
      align-items: center;
      padding: 10px 14px;
      border-radius: 6px;
      border: 1px solid rgba(49, 15, 43, 0.2);
      color: #310f2b;
      font-weight: 600;
      font-size: 13.5px;
      text-decoration: none;
    }
    .timer {
      margin-top: 14px;
      font-size: 12px;
      color: #7c4d6b;
    }
  </style>
</head>
<body>
  <main class="card" role="alert">
    <div class="code">MEMBERS ONLY // ÜYELERE ÖZEL</div>
    <h1>Bu İçeriğe Yalnızca Site Üyeleri Girebilir</h1>
    <p><strong>${safeTitle}</strong> içeriğini görüntülemek için site üyesi olarak giriş yapmanız gerekmektedir. Giriş yapma sayfasına yönlendiriliyorsunuz.</p>
    <div class="actions">
      <a class="btn-primary" href="${safeTarget}">Giriş Yap / Üye Ol →</a>
      <a class="btn-ghost" href="/courses">← Derslere Dön</a>
    </div>
    <div class="timer" id="og-redir-msg">2 saniye içinde giriş sayfasına yönlendiriliyorsunuz...</div>
  </main>
  <script>
    setTimeout(function () {
      window.location.replace(${JSON.stringify(safeTarget)});
    }, 2200);
  </script>
</body>
</html>`;
}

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

function injectCourseAnalytics(htmlText: string): string {
  if (htmlText.includes("origemus-course-analytics")) {
    return htmlText;
  }

  const trackerSnippet = `
<script id="origemus-course-analytics">
(() => {
  try {
    const CONSENT_COOKIE = "origemus_cookie_consent";
    const VISITOR_COOKIE = "origemus_vid";
    const SESSION_KEY = "origemus_sid";
    const MAX_AGE = 60 * 60 * 24 * 180;

    const readCookie = (name) => {
      const esc = name.replace(/[.*+?^$()|[\\]\\\\]/g, "\\\\$&");
      const m = document.cookie.match(new RegExp("(?:^|; )" + esc + "=([^;]*)"));
      return m ? decodeURIComponent(m[1]) : null;
    };

    const writeCookie = (name, value, maxAge) => {
      const sec = location.protocol === "https:" ? "; Secure" : "";
      document.cookie = name + "=" + encodeURIComponent(value) + "; Path=/; Max-Age=" + maxAge + "; SameSite=Lax" + sec;
    };

    const readConsent = () => {
      const c = readCookie(CONSENT_COOKIE);
      if (c === "accepted" || c === "rejected") return c;
      try {
        const s = localStorage.getItem(CONSENT_COOKIE);
        if (s === "accepted" || s === "rejected") {
          writeCookie(CONSENT_COOKIE, s, MAX_AGE);
          return s;
        }
      } catch {}
      return "unset";
    };

    const randomId = () =>
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 12);

    const getVisitorId = () => {
      const existing = readCookie(VISITOR_COOKIE);
      if (existing && existing.length >= 8 && existing.length <= 80) return existing;
      const fresh = randomId();
      writeCookie(VISITOR_COOKIE, fresh, MAX_AGE);
      return fresh;
    };

    const getSessionId = () => {
      try {
        const existing = sessionStorage.getItem(SESSION_KEY);
        if (existing && existing.length >= 8 && existing.length <= 80) return existing;
        const fresh = randomId();
        sessionStorage.setItem(SESSION_KEY, fresh);
        return fresh;
      } catch {
        return randomId();
      }
    };

    let started = false;
    const startTracking = () => {
      if (started || readConsent() !== "accepted") return;
      started = true;

      const visitorId = getVisitorId();
      const sessionId = getSessionId();
      let visitId = null;
      let visibleMs = 0;
      let visibleSince = document.visibilityState === "visible" ? Date.now() : null;
      let currentPath = location.pathname + (location.hash || "");

      const elapsedSeconds = () => {
        const extra = visibleSince !== null ? Date.now() - visibleSince : 0;
        return Math.max(0, Math.round((visibleMs + extra) / 1000));
      };

      const sendUpdate = (event) => {
        if (!visitId) return;
        const payload = JSON.stringify({
          event,
          visitId,
          sessionId,
          visitorId,
          durationSeconds: elapsedSeconds(),
        });
        if (event === "leave" && typeof navigator.sendBeacon === "function") {
          navigator.sendBeacon("/api/analytics/track", new Blob([payload], { type: "text/plain;charset=UTF-8" }));
          return;
        }
        fetch("/api/analytics/track", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: payload,
          keepalive: event === "leave",
        }).catch(() => {});
      };

      const trackPath = (pathToTrack) => {
        visitId = null;
        visibleMs = 0;
        visibleSince = document.visibilityState === "visible" ? Date.now() : null;
        currentPath = pathToTrack;

        fetch("/api/analytics/track", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            event: "pageview",
            sessionId,
            visitorId,
            path: pathToTrack,
            referrer: document.referrer || "",
          }),
        })
          .then((r) => (r.ok ? r.json() : null))
          .then((d) => {
            if (d && d.tracked && d.visitId && currentPath === pathToTrack) {
              visitId = d.visitId;
            }
          })
          .catch(() => {});
      };

      trackPath(currentPath);

      window.addEventListener("hashchange", () => {
        const nextPath = location.pathname + (location.hash || "");
        if (nextPath !== currentPath) {
          sendUpdate("leave");
          trackPath(nextPath);
        }
      });

      document.addEventListener("click", (evt) => {
        const target = evt.target && evt.target.closest ? evt.target.closest("a[href]") : null;
        if (!target) return;
        const href = target.getAttribute("href") || "";
        if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) return;
        try {
          const url = new URL(href, location.href);
          if (url.origin !== location.origin) return;
          if (/\\.(pdf|docx?|pptx?|xlsx?|zip)$/i.test(url.pathname)) {
            fetch("/api/analytics/track", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                event: "pageview",
                sessionId,
                visitorId,
                path: url.pathname,
                referrer: currentPath,
              }),
              keepalive: true,
            }).catch(() => {});
          }
        } catch {}
      });

      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "hidden") {
          if (visibleSince !== null) {
            visibleMs += Date.now() - visibleSince;
            visibleSince = null;
          }
          sendUpdate("leave");
        } else {
          visibleSince = Date.now();
        }
      });

      window.addEventListener("pagehide", () => {
        if (visibleSince !== null) {
          visibleMs += Date.now() - visibleSince;
          visibleSince = null;
        }
        sendUpdate("leave");
      });

      window.setInterval(() => {
        if (document.visibilityState === "visible") {
          sendUpdate("heartbeat");
        }
      }, 25000);
    };

    const consent = readConsent();
    if (consent === "accepted") {
      startTracking();
    } else if (consent === "unset" && document.body) {
      const box = document.createElement("aside");
      box.setAttribute("aria-label", "Cookie consent");
      box.style.cssText =
        "position:fixed;right:14px;bottom:14px;z-index:9999;max-width:310px;padding:12px 14px;border-radius:10px;background:#fffcf2;color:#310f2b;border:1px solid rgba(49,15,43,0.22);box-shadow:0 12px 32px rgba(0,0,0,0.16);font:12.5px/1.45 system-ui,-apple-system,sans-serif;";
      box.innerHTML =
        '<div style="font-weight:700;margin-bottom:4px;">Çerez &amp; İstatistik Tercihi</div>' +
        '<div style="opacity:0.85;margin-bottom:9px;">Ders modülü kullanım istatistikleri yalnızca onayınızla anonim kaydedilir.</div>' +
        '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
        '<button type="button" data-og-consent="accepted" style="padding:5px 10px;border-radius:6px;border:0;background:#84143f;color:#fff;font-weight:700;font-size:12px;cursor:pointer;">Kabul Et</button>' +
        '<button type="button" data-og-consent="rejected" style="padding:5px 10px;border-radius:6px;border:1px solid rgba(49,15,43,0.22);background:transparent;color:#310f2b;font-weight:600;font-size:12px;cursor:pointer;">Reddet</button>' +
        "</div>";
      box.addEventListener("click", (e) => {
        const btn = e.target && e.target.closest ? e.target.closest("[data-og-consent]") : null;
        if (!btn) return;
        const val = btn.getAttribute("data-og-consent");
        writeCookie(CONSENT_COOKIE, val, MAX_AGE);
        try { localStorage.setItem(CONSENT_COOKIE, val); } catch {}
        box.remove();
        if (val === "accepted") startTracking();
      });
      document.body.appendChild(box);
    }
  } catch {}
})();
</script>`;

  if (/<\/body>/i.test(htmlText)) {
    return htmlText.replace(/<\/body>/i, `${trackerSnippet}\n</body>`);
  }
  if (/<\/html>/i.test(htmlText)) {
    return htmlText.replace(/<\/html>/i, `${trackerSnippet}\n</html>`);
  }
  return `${htmlText}\n${trackerSnippet}`;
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

  if (pkg.members_only) {
    const member = await getMemberFromSession();
    if (!member) {
      const accept = request.headers.get("accept") || "";
      const relLower = (coursePath.length === 1 ? "" : coursePath.slice(1).join("/")).toLowerCase();
      const wantsHtml =
        coursePath.length === 1 ||
        relLower === "" ||
        relLower.endsWith(".html") ||
        relLower.endsWith(".htm") ||
        !relLower.includes(".") ||
        accept.includes("text/html");

      if (wantsHtml) {
        const nextPath = `${pathname}${request.nextUrl.search}`;
        return new NextResponse(
          buildMembersOnlyHtml(nextPath, pkg.title_tr || pkg.title_en),
          {
            status: 200,
            headers: {
              "Content-Type": "text/html; charset=utf-8",
              "Cache-Control": "no-store",
            },
          }
        );
      }

      return NextResponse.json(
        { error: "Bu içeriğe yalnızca site üyeleri erişebilir." },
        { status: 401, headers: { "Cache-Control": "no-store" } }
      );
    }
  }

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
            "Cache-Control": pkg.members_only
              ? "private, no-store"
              : "public, max-age=60, must-revalidate",
            "X-Content-Type-Options": "nosniff",
          },
        });
      }
    }
  }

  const isHtml = file.mimeType.startsWith("text/html");
  const finalBuffer = isHtml
    ? Buffer.from(injectCourseAnalytics(file.buffer.toString("utf8")), "utf8")
    : file.buffer;
  const body = new Uint8Array(finalBuffer);
  return new NextResponse(body, {
    status: 200,
    headers: {
      "Content-Type": file.mimeType,
      "Content-Length": String(body.byteLength),
      "Accept-Ranges": "bytes",
      "Cache-Control": pkg.members_only
        ? "private, no-store"
        : isHtml
        ? "no-cache"
        : "public, max-age=120, must-revalidate",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
