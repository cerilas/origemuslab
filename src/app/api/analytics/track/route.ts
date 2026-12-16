import { NextRequest, NextResponse } from "next/server";
import { query } from "@/db/client";
import { ensureDbReady } from "@/db/init";
import { CONSENT_COOKIE } from "@/lib/consent";
import {
  normalizeReferrer,
  parseUserAgent,
  resolveGeoFromHeaders,
} from "@/lib/geoip";

interface TrackPayload {
  event?: "pageview" | "heartbeat" | "leave";
  visitId?: number;
  sessionId?: string;
  visitorId?: string;
  path?: string;
  referrer?: string;
  durationSeconds?: number;
}

export async function POST(request: NextRequest) {
  try {
    // Enforce server-side cookie consent check before any tracking or DB write
    const consentCookie = request.cookies.get(CONSENT_COOKIE)?.value;
    if (consentCookie !== "accepted") {
      return NextResponse.json({ ok: true, tracked: false });
    }

    const rawText = await request.text();
    if (!rawText) {
      return NextResponse.json({ ok: true, tracked: false });
    }

    let body: TrackPayload;
    try {
      body = JSON.parse(rawText) as TrackPayload;
    } catch {
      return NextResponse.json({ ok: true, tracked: false });
    }

    const ua = request.headers.get("user-agent") || "";
    const { device_type, browser, isBot } = parseUserAgent(ua);
    if (isBot) {
      return NextResponse.json({ ok: true, tracked: false });
    }

    const sessionId = String(body.sessionId || "").trim().slice(0, 80);
    const visitorId = String(body.visitorId || "").trim().slice(0, 80);
    if (!sessionId || !visitorId) {
      return NextResponse.json({ ok: true, tracked: false });
    }

    const event = body.event || "pageview";

    if (event === "heartbeat" || event === "leave") {
      const visitId = Number(body.visitId);
      const duration = Math.max(
        0,
        Math.min(3600, Math.round(Number(body.durationSeconds) || 0))
      );
      if (!Number.isInteger(visitId) || visitId <= 0) {
        return NextResponse.json({ ok: true, tracked: false });
      }
      await ensureDbReady();
      await query(
        `UPDATE analytics_visits
         SET duration_seconds = GREATEST(duration_seconds, $1),
             last_seen_at = NOW()
         WHERE id = $2 AND session_id = $3`,
        [duration, visitId, sessionId]
      );
      return NextResponse.json({ ok: true, tracked: true });
    }

    const rawPath = String(body.path || "/").trim();
    const path = (rawPath.startsWith("/") ? rawPath : `/${rawPath}`).slice(0, 300);
    if (path.startsWith("/admin") || path.startsWith("/api")) {
      return NextResponse.json({ ok: true, tracked: false });
    }

    await ensureDbReady();

    // Reuse GeoIP from earlier hit in the same session to avoid repeat lookups
    const existingGeoRes = await query<{
      country_code: string;
      country_name: string;
      region: string;
      city: string;
      latitude: number | null;
      longitude: number | null;
    }>(
      `SELECT country_code, country_name, region, city, latitude, longitude
       FROM analytics_visits
       WHERE session_id = $1 AND country_name <> ''
       ORDER BY id DESC
       LIMIT 1`,
      [sessionId]
    );

    const geo =
      existingGeoRes.rows[0] || (await resolveGeoFromHeaders(request.headers));

    const host =
      request.headers.get("x-forwarded-host") ||
      request.headers.get("host") ||
      "";
    const referrer = normalizeReferrer(String(body.referrer || ""), host);

    const { rows } = await query<{ id: number }>(
      `INSERT INTO analytics_visits
        (session_id, visitor_id, path, referrer, country_code, country_name, region, city, latitude, longitude, device_type, browser)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
       RETURNING id`,
      [
        sessionId,
        visitorId,
        path,
        referrer,
        geo.country_code,
        geo.country_name,
        geo.region,
        geo.city,
        geo.latitude,
        geo.longitude,
        device_type,
        browser,
      ]
    );

    return NextResponse.json({
      ok: true,
      tracked: true,
      visitId: rows[0]?.id,
    });
  } catch (error) {
    console.error("POST /api/analytics/track error:", error);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
