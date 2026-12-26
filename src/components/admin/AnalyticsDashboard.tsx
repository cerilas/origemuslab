"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Activity,
  Clock,
  Globe2,
  GraduationCap,
  MapPin,
  Monitor,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Tablet,
  Users,
} from "lucide-react";
import worldMap from "@svg-maps/world";
import { cities as turkeyProvinces } from "turkey-map-react/data";
import { useLang } from "@/components/LanguageProvider";

type RangeKey = "24h" | "7d" | "30d" | "90d" | "all";
type MapMode = "turkey" | "world";
type ChartMetric = "views" | "duration";

interface AnalyticsResponse {
  range: RangeKey;
  summary: {
    totalViews: number;
    uniqueVisitors: number;
    totalSessions: number;
    avgSessionDurationSeconds: number;
    avgPageDurationSeconds: number;
    bounceRate: number;
    activeNow: number;
  };
  timeline: Array<{
    key: string;
    label: string;
    views: number;
    visitors: number;
    sessions: number;
    avgDuration: number;
  }>;
  byCountry: Array<{
    country_code: string;
    country_name: string;
    views: number;
    visitors: number;
    sessions: number;
    avgDuration: number;
  }>;
  byTurkeyProvince: Array<{
    province: string;
    views: number;
    visitors: number;
    avgDuration: number;
  }>;
  byRegion: Array<{
    country_code: string;
    country_name: string;
    region: string;
    city: string;
    views: number;
    visitors: number;
  }>;
  topPages: Array<{
    path: string;
    views: number;
    visitors: number;
    avgDuration: number;
  }>;
  referrers: Array<{
    source: string;
    views: number;
    visitors: number;
  }>;
  devices: Array<{ device_type: string; views: number }>;
  browsers: Array<{ browser: string; views: number }>;
  recentSessions: Array<{
    session_id: string;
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
  }>;
  courseStats?: {
    summary: {
      totalCoursePackages: number;
      totalCourseViews: number;
      uniqueCourseVisitors: number;
      totalCourseSessions: number;
      avgVisitDurationSeconds: number;
      avgSessionDurationSeconds: number;
    };
    courses: Array<{
      id: number;
      slug: string;
      course_code: string;
      title_en: string;
      title_tr: string;
      is_published: boolean;
      views: number;
      uniqueVisitors: number;
      sessions: number;
      avgVisitDurationSeconds: number;
      avgSessionDurationSeconds: number;
      totalDurationSeconds: number;
      lastVisitedAt: string;
      subpaths: Array<{
        path: string;
        views: number;
        visitors: number;
        avgDuration: number;
        totalDuration: number;
        lastSeenAt: string;
      }>;
    }>;
    allSubpaths: Array<{
      courseSlug: string;
      courseCode: string;
      path: string;
      views: number;
      visitors: number;
      avgDuration: number;
      totalDuration: number;
      lastSeenAt: string;
    }>;
  };
}

function formatDuration(seconds: number, lang: "en" | "tr"): string {
  const s = Math.max(0, Math.round(seconds));
  if (s < 60) return `${s}${lang === "tr" ? " sn" : "s"}`;
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  if (mins < 60) {
    return rem > 0
      ? `${mins}${lang === "tr" ? " dk" : "m"} ${rem}${lang === "tr" ? " sn" : "s"}`
      : `${mins}${lang === "tr" ? " dk" : "m"}`;
  }
  const hrs = Math.floor(mins / 60);
  const remMins = mins % 60;
  return `${hrs}${lang === "tr" ? " sa" : "h"} ${remMins}${lang === "tr" ? " dk" : "m"}`;
}

function choroplethColor(value: number, max: number): string {
  if (!value || max <= 0) return "var(--map-empty)";
  const ratio = value / max;
  if (ratio >= 0.7) return "var(--map-level-4)";
  if (ratio >= 0.4) return "var(--map-level-3)";
  if (ratio >= 0.15) return "var(--map-level-2)";
  return "var(--map-level-1)";
}

export function AnalyticsDashboard() {
  const { lang, t } = useLang();
  const [range, setRange] = useState<RangeKey>("30d");
  const [mapMode, setMapMode] = useState<MapMode>("turkey");
  const [chartMetric, setChartMetric] = useState<ChartMetric>("views");
  const [data, setData] = useState<AnalyticsResponse | null>(null);
  const [error, setError] = useState("");
  const [refreshTick, setRefreshTick] = useState(0);
  const [selectedCourseSlug, setSelectedCourseSlug] = useState<string>("all");
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [mapHover, setMapHover] = useState<{
    name: string;
    views: number;
    visitors: number;
    avgDuration: number;
  } | null>(null);

  useEffect(() => {
    let active = true;
    fetch(`/api/admin/analytics?range=${range}`)
      .then(async (res) => {
        if (!res.ok) throw new Error("Failed");
        return (await res.json()) as AnalyticsResponse;
      })
      .then((json) => {
        if (active) {
          setData(json);
          setError("");
        }
      })
      .catch(() => {
        if (active) {
          setError(
            t(
              "Could not load statistics right now.",
              "İstatistikler şu anda yüklenemedi."
            )
          );
        }
      });
    return () => {
      active = false;
    };
  }, [range, refreshTick, t]);

  const provinceLookup = useMemo(() => {
    const map = new Map<
      string,
      { province: string; views: number; visitors: number; avgDuration: number }
    >();
    for (const p of data?.byTurkeyProvince || []) {
      map.set(p.province, p);
    }
    return map;
  }, [data]);

  const countryLookup = useMemo(() => {
    const map = new Map<
      string,
      {
        country_code: string;
        country_name: string;
        views: number;
        visitors: number;
        sessions: number;
        avgDuration: number;
      }
    >();
    for (const c of data?.byCountry || []) {
      if (c.country_code) {
        map.set(c.country_code.toLowerCase(), c);
      }
    }
    return map;
  }, [data]);

  const maxProvinceViews = useMemo(
    () =>
      Math.max(0, ...(data?.byTurkeyProvince || []).map((p) => p.views)),
    [data]
  );

  const maxCountryViews = useMemo(
    () => Math.max(0, ...(data?.byCountry || []).map((c) => c.views)),
    [data]
  );

  const timeline = useMemo(() => data?.timeline || [], [data]);
  const maxTimelineVal = useMemo(() => {
    const vals = timeline.map((pt) =>
      chartMetric === "views" ? pt.views : pt.avgDuration
    );
    return Math.max(1, ...vals);
  }, [timeline, chartMetric]);

  const activePoint =
    hoveredIdx !== null && timeline[hoveredIdx]
      ? timeline[hoveredIdx]
      : timeline[timeline.length - 1] || null;

  const ranges: Array<{ key: RangeKey; en: string; tr: string }> = [
    { key: "24h", en: "24 Hours", tr: "Son 24 Saat" },
    { key: "7d", en: "7 Days", tr: "7 Gün" },
    { key: "30d", en: "30 Days", tr: "30 Gün" },
    { key: "90d", en: "90 Days", tr: "90 Gün" },
    { key: "all", en: "All Time", tr: "Tümü" },
  ];

  const totalDeviceViews = Math.max(
    1,
    (data?.devices || []).reduce((acc, d) => acc + d.views, 0)
  );
  const totalBrowserViews = Math.max(
    1,
    (data?.browsers || []).reduce((acc, b) => acc + b.views, 0)
  );
  const maxRefViews = Math.max(
    1,
    ...(data?.referrers || []).map((r) => r.views)
  );
  const maxPageViews = Math.max(
    1,
    ...(data?.topPages || []).map((p) => p.views)
  );

  const formatTime = (iso: string) => {
    const parsed = new Date(iso);
    if (Number.isNaN(parsed.getTime())) return iso;
    return parsed.toLocaleString(lang === "tr" ? "tr-TR" : "en-US", {
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div style={{ display: "grid", gap: "18px" }}>
      {/* Header & Range Controls */}
      <div className="section-header" style={{ marginBottom: 0 }}>
        <div>
          <h2 className="section-title">
            {t("Visitor Statistics & Locations", "Ziyaretçi İstatistikleri & Konum Dağılımı")}
          </h2>
          <p className="muted" style={{ fontSize: "13px", marginTop: "4px" }}>
            <ShieldCheck
              size={14}
              style={{
                display: "inline",
                verticalAlign: "-2px",
                marginRight: "5px",
                color: "var(--accent)",
              }}
              aria-hidden="true"
            />
            {t(
              "Only visitors who accepted analytics cookies are recorded, anonymously.",
              "Yalnızca çerez onayı veren ziyaretçiler anonim olarak kaydedilir."
            )}
          </p>
        </div>

        <div className="analytics-controls">
          <div className="seg-group" role="group" aria-label={t("Date range", "Zaman aralığı")}>
            {ranges.map((r) => (
              <button
                key={r.key}
                type="button"
                className="seg-btn"
                aria-pressed={range === r.key}
                onClick={() => setRange(r.key)}
              >
                {t(r.en, r.tr)}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => setRefreshTick((v) => v + 1)}
            aria-label={t("Refresh", "Yenile")}
          >
            <RefreshCw size={13} aria-hidden="true" />
            <span>{t("Refresh", "Yenile")}</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="callout-note" style={{ borderColor: "var(--danger)" }}>
          {error}
        </div>
      )}

      {/* KPI Summary Grid */}
      <div className="analytics-kpi-grid">
        <div className="metric-card">
          <div className="analytics-kpi-head">
            <Activity size={14} style={{ color: "var(--accent)" }} aria-hidden="true" />
            <span>{t("Active Now", "Anlık Aktif")}</span>
          </div>
          <div className="metric-val">{data ? data.summary.activeNow : "—"}</div>
          <div className="metric-label">{t("Last 5 minutes", "Son 5 dakika")}</div>
        </div>

        <div className="metric-card">
          <div className="analytics-kpi-head">
            <Users size={14} style={{ color: "var(--accent)" }} aria-hidden="true" />
            <span>{t("Unique Visitors", "Tekil Ziyaretçi")}</span>
          </div>
          <div className="metric-val">{data ? data.summary.uniqueVisitors : "—"}</div>
          <div className="metric-label">
            {data ? `${data.summary.totalSessions} ${t("sessions", "oturum")}` : "—"}
          </div>
        </div>

        <div className="metric-card">
          <div className="analytics-kpi-head">
            <Globe2 size={14} style={{ color: "var(--accent)" }} aria-hidden="true" />
            <span>{t("Page Views", "Sayfa Görüntüleme")}</span>
          </div>
          <div className="metric-val">{data ? data.summary.totalViews : "—"}</div>
          <div className="metric-label">
            {data && data.summary.totalSessions > 0
              ? `${(data.summary.totalViews / data.summary.totalSessions).toFixed(1)} ${t("pages/visit", "sayfa/oturum")}`
              : t("All views", "Toplam görüntüleme")}
          </div>
        </div>

        <div className="metric-card">
          <div className="analytics-kpi-head">
            <Clock size={14} style={{ color: "var(--accent)" }} aria-hidden="true" />
            <span>{t("Avg. Session", "Ort. Oturum Süresi")}</span>
          </div>
          <div className="metric-val">
            {data ? formatDuration(data.summary.avgSessionDurationSeconds, lang) : "—"}
          </div>
          <div className="metric-label">
            {t("Per page:", "Sayfa başı:")}{" "}
            {data ? formatDuration(data.summary.avgPageDurationSeconds, lang) : "—"}
          </div>
        </div>

        <div className="metric-card">
          <div className="analytics-kpi-head">
            <MapPin size={14} style={{ color: "var(--accent)" }} aria-hidden="true" />
            <span>{t("Countries / TR Cities", "Ülke / TR İl")}</span>
          </div>
          <div className="metric-val">
            {data
              ? `${data.byCountry.filter((c) => c.country_code).length} / ${data.byTurkeyProvince.length}`
              : "—"}
          </div>
          <div className="metric-label">
            {t("Bounce rate:", "Hemen çıkma:")} {data ? `${data.summary.bounceRate}%` : "—"}
          </div>
        </div>
      </div>

      {/* Time-Series Chart */}
      <div className="sci-card">
        <div className="section-header" style={{ marginBottom: "10px" }}>
          <div>
            <h3 style={{ margin: 0, fontSize: "15.5px", fontWeight: 700 }}>
              {t("Visits Over Time", "Zamana Göre Ziyaret Grafiği")}
            </h3>
            {activePoint && (
              <div className="muted mono" style={{ fontSize: "12px", marginTop: "3px" }}>
                <strong>{activePoint.label}</strong> · {activePoint.views}{" "}
                {t("views", "görüntüleme")} · {activePoint.visitors}{" "}
                {t("visitors", "kişi")} · {activePoint.sessions}{" "}
                {t("sessions", "oturum")} · {t("avg", "ort.")}{" "}
                {formatDuration(activePoint.avgDuration, lang)}
              </div>
            )}
          </div>
          <div className="seg-group" role="group" aria-label={t("Chart metric", "Grafik metriği")}>
            <button
              type="button"
              className="seg-btn"
              aria-pressed={chartMetric === "views"}
              onClick={() => setChartMetric("views")}
            >
              {t("Views & Visitors", "Görüntüleme & Kişi")}
            </button>
            <button
              type="button"
              className="seg-btn"
              aria-pressed={chartMetric === "duration"}
              onClick={() => setChartMetric("duration")}
            >
              {t("Avg. Duration", "Ort. Süre")}
            </button>
          </div>
        </div>

        <div className="analytics-chart-wrap">
          {timeline.length > 0 ? (
            <svg
              viewBox="0 0 720 200"
              className="analytics-chart-svg"
              role="img"
              aria-label={t("Visits timeline chart", "Zamana göre ziyaret grafiği")}
            >
              {[0.25, 0.5, 0.75, 1].map((frac) => {
                const y = 165 - frac * 140;
                const val = Math.round(maxTimelineVal * frac);
                return (
                  <g key={frac}>
                    <line
                      x1="36"
                      x2="710"
                      y1={y}
                      y2={y}
                      stroke="var(--border-subtle)"
                      strokeDasharray="3 3"
                    />
                    <text
                      x="30"
                      y={y + 4}
                      textAnchor="end"
                      fontSize="10"
                      fill="var(--text-muted)"
                    >
                      {val}
                    </text>
                  </g>
                );
              })}
              <line
                x1="36"
                x2="710"
                y1="165"
                y2="165"
                stroke="var(--border-strong)"
              />

              {timeline.map((pt, idx) => {
                const plotW = 668;
                const step = plotW / Math.max(1, timeline.length);
                const barW = Math.max(4, Math.min(26, step * 0.68));
                const x = 40 + idx * step + (step - barW) / 2;
                const val = chartMetric === "views" ? pt.views : pt.avgDuration;
                const h = val > 0 ? Math.max(3, (val / maxTimelineVal) * 140) : 0;
                const y = 165 - h;
                const visitorH =
                  chartMetric === "views" && pt.visitors > 0
                    ? Math.max(2, (pt.visitors / maxTimelineVal) * 140)
                    : 0;
                const isHovered = hoveredIdx === idx;
                const labelStep = Math.max(1, Math.ceil(timeline.length / 8));

                return (
                  <g
                    key={pt.key}
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    style={{ cursor: "pointer" }}
                  >
                    <rect
                      x={40 + idx * step}
                      y="15"
                      width={step}
                      height="160"
                      fill="transparent"
                    />
                    {h > 0 && (
                      <rect
                        x={x}
                        y={y}
                        width={barW}
                        height={h}
                        rx="3"
                        fill={isHovered ? "var(--accent-strong)" : "var(--accent)"}
                        opacity={isHovered ? 1 : 0.78}
                      />
                    )}
                    {visitorH > 0 && (
                      <rect
                        x={x + barW * 0.2}
                        y={165 - visitorH}
                        width={barW * 0.6}
                        height={visitorH}
                        rx="2"
                        fill="var(--text-primary)"
                        opacity="0.35"
                      />
                    )}
                    {((idx % labelStep === 0 &&
                      timeline.length - 1 - idx >= Math.ceil(labelStep / 2)) ||
                      idx === timeline.length - 1) && (
                      <text
                        x={40 + idx * step + step / 2}
                        y="184"
                        textAnchor="middle"
                        fontSize="10"
                        fill="var(--text-muted)"
                      >
                        {pt.label}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          ) : (
            <div className="callout-note">
              {t("Loading timeline...", "Zaman serisi yükleniyor...")}
            </div>
          )}
        </div>
      </div>

      {/* Interactive Geographic Maps: Turkey (81 Provinces) & World (Countries) */}
      <div className="sci-card">
        <div className="section-header" style={{ marginBottom: "12px" }}>
          <div>
            <h3 style={{ margin: 0, fontSize: "15.5px", fontWeight: 700 }}>
              {mapMode === "turkey"
                ? t("Türkiye Map (By Province)", "Türkiye Haritası (İl İl)")
                : t("World Map (By Country)", "Dünya Haritası (Ülke Ülke)")}
            </h3>
            <p className="muted" style={{ fontSize: "12.5px", marginTop: "2px" }}>
              {mapMode === "turkey"
                ? t(
                    "Hover over any province to inspect visits and duration.",
                    "İllere göre ziyaret ve oturum sürelerini görmek için üzerine gelin."
                  )
                : t(
                    "Hover over a country for details; click Türkiye to drill into provinces.",
                    "Detaylar için ülkelerin üzerine gelin; Türkiye il haritası için Türkiye'ye tıklayın."
                  )}
            </p>
          </div>

          <div className="seg-group" role="group" aria-label={t("Map view", "Harita görünümü")}>
            <button
              type="button"
              className="seg-btn"
              aria-pressed={mapMode === "turkey"}
              onClick={() => {
                setMapMode("turkey");
                setMapHover(null);
              }}
            >
              {t("Türkiye (Provinces)", "Türkiye (İl İl)")}
            </button>
            <button
              type="button"
              className="seg-btn"
              aria-pressed={mapMode === "world"}
              onClick={() => {
                setMapMode("world");
                setMapHover(null);
              }}
            >
              {t("World (Countries)", "Dünya (Ülke Ülke)")}
            </button>
          </div>
        </div>

        <div className="analytics-map-layout">
          <div className="analytics-map-stage">
            {mapHover && (
              <div className="analytics-map-tooltip">
                <strong>{mapHover.name}</strong>
                <span className="mono">
                  {mapHover.views} {t("views", "görüntüleme")} ·{" "}
                  {mapHover.visitors} {t("visitors", "kişi")}
                  {mapHover.views > 0
                    ? ` · ${formatDuration(mapHover.avgDuration, lang)}`
                    : ""}
                </span>
              </div>
            )}

            {mapMode === "turkey" ? (
              <svg
                viewBox="0 80 1050 585"
                className="analytics-map-svg"
                role="img"
                aria-label={t("Turkey visitor distribution map", "Türkiye il bazlı ziyaret haritası")}
              >
                {turkeyProvinces.map((city) => {
                  const stat = provinceLookup.get(city.name);
                  const views = stat?.views || 0;
                  return (
                    <path
                      key={city.id}
                      d={city.path}
                      fill={choroplethColor(views, maxProvinceViews)}
                      stroke="var(--map-stroke)"
                      strokeWidth="1"
                      className="analytics-map-region"
                      onMouseEnter={() =>
                        setMapHover({
                          name: `${city.name} (${String(city.plateNumber).padStart(2, "0")})`,
                          views,
                          visitors: stat?.visitors || 0,
                          avgDuration: stat?.avgDuration || 0,
                        })
                      }
                      onMouseLeave={() => setMapHover(null)}
                    >
                      <title>{`${city.name}: ${views}`}</title>
                    </path>
                  );
                })}
              </svg>
            ) : (
              <svg
                viewBox={worldMap.viewBox}
                className="analytics-map-svg"
                role="img"
                aria-label={t("World visitor distribution map", "Dünya ülke bazlı ziyaret haritası")}
              >
                {worldMap.locations.map((loc) => {
                  const stat = countryLookup.get(loc.id.toLowerCase());
                  const views = stat?.views || 0;
                  return (
                    <path
                      key={loc.id}
                      d={loc.path}
                      fill={choroplethColor(views, maxCountryViews)}
                      stroke="var(--map-stroke)"
                      strokeWidth="0.6"
                      className="analytics-map-region"
                      onClick={() => {
                        if (loc.id.toLowerCase() === "tr") {
                          setMapMode("turkey");
                          setMapHover(null);
                        }
                      }}
                      onMouseEnter={() =>
                        setMapHover({
                          name: stat?.country_name || loc.name,
                          views,
                          visitors: stat?.visitors || 0,
                          avgDuration: stat?.avgDuration || 0,
                        })
                      }
                      onMouseLeave={() => setMapHover(null)}
                    >
                      <title>{`${stat?.country_name || loc.name}: ${views}`}</title>
                    </path>
                  );
                })}
              </svg>
            )}

            <div className="analytics-map-legend mono">
              <span>{t("Low", "Az")}</span>
              <span className="legend-swatch" style={{ background: "var(--map-empty)" }} />
              <span className="legend-swatch" style={{ background: "var(--map-level-1)" }} />
              <span className="legend-swatch" style={{ background: "var(--map-level-2)" }} />
              <span className="legend-swatch" style={{ background: "var(--map-level-3)" }} />
              <span className="legend-swatch" style={{ background: "var(--map-level-4)" }} />
              <span>{t("High", "Yoğun")}</span>
            </div>
          </div>

          <div className="analytics-map-side">
            <h4 className="analytics-subhead">
              {mapMode === "turkey"
                ? t("Top Provinces in Türkiye", "Türkiye İl Sıralaması")
                : t("Top Countries", "Ülke Sıralaması")}
            </h4>

            {mapMode === "turkey" ? (
              (data?.byTurkeyProvince || []).length === 0 ? (
                <div className="callout-note" style={{ margin: 0 }}>
                  {t(
                    "No consented visits from Turkish provinces recorded yet in this range.",
                    "Bu aralıkta Türkiye illerinden çerez onaylı ziyaret kaydı henüz yok."
                  )}
                </div>
              ) : (
                <div className="analytics-rank-list">
                  {(data?.byTurkeyProvince || []).slice(0, 12).map((p) => (
                    <div key={p.province} className="analytics-rank-item">
                      <div className="analytics-rank-row">
                        <strong>{p.province}</strong>
                        <span className="mono muted">
                          {p.views} · {p.visitors} {t("ppl", "kişi")}
                        </span>
                      </div>
                      <div className="analytics-bar-track">
                        <div
                          className="analytics-bar-fill"
                          style={{
                            width: `${Math.max(
                              6,
                              Math.round((p.views / Math.max(1, maxProvinceViews)) * 100)
                            )}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )
            ) : (data?.byCountry || []).length === 0 ? (
              <div className="callout-note" style={{ margin: 0 }}>
                {t(
                  "No consented visits recorded yet in this range.",
                  "Bu aralıkta çerez onaylı ziyaret kaydı henüz yok."
                )}
              </div>
            ) : (
              <div className="analytics-rank-list">
                {(data?.byCountry || []).slice(0, 12).map((c) => (
                  <div key={`${c.country_code}-${c.country_name}`} className="analytics-rank-item">
                    <div className="analytics-rank-row">
                      <strong>
                        {c.country_name}
                        {c.country_code ? ` (${c.country_code})` : ""}
                      </strong>
                      <span className="mono muted">
                        {c.views} · {c.visitors} {t("ppl", "kişi")}
                      </span>
                    </div>
                    <div className="analytics-bar-track">
                      <div
                        className="analytics-bar-fill"
                        style={{
                          width: `${Math.max(
                            6,
                            Math.round((c.views / Math.max(1, maxCountryViews)) * 100)
                          )}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Pages, Sources, and Devices/Browsers */}
      <div className="analytics-breakdown-grid">
        {/* Top Pages */}
        <div className="sci-card">
          <h3 className="analytics-card-title">
            {t("Most Visited Pages", "En Çok Ziyaret Edilen Sayfalar")}
          </h3>
          {(data?.topPages || []).length === 0 ? (
            <p className="muted" style={{ fontSize: "13px" }}>
              {t("No data yet.", "Henüz veri yok.")}
            </p>
          ) : (
            <div className="analytics-rank-list">
              {(data?.topPages || []).map((p) => (
                <div key={p.path} className="analytics-rank-item">
                  <div className="analytics-rank-row">
                    <span className="mono" style={{ fontWeight: 600 }}>
                      {p.path}
                    </span>
                    <span className="mono muted">
                      {p.views} · {formatDuration(p.avgDuration, lang)}
                    </span>
                  </div>
                  <div className="analytics-bar-track">
                    <div
                      className="analytics-bar-fill"
                      style={{
                        width: `${Math.max(4, Math.round((p.views / maxPageViews) * 100))}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Traffic Sources / Referrers */}
        <div className="sci-card">
          <h3 className="analytics-card-title">
            {t("Traffic Sources (Referrers)", "Nereden Geliyorlar (Kaynaklar)")}
          </h3>
          {(data?.referrers || []).length === 0 ? (
            <p className="muted" style={{ fontSize: "13px" }}>
              {t("No data yet.", "Henüz veri yok.")}
            </p>
          ) : (
            <div className="analytics-rank-list">
              {(data?.referrers || []).map((r) => (
                <div key={r.source} className="analytics-rank-item">
                  <div className="analytics-rank-row">
                    <strong>{r.source}</strong>
                    <span className="mono muted">
                      {r.views} · {r.visitors} {t("ppl", "kişi")}
                    </span>
                  </div>
                  <div className="analytics-bar-track">
                    <div
                      className="analytics-bar-fill"
                      style={{
                        width: `${Math.max(4, Math.round((r.views / maxRefViews) * 100))}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Devices & Browsers */}
        <div className="sci-card">
          <h3 className="analytics-card-title">
            {t("Devices & Browsers", "Cihazlar & Tarayıcılar")}
          </h3>
          {(data?.devices || []).length === 0 ? (
            <p className="muted" style={{ fontSize: "13px" }}>
              {t("No data yet.", "Henüz veri yok.")}
            </p>
          ) : (
            <div style={{ display: "grid", gap: "14px" }}>
              <div className="analytics-rank-list">
                {(data?.devices || []).map((d) => {
                  const pct = Math.round((d.views / totalDeviceViews) * 100);
                  return (
                    <div key={d.device_type} className="analytics-rank-item">
                      <div className="analytics-rank-row">
                        <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                          {d.device_type === "mobile" ? (
                            <Smartphone size={13} aria-hidden="true" />
                          ) : d.device_type === "tablet" ? (
                            <Tablet size={13} aria-hidden="true" />
                          ) : (
                            <Monitor size={13} aria-hidden="true" />
                          )}
                          <strong style={{ textTransform: "capitalize" }}>{d.device_type}</strong>
                        </span>
                        <span className="mono muted">
                          {d.views} ({pct}%)
                        </span>
                      </div>
                      <div className="analytics-bar-track">
                        <div
                          className="analytics-bar-fill"
                          style={{ width: `${Math.max(4, pct)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div style={{ borderTop: "1px solid var(--border-subtle)", paddingTop: "10px" }}>
                <div className="analytics-subhead" style={{ marginBottom: "8px" }}>
                  {t("Browsers", "Tarayıcılar")}
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                  {(data?.browsers || []).map((b) => (
                    <span key={b.browser} className="badge">
                      {b.browser}: {Math.round((b.views / totalBrowserViews) * 100)}%
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Dedicated Course Pages & Sub-URL Statistics */}
      <div className="sci-card">
        <div className="section-header" style={{ marginBottom: "10px" }}>
          <div>
            <span className="sci-code">
              <GraduationCap
                size={12}
                style={{ display: "inline", verticalAlign: "-1px", marginRight: "5px" }}
                aria-hidden="true"
              />
              {t("COURSE PORTALS & SUB-URL ANALYTICS", "DERS SAYFALARI & ALT-URL İSTATİSTİKLERİ")}
            </span>
            <h3 style={{ margin: "4px 0 0", fontSize: "16px", fontWeight: 700 }}>
              {t(
                "Course Module Visits, Time Spent & URL Clicks",
                "Ders Modülleri Ziyaret, Ortalama Süre & URL Tıklama Detayları"
              )}
            </h3>
          </div>
          <span className="badge badge-accent mono">
            {data?.courseStats?.summary.totalCoursePackages || 0}{" "}
            {t("courses", "ders paketi")}
          </span>
        </div>

        {/* Course Summary KPI Row */}
        <div className="analytics-kpi-grid" style={{ marginBottom: "14px" }}>
          <div className="metric-card">
            <div className="analytics-kpi-head">
              <Activity size={14} style={{ color: "var(--accent)" }} aria-hidden="true" />
              <span>{t("Course Page Views", "Ders Sayfası Tıklaması")}</span>
            </div>
            <div className="metric-val">
              {data?.courseStats?.summary.totalCourseViews ?? 0}
            </div>
            <div className="metric-label">
              {t("All /course paths & labs", "Tüm /ders ve alt modül yolları")}
            </div>
          </div>

          <div className="metric-card">
            <div className="analytics-kpi-head">
              <Users size={14} style={{ color: "var(--accent)" }} aria-hidden="true" />
              <span>{t("Unique Students", "Tekil Ziyaretçi")}</span>
            </div>
            <div className="metric-val">
              {data?.courseStats?.summary.uniqueCourseVisitors ?? 0}
            </div>
            <div className="metric-label">
              {data?.courseStats?.summary.totalCourseSessions ?? 0}{" "}
              {t("course sessions", "ders oturumu")}
            </div>
          </div>

          <div className="metric-card">
            <div className="analytics-kpi-head">
              <Clock size={14} style={{ color: "var(--accent)" }} aria-hidden="true" />
              <span>{t("Avg. Session Duration", "Ort. Ders Oturumu")}</span>
            </div>
            <div className="metric-val">
              {formatDuration(
                data?.courseStats?.summary.avgSessionDurationSeconds ?? 0,
                lang
              )}
            </div>
            <div className="metric-label">
              {t("Per student visit", "Oturum başı ortalama süre")}
            </div>
          </div>

          <div className="metric-card">
            <div className="analytics-kpi-head">
              <Clock size={14} style={{ color: "var(--accent)" }} aria-hidden="true" />
              <span>{t("Avg. Time Per URL", "Sayfa Başı Ort. Süre")}</span>
            </div>
            <div className="metric-val">
              {formatDuration(
                data?.courseStats?.summary.avgVisitDurationSeconds ?? 0,
                lang
              )}
            </div>
            <div className="metric-label">
              {t("Per section / lab / PDF", "Alt sayfa / lab / bölüm başı")}
            </div>
          </div>
        </div>

        {(data?.courseStats?.courses || []).length === 0 ? (
          <div className="callout-note" style={{ margin: 0 }}>
            {t(
              "No course HTML packages have been uploaded yet. Add a course under 'Courses & HTML Packages' to track visits here.",
              "Henüz eklenmiş bir ders paketi bulunmuyor. 'Dersler & HTML Paketleri' sekmesinden ders eklediğinizde ziyaret ve süre istatistikleri burada listelenir."
            )}
          </div>
        ) : (
          <div style={{ display: "grid", gap: "16px" }}>
            {/* Filter Pills by Course */}
            <div
              className="chip-nav"
              style={{ marginBlock: 0 }}
              role="group"
              aria-label={t("Filter statistics by course", "Derse göre filtrele")}
            >
              <button
                type="button"
                className={`chip ${selectedCourseSlug === "all" ? "is-active" : ""}`}
                aria-pressed={selectedCourseSlug === "all"}
                onClick={() => setSelectedCourseSlug("all")}
              >
                {t("All Courses", "Tüm Dersler")}
              </button>
              {(data?.courseStats?.courses || []).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`chip mono ${
                    selectedCourseSlug === c.slug ? "is-active" : ""
                  }`}
                  aria-pressed={selectedCourseSlug === c.slug}
                  onClick={() => setSelectedCourseSlug(c.slug)}
                >
                  /{c.slug} ({c.views})
                </button>
              ))}
            </div>

            {/* Per-Course Summary Table */}
            <div
              className="admin-table-wrap"
              tabIndex={0}
              role="region"
              aria-label={t("Course Summary Table", "Ders Özet Tablosu")}
            >
              <table className="admin-table admin-table-cards">
                <thead>
                  <tr>
                    <th>{t("Course & URL", "Ders & Alt URL")}</th>
                    <th>{t("Clicks / Views", "Toplam Tıklama")}</th>
                    <th>{t("Unique", "Tekil Kişi")}</th>
                    <th>{t("Sessions", "Oturum")}</th>
                    <th>{t("Avg. Page Time", "Ort. Sayfa Süresi")}</th>
                    <th>{t("Avg. Session Time", "Ort. Oturum Süresi")}</th>
                    <th>{t("Last Visit", "Son Ziyaret")}</th>
                  </tr>
                </thead>
                <tbody>
                  {(data?.courseStats?.courses || [])
                    .filter(
                      (c) =>
                        selectedCourseSlug === "all" ||
                        c.slug === selectedCourseSlug
                    )
                    .map((c) => (
                      <tr key={c.id}>
                        <td
                          className="admin-cell-wrap admin-card-lead"
                          data-label={t("Course & URL", "Ders & Alt URL")}
                        >
                          <div style={{ fontWeight: 700 }}>
                            {c.course_code ? `${c.course_code} · ` : ""}
                            {t(c.title_en, c.title_tr)}
                          </div>
                          <a
                            href={`/${c.slug}/`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mono"
                            style={{ fontSize: "12px" }}
                          >
                            /{c.slug}/
                          </a>
                        </td>
                        <td
                          className="mono"
                          data-label={t("Clicks / Views", "Toplam Tıklama")}
                        >
                          <strong>{c.views}</strong>
                        </td>
                        <td
                          className="mono"
                          data-label={t("Unique", "Tekil Kişi")}
                        >
                          {c.uniqueVisitors}
                        </td>
                        <td
                          className="mono"
                          data-label={t("Sessions", "Oturum")}
                        >
                          {c.sessions}
                        </td>
                        <td
                          className="mono"
                          data-label={t("Avg. Page Time", "Ort. Sayfa Süresi")}
                        >
                          {formatDuration(c.avgVisitDurationSeconds, lang)}
                        </td>
                        <td
                          className="mono"
                          data-label={t("Avg. Session Time", "Ort. Oturum Süresi")}
                        >
                          {formatDuration(c.avgSessionDurationSeconds, lang)}
                        </td>
                        <td
                          className="mono muted"
                          data-label={t("Last Visit", "Son Ziyaret")}
                        >
                          {c.lastVisitedAt ? formatTime(c.lastVisitedAt) : "—"}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>

            {/* Detailed Sub-URL Breakdown */}
            {(() => {
              const activeSubpaths =
                selectedCourseSlug === "all"
                  ? data?.courseStats?.allSubpaths || []
                  : (
                      data?.courseStats?.courses.find(
                        (c) => c.slug === selectedCourseSlug
                      )?.subpaths || []
                    ).map((sp) => ({
                      courseSlug: selectedCourseSlug,
                      courseCode: selectedCourseSlug.toUpperCase(),
                      ...sp,
                    }));

              const maxSubViews = Math.max(
                1,
                ...activeSubpaths.map((sp) => sp.views)
              );

              return (
                <div>
                  <h4 className="analytics-subhead" style={{ marginBottom: "8px" }}>
                    {t(
                      "Detailed Sub-URL Clicks & Average Duration (/course/...)",
                      "Hangi Alt URL Ne Kadar Tıklandı & Ortalama Geçirilen Süre"
                    )}
                  </h4>

                  {activeSubpaths.length === 0 ? (
                    <div className="callout-note" style={{ margin: 0 }}>
                      {t(
                        "No consented visits to this course's URLs have been recorded yet in the selected time range.",
                        "Seçilen zaman aralığında bu dersin alt URL'lerine henüz çerez onaylı ziyaret kaydı oluşmadı."
                      )}
                    </div>
                  ) : (
                    <div
                      className="admin-table-wrap"
                      tabIndex={0}
                      role="region"
                      aria-label={t(
                        "Course Sub-URL Breakdown",
                        "Ders Alt-URL Tıklama Detayları"
                      )}
                    >
                      <table className="admin-table admin-table-cards">
                        <thead>
                          <tr>
                            <th>{t("Visited URL Path", "Tıklanan / URL Adresi")}</th>
                            <th>{t("Clicks", "Tıklanma")}</th>
                            <th>{t("Unique", "Tekil")}</th>
                            <th>{t("Avg. Duration", "Ort. Süre")}</th>
                            <th>{t("Total Time", "Toplam Süre")}</th>
                            <th>{t("Last Seen", "Son Görülme")}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {activeSubpaths.map((sp) => (
                            <tr key={`${sp.courseSlug}-${sp.path}`}>
                              <td
                                className="admin-card-lead"
                                data-label={t("Visited URL Path", "Tıklanan / URL Adresi")}
                              >
                                <a
                                  href={sp.path}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="mono"
                                  style={{
                                    fontWeight: 600,
                                    wordBreak: "break-all",
                                  }}
                                >
                                  {sp.path}
                                </a>
                                <div
                                  className="analytics-bar-track"
                                  style={{ marginTop: "5px" }}
                                >
                                  <div
                                    className="analytics-bar-fill"
                                    style={{
                                      width: `${Math.max(
                                        4,
                                        Math.round((sp.views / maxSubViews) * 100)
                                      )}%`,
                                    }}
                                  />
                                </div>
                              </td>
                              <td
                                className="mono"
                                data-label={t("Clicks", "Tıklanma")}
                              >
                                <strong>{sp.views}</strong>
                              </td>
                              <td
                                className="mono"
                                data-label={t("Unique", "Tekil")}
                              >
                                {sp.visitors}
                              </td>
                              <td
                                className="mono"
                                data-label={t("Avg. Duration", "Ort. Süre")}
                              >
                                {formatDuration(sp.avgDuration, lang)}
                              </td>
                              <td
                                className="mono muted"
                                data-label={t("Total Time", "Toplam Süre")}
                              >
                                {formatDuration(sp.totalDuration, lang)}
                              </td>
                              <td
                                className="mono muted"
                                data-label={t("Last Seen", "Son Görülme")}
                              >
                                {formatTime(sp.lastSeenAt)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        )}
      </div>

      {/* Recent Regions & Sessions */}
      <div className="sci-card">
        <div className="section-header" style={{ marginBottom: "10px" }}>
          <h3 style={{ margin: 0, fontSize: "15.5px", fontWeight: 700 }}>
            {t("Recent Visitor Sessions", "Son Ziyaret Oturumları")}
          </h3>
          <span className="section-meta">
            {(data?.recentSessions || []).length} {t("SESSIONS", "OTURUM")}
          </span>
        </div>

        {(data?.recentSessions || []).length === 0 ? (
          <div className="callout-note" style={{ margin: 0 }}>
            {t(
              "No sessions recorded in this period yet. Once visitors accept cookies, sessions, durations, and locations appear here live.",
              "Bu dönemde henüz oturum kaydı yok. Ziyaretçiler çerezleri kabul ettiğinde oturum süreleri ve şehir/ülke detayları burada canlı listelenir."
            )}
          </div>
        ) : (
          <div
            className="admin-table-wrap"
            tabIndex={0}
            role="region"
            aria-label={t("Recent Visitor Sessions", "Son Ziyaret Oturumları")}
          >
            <table className="admin-table admin-table-cards">
              <thead>
                <tr>
                  <th>{t("Location", "Konum (İl / Ülke)")}</th>
                  <th>{t("Entry Page", "Giriş Sayfası")}</th>
                  <th>{t("Pages", "Sayfa")}</th>
                  <th>{t("Duration", "Oturum Süresi")}</th>
                  <th>{t("Source", "Kaynak")}</th>
                  <th>{t("Device", "Cihaz")}</th>
                  <th>{t("Time", "Zaman")}</th>
                </tr>
              </thead>
              <tbody>
                {(data?.recentSessions || []).map((s) => (
                  <tr key={s.session_id}>
                    <td
                      className="admin-card-lead"
                      data-label={t("Location", "Konum (İl / Ülke)")}
                    >
                      <strong>
                        {s.region && s.region !== "Unknown" ? s.region : s.city || "—"}
                      </strong>
                      {s.country_name ? (
                        <span className="muted"> · {s.country_name}</span>
                      ) : null}
                    </td>
                    <td
                      className="mono"
                      data-label={t("Entry Page", "Giriş Sayfası")}
                      style={{ wordBreak: "break-all" }}
                    >
                      {s.entry_path}
                    </td>
                    <td className="mono" data-label={t("Pages", "Sayfa")}>
                      {s.pages}
                    </td>
                    <td
                      className="mono"
                      data-label={t("Duration", "Oturum Süresi")}
                    >
                      {formatDuration(s.duration_seconds, lang)}
                    </td>
                    <td data-label={t("Source", "Kaynak")}>{s.referrer}</td>
                    <td
                      className="muted"
                      data-label={t("Device", "Cihaz")}
                    >
                      {s.device_type} · {s.browser}
                    </td>
                    <td
                      className="mono muted"
                      data-label={t("Time", "Zaman")}
                    >
                      {formatTime(s.last_seen_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
