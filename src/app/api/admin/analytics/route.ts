import { NextRequest, NextResponse } from "next/server";
import { connection } from "next/server";
import { query } from "@/db/client";
import { ensureDbReady } from "@/db/init";
import { requireAdminTab } from "@/lib/auth";
import { normalizeTurkeyProvince } from "@/lib/geoip";

type RangeKey = "24h" | "7d" | "30d" | "90d" | "all";

interface VisitRow {
  id: number;
  session_id: string;
  visitor_id: string;
  path: string;
  referrer: string;
  country_code: string;
  country_name: string;
  region: string;
  city: string;
  device_type: string;
  browser: string;
  started_at: string;
  last_seen_at: string;
  duration_seconds: number;
}

function resolveRange(raw: string | null): RangeKey {
  if (raw === "24h" || raw === "7d" || raw === "30d" || raw === "90d" || raw === "all") {
    return raw;
  }
  return "30d";
}

function getCutoffDate(range: RangeKey): Date | null {
  const now = new Date();
  switch (range) {
    case "24h":
      return new Date(now.getTime() - 24 * 60 * 60 * 1000);
    case "7d":
      return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    case "30d":
      return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    case "90d":
      return new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
    case "all":
      return null;
  }
}

function toHourKey(d: Date): string {
  const yyyy = d.getUTCFullYear();
  const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(d.getUTCDate()).padStart(2, "0");
  const hh = String(d.getUTCHours()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}T${hh}`;
}

function toDayKey(d: Date): string {
  const yyyy = d.getUTCFullYear();
  const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(d.getUTCDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export async function GET(request: NextRequest) {
  await connection();
  const auth = await requireAdminTab("analytics");
  if (!auth.user) {
    return NextResponse.json(
      { error: auth.status === 403 ? "Forbidden" : "Unauthorized" },
      { status: auth.status }
    );
  }

  try {
    await ensureDbReady();
    const range = resolveRange(request.nextUrl.searchParams.get("range"));
    const cutoff = getCutoffDate(range);

    const rowsRes = cutoff
      ? await query<VisitRow>(
          `SELECT id, session_id, visitor_id, path, referrer, country_code, country_name,
                  region, city, device_type, browser, started_at::text, last_seen_at::text,
                  duration_seconds
           FROM analytics_visits
           WHERE started_at >= $1
           ORDER BY started_at DESC
           LIMIT 20000`,
          [cutoff.toISOString()]
        )
      : await query<VisitRow>(
          `SELECT id, session_id, visitor_id, path, referrer, country_code, country_name,
                  region, city, device_type, browser, started_at::text, last_seen_at::text,
                  duration_seconds
           FROM analytics_visits
           ORDER BY started_at DESC
           LIMIT 20000`
        );

    const activeCutoff = new Date(Date.now() - 5 * 60 * 1000).toISOString();
    const [activeRes, coursesRes] = await Promise.all([
      query<{ count: string }>(
        `SELECT COUNT(DISTINCT session_id)::text AS count
         FROM analytics_visits
         WHERE last_seen_at >= $1`,
        [activeCutoff]
      ),
      query<{
        id: number;
        slug: string;
        course_code: string;
        title_en: string;
        title_tr: string;
        is_published: boolean;
      }>(
        `SELECT id, slug, course_code, title_en, title_tr, is_published
         FROM course_packages
         ORDER BY sort_order ASC, id DESC`
      ),
    ]);
    const activeNow = Number(activeRes.rows[0]?.count || 0);
    const coursePackages = coursesRes.rows;

    const rows = rowsRes.rows;
    const visitorsSet = new Set<string>();
    const sessionsMap = new Map<
      string,
      {
        session_id: string;
        visitor_id: string;
        entry_path: string;
        pages: number;
        duration_seconds: number;
        country_code: string;
        country_name: string;
        region: string;
        city: string;
        device_type: string;
        browser: string;
        referrer: string;
        started_at: string;
        last_seen_at: string;
      }
    >();

    let totalPageDuration = 0;

    for (const row of rows) {
      visitorsSet.add(row.visitor_id);
      totalPageDuration += row.duration_seconds || 0;

      const existing = sessionsMap.get(row.session_id);
      if (!existing) {
        sessionsMap.set(row.session_id, {
          session_id: row.session_id,
          visitor_id: row.visitor_id,
          entry_path: row.path,
          pages: 1,
          duration_seconds: row.duration_seconds || 0,
          country_code: row.country_code,
          country_name: row.country_name,
          region: row.region,
          city: row.city,
          device_type: row.device_type,
          browser: row.browser,
          referrer: row.referrer || "Direct",
          started_at: row.started_at,
          last_seen_at: row.last_seen_at,
        });
      } else {
        existing.pages += 1;
        existing.duration_seconds += row.duration_seconds || 0;
        if (row.started_at < existing.started_at) {
          existing.started_at = row.started_at;
          existing.entry_path = row.path;
          existing.referrer = row.referrer || existing.referrer;
        }
        if (row.last_seen_at > existing.last_seen_at) {
          existing.last_seen_at = row.last_seen_at;
        }
        if (!existing.country_code && row.country_code) {
          existing.country_code = row.country_code;
          existing.country_name = row.country_name;
          existing.region = row.region;
          existing.city = row.city;
        }
      }
    }

    const sessions = Array.from(sessionsMap.values()).sort((a, b) =>
      b.last_seen_at.localeCompare(a.last_seen_at)
    );
    const totalViews = rows.length;
    const uniqueVisitors = visitorsSet.size;
    const totalSessions = sessions.length;
    const totalSessionDuration = sessions.reduce(
      (acc, s) => acc + s.duration_seconds,
      0
    );
    const bouncedSessions = sessions.filter(
      (s) => s.pages <= 1 && s.duration_seconds < 10
    ).length;

    const avgSessionDurationSeconds =
      totalSessions > 0 ? Math.round(totalSessionDuration / totalSessions) : 0;
    const avgPageDurationSeconds =
      totalViews > 0 ? Math.round(totalPageDuration / totalViews) : 0;
    const bounceRate =
      totalSessions > 0 ? Math.round((bouncedSessions / totalSessions) * 100) : 0;

    // Build continuous timeline (hourly for 24h, daily otherwise)
    const bucketMap = new Map<
      string,
      {
        label: string;
        views: number;
        visitors: Set<string>;
        sessions: Set<string>;
        durationSum: number;
      }
    >();

    const now = new Date();
    if (range === "24h") {
      for (let i = 23; i >= 0; i--) {
        const d = new Date(now.getTime() - i * 60 * 60 * 1000);
        const key = toHourKey(d);
        const label = `${String(d.getHours()).padStart(2, "0")}:00`;
        bucketMap.set(key, {
          label,
          views: 0,
          visitors: new Set(),
          sessions: new Set(),
          durationSum: 0,
        });
      }
    } else {
      let days = range === "7d" ? 7 : range === "30d" ? 30 : range === "90d" ? 90 : 30;
      if (range === "all" && rows.length > 0) {
        const oldest = new Date(rows[rows.length - 1].started_at);
        const diffDays = Math.ceil(
          (now.getTime() - oldest.getTime()) / (24 * 60 * 60 * 1000)
        );
        days = Math.max(7, Math.min(180, diffDays + 1));
      }
      for (let i = days - 1; i >= 0; i--) {
        const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
        const key = toDayKey(d);
        const label = `${String(d.getUTCDate()).padStart(2, "0")}/${String(
          d.getUTCMonth() + 1
        ).padStart(2, "0")}`;
        bucketMap.set(key, {
          label,
          views: 0,
          visitors: new Set(),
          sessions: new Set(),
          durationSum: 0,
        });
      }
    }

    for (const row of rows) {
      const d = new Date(row.started_at);
      if (Number.isNaN(d.getTime())) continue;
      const key = range === "24h" ? toHourKey(d) : toDayKey(d);
      const bucket = bucketMap.get(key);
      if (!bucket) continue;
      bucket.views += 1;
      bucket.visitors.add(row.visitor_id);
      bucket.sessions.add(row.session_id);
      bucket.durationSum += row.duration_seconds || 0;
    }

    const timeline = Array.from(bucketMap.entries()).map(([key, b]) => ({
      key,
      label: b.label,
      views: b.views,
      visitors: b.visitors.size,
      sessions: b.sessions.size,
      avgDuration: b.views > 0 ? Math.round(b.durationSum / b.views) : 0,
    }));

    // Countries
    const countryMap = new Map<
      string,
      {
        country_code: string;
        country_name: string;
        views: number;
        visitors: Set<string>;
        sessions: Set<string>;
        durationSum: number;
      }
    >();
    // Turkey provinces (il il)
    const trProvinceMap = new Map<
      string,
      { province: string; views: number; visitors: Set<string>; durationSum: number }
    >();
    // Global regions / cities
    const regionMap = new Map<
      string,
      {
        country_code: string;
        country_name: string;
        region: string;
        city: string;
        views: number;
        visitors: Set<string>;
      }
    >();
    // Top pages
    const pageMap = new Map<
      string,
      { path: string; views: number; visitors: Set<string>; durationSum: number }
    >();
    // Referrers
    const refMap = new Map<string, { source: string; views: number; visitors: Set<string> }>();
    // Devices & Browsers
    const deviceMap = new Map<string, number>();
    const browserMap = new Map<string, number>();

    for (const row of rows) {
      const cc = (row.country_code || "").toUpperCase();
      const cName = row.country_name || (cc === "TR" ? "Türkiye" : cc || "Local / Unknown");
      const cKey = cc || cName;

      const cEntry = countryMap.get(cKey);
      if (!cEntry) {
        countryMap.set(cKey, {
          country_code: cc,
          country_name: cName,
          views: 1,
          visitors: new Set([row.visitor_id]),
          sessions: new Set([row.session_id]),
          durationSum: row.duration_seconds || 0,
        });
      } else {
        cEntry.views += 1;
        cEntry.visitors.add(row.visitor_id);
        cEntry.sessions.add(row.session_id);
        cEntry.durationSum += row.duration_seconds || 0;
      }

      if (cc === "TR") {
        const rawProv = row.region || row.city || "";
        const province = normalizeTurkeyProvince(rawProv) || "Bilinmeyen İl";
        const pEntry = trProvinceMap.get(province);
        if (!pEntry) {
          trProvinceMap.set(province, {
            province,
            views: 1,
            visitors: new Set([row.visitor_id]),
            durationSum: row.duration_seconds || 0,
          });
        } else {
          pEntry.views += 1;
          pEntry.visitors.add(row.visitor_id);
          pEntry.durationSum += row.duration_seconds || 0;
        }
      }

      const regName = row.region || row.city || "Unknown";
      const cityName = row.city || row.region || "";
      const regKey = `${cKey}::${regName}::${cityName}`;
      const rEntry = regionMap.get(regKey);
      if (!rEntry) {
        regionMap.set(regKey, {
          country_code: cc,
          country_name: cName,
          region: regName,
          city: cityName,
          views: 1,
          visitors: new Set([row.visitor_id]),
        });
      } else {
        rEntry.views += 1;
        rEntry.visitors.add(row.visitor_id);
      }

      const pgEntry = pageMap.get(row.path);
      if (!pgEntry) {
        pageMap.set(row.path, {
          path: row.path,
          views: 1,
          visitors: new Set([row.visitor_id]),
          durationSum: row.duration_seconds || 0,
        });
      } else {
        pgEntry.views += 1;
        pgEntry.visitors.add(row.visitor_id);
        pgEntry.durationSum += row.duration_seconds || 0;
      }

      const src = row.referrer || "Direct";
      const rfEntry = refMap.get(src);
      if (!rfEntry) {
        refMap.set(src, {
          source: src,
          views: 1,
          visitors: new Set([row.visitor_id]),
        });
      } else {
        rfEntry.views += 1;
        rfEntry.visitors.add(row.visitor_id);
      }

      const dev = row.device_type || "desktop";
      deviceMap.set(dev, (deviceMap.get(dev) || 0) + 1);

      const br = row.browser || "Other";
      browserMap.set(br, (browserMap.get(br) || 0) + 1);
    }

    const byCountry = Array.from(countryMap.values())
      .map((c) => ({
        country_code: c.country_code,
        country_name: c.country_name,
        views: c.views,
        visitors: c.visitors.size,
        sessions: c.sessions.size,
        avgDuration: c.views > 0 ? Math.round(c.durationSum / c.views) : 0,
      }))
      .sort((a, b) => b.views - a.views);

    const byTurkeyProvince = Array.from(trProvinceMap.values())
      .map((p) => ({
        province: p.province,
        views: p.views,
        visitors: p.visitors.size,
        avgDuration: p.views > 0 ? Math.round(p.durationSum / p.views) : 0,
      }))
      .sort((a, b) => b.views - a.views);

    const byRegion = Array.from(regionMap.values())
      .map((r) => ({
        country_code: r.country_code,
        country_name: r.country_name,
        region: r.region,
        city: r.city,
        views: r.views,
        visitors: r.visitors.size,
      }))
      .sort((a, b) => b.views - a.views)
      .slice(0, 30);

    const topPages = Array.from(pageMap.values())
      .map((p) => ({
        path: p.path,
        views: p.views,
        visitors: p.visitors.size,
        avgDuration: p.views > 0 ? Math.round(p.durationSum / p.views) : 0,
      }))
      .sort((a, b) => b.views - a.views)
      .slice(0, 15);

    const referrers = Array.from(refMap.values())
      .map((r) => ({
        source: r.source,
        views: r.views,
        visitors: r.visitors.size,
      }))
      .sort((a, b) => b.views - a.views)
      .slice(0, 15);

    const devices = Array.from(deviceMap.entries())
      .map(([device_type, views]) => ({ device_type, views }))
      .sort((a, b) => b.views - a.views);

    const browsers = Array.from(browserMap.entries())
      .map(([browser, views]) => ({ browser, views }))
      .sort((a, b) => b.views - a.views);

    const recentSessions = sessions.slice(0, 25);

    // Course Pages & Sub-URL Detailed Statistics
    const courseVisitorsGlobal = new Set<string>();
    const courseSessionsGlobal = new Set<string>();
    let totalCourseViews = 0;
    let totalCourseDurationSeconds = 0;

    const matchCourseSlug = (visitPath: string): (typeof coursePackages)[number] | null => {
      const lower = (visitPath || "").toLowerCase();
      for (const pkg of coursePackages) {
        const prefix = `/${pkg.slug.toLowerCase()}`;
        if (
          lower === prefix ||
          lower.startsWith(`${prefix}/`) ||
          lower.startsWith(`${prefix}#`) ||
          lower.startsWith(`${prefix}?`)
        ) {
          return pkg;
        }
      }
      return null;
    };

    const courseBuckets = new Map<
      string,
      {
        pkg: (typeof coursePackages)[number];
        views: number;
        visitors: Set<string>;
        sessions: Set<string>;
        durationSum: number;
        lastVisitedAt: string;
        subpaths: Map<
          string,
          {
            path: string;
            views: number;
            visitors: Set<string>;
            durationSum: number;
            lastSeenAt: string;
          }
        >;
      }
    >();

    for (const pkg of coursePackages) {
      courseBuckets.set(pkg.slug, {
        pkg,
        views: 0,
        visitors: new Set(),
        sessions: new Set(),
        durationSum: 0,
        lastVisitedAt: "",
        subpaths: new Map(),
      });
    }

    for (const row of rows) {
      const matched = matchCourseSlug(row.path);
      if (!matched) continue;

      totalCourseViews += 1;
      totalCourseDurationSeconds += row.duration_seconds || 0;
      courseVisitorsGlobal.add(row.visitor_id);
      courseSessionsGlobal.add(row.session_id);

      const bucket = courseBuckets.get(matched.slug)!;
      bucket.views += 1;
      bucket.visitors.add(row.visitor_id);
      bucket.sessions.add(row.session_id);
      bucket.durationSum += row.duration_seconds || 0;
      if (!bucket.lastVisitedAt || row.last_seen_at > bucket.lastVisitedAt) {
        bucket.lastVisitedAt = row.last_seen_at;
      }

      const subKey = row.path || `/${matched.slug}/`;
      const existingSub = bucket.subpaths.get(subKey);
      if (!existingSub) {
        bucket.subpaths.set(subKey, {
          path: subKey,
          views: 1,
          visitors: new Set([row.visitor_id]),
          durationSum: row.duration_seconds || 0,
          lastSeenAt: row.last_seen_at,
        });
      } else {
        existingSub.views += 1;
        existingSub.visitors.add(row.visitor_id);
        existingSub.durationSum += row.duration_seconds || 0;
        if (row.last_seen_at > existingSub.lastSeenAt) {
          existingSub.lastSeenAt = row.last_seen_at;
        }
      }
    }

    const coursesBreakdown = Array.from(courseBuckets.values())
      .map((b) => {
        const subpaths = Array.from(b.subpaths.values())
          .map((sp) => ({
            path: sp.path,
            views: sp.views,
            visitors: sp.visitors.size,
            avgDuration: sp.views > 0 ? Math.round(sp.durationSum / sp.views) : 0,
            totalDuration: sp.durationSum,
            lastSeenAt: sp.lastSeenAt,
          }))
          .sort((a, b2) => b2.views - a.views || b2.totalDuration - a.totalDuration);

        return {
          id: b.pkg.id,
          slug: b.pkg.slug,
          course_code: b.pkg.course_code,
          title_en: b.pkg.title_en,
          title_tr: b.pkg.title_tr,
          is_published: b.pkg.is_published,
          views: b.views,
          uniqueVisitors: b.visitors.size,
          sessions: b.sessions.size,
          avgVisitDurationSeconds:
            b.views > 0 ? Math.round(b.durationSum / b.views) : 0,
          avgSessionDurationSeconds:
            b.sessions.size > 0
              ? Math.round(b.durationSum / b.sessions.size)
              : 0,
          totalDurationSeconds: b.durationSum,
          lastVisitedAt: b.lastVisitedAt,
          subpaths: subpaths.slice(0, 60),
        };
      })
      .sort((a, b) => b.views - a.views || a.slug.localeCompare(b.slug));

    const allSubpaths = coursesBreakdown
      .flatMap((c) =>
        c.subpaths.map((sp) => ({
          courseSlug: c.slug,
          courseCode: c.course_code || c.slug.toUpperCase(),
          ...sp,
        }))
      )
      .sort((a, b) => b.views - a.views || b.totalDuration - a.totalDuration)
      .slice(0, 50);

    const courseStats = {
      summary: {
        totalCoursePackages: coursePackages.length,
        totalCourseViews,
        uniqueCourseVisitors: courseVisitorsGlobal.size,
        totalCourseSessions: courseSessionsGlobal.size,
        avgVisitDurationSeconds:
          totalCourseViews > 0
            ? Math.round(totalCourseDurationSeconds / totalCourseViews)
            : 0,
        avgSessionDurationSeconds:
          courseSessionsGlobal.size > 0
            ? Math.round(
                totalCourseDurationSeconds / courseSessionsGlobal.size
              )
            : 0,
      },
      courses: coursesBreakdown,
      allSubpaths,
    };

    return NextResponse.json({
      range,
      summary: {
        totalViews,
        uniqueVisitors,
        totalSessions,
        avgSessionDurationSeconds,
        avgPageDurationSeconds,
        bounceRate,
        activeNow,
      },
      timeline,
      byCountry,
      byTurkeyProvince,
      byRegion,
      topPages,
      referrers,
      devices,
      browsers,
      recentSessions,
      courseStats,
    });
  } catch (error) {
    console.error("GET /api/admin/analytics error:", error);
    return NextResponse.json(
      { error: "Failed to load analytics" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const auth = await requireAdminTab("analytics");
  if (!auth.user) {
    return NextResponse.json(
      { error: auth.status === 403 ? "Forbidden" : "Unauthorized" },
      { status: auth.status }
    );
  }
  try {
    await ensureDbReady();
    const sessionId = request.nextUrl.searchParams.get("sessionId");
    if (!sessionId) {
      return NextResponse.json({ error: "sessionId is required" }, { status: 400 });
    }
    await query("DELETE FROM analytics_visits WHERE session_id = $1", [
      sessionId,
    ]);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/admin/analytics error:", error);
    return NextResponse.json(
      { error: "Failed to delete session analytics" },
      { status: 500 }
    );
  }
}
