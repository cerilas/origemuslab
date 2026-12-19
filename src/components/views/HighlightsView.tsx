"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ExternalLink, Pin } from "lucide-react";
import { useLang } from "@/components/LanguageProvider";
import { defaultHighlightCover } from "@/lib/default-covers";
import type {
  HighlightCategoryDef,
  HighlightItem,
  HighlightSectionDef,
  HighlightsConfig,
  PageMetaBlock,
} from "@/lib/types";

const DEFAULT_SECTIONS: HighlightSectionDef[] = [
  {
    slug: "news",
    title_en: "News",
    title_tr: "Haberler",
    meta_en: "Latest news & updates",
    meta_tr: "Güncel haberler",
  },
  {
    slug: "recent",
    title_en: "Recent",
    title_tr: "Son Gelişmeler",
    meta_en: "Selected items",
    meta_tr: "Seçilmiş kayıtlar",
  },
  {
    slug: "announcements",
    title_en: "Announcements",
    title_tr: "Duyurular",
    meta_en: "Updates",
    meta_tr: "Güncellemeler",
  },
  {
    slug: "calls",
    title_en: "Calls",
    title_tr: "Çağrılar",
    meta_en: "Collaboration / training",
    meta_tr: "İşbirliği / eğitim",
  },
  {
    slug: "events",
    title_en: "Events",
    title_tr: "Etkinlikler",
    meta_en: "Public activities",
    meta_tr: "Kamuya açık faaliyetler",
  },
  {
    slug: "media",
    title_en: "Media",
    title_tr: "Medya",
    meta_en: "Interviews / coverage",
    meta_tr: "Röportaj / haber",
  },
];

const DEFAULT_CATEGORIES: HighlightCategoryDef[] = [
  { slug: "news", label_en: "News", label_tr: "Haber" },
  { slug: "announcement", label_en: "Announcement", label_tr: "Duyuru" },
  { slug: "output", label_en: "Output", label_tr: "Çıktı" },
  { slug: "event", label_en: "Event", label_tr: "Etkinlik" },
  { slug: "call", label_en: "Call", label_tr: "Çağrı" },
  { slug: "media", label_en: "Media", label_tr: "Medya" },
];

export function HighlightsView({
  meta,
  config,
  highlights,
}: {
  meta: PageMetaBlock;
  config?: HighlightsConfig;
  highlights: HighlightItem[];
}) {
  const { t } = useLang();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [year, setYear] = useState("all");

  const configuredSections =
    config?.sections && config.sections.length > 0
      ? config.sections
      : DEFAULT_SECTIONS;

  const categoryDefs = useMemo(() => {
    const base =
      config?.categories && config.categories.length > 0
        ? [...config.categories]
        : [...DEFAULT_CATEGORIES];
    const seen = new Set(base.map((c) => c.slug));
    for (const h of highlights) {
      if (h.category && !seen.has(h.category)) {
        seen.add(h.category);
        base.push({
          slug: h.category,
          label_en: h.category,
          label_tr: h.category,
        });
      }
    }
    return base;
  }, [config, highlights]);

  const categoryMap = useMemo(
    () => new Map(categoryDefs.map((c) => [c.slug, c])),
    [categoryDefs]
  );

  const years = useMemo(() => {
    const s = new Set<number>();
    highlights.forEach((h) => {
      if (h.year) s.add(h.year);
    });
    return Array.from(s).sort((a, b) => b - a);
  }, [highlights]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return highlights.filter((h) => {
      if (category !== "all" && h.category !== category) return false;
      if (year !== "all" && String(h.year) !== year) return false;
      if (!q) return true;
      const hay = [
        h.title_en,
        h.title_tr,
        h.summary_en,
        h.summary_tr,
        h.authors,
        h.date_display,
        h.date_iso,
        ...(h.tags || []),
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [highlights, search, category, year]);

  const sections = useMemo(() => {
    const order = configuredSections.map((s) => s.slug);
    const secLookup = new Map(configuredSections.map((s) => [s.slug, s]));
    const map = new Map<string, HighlightItem[]>();
    for (const h of filtered) {
      const slug = h.section_slug || "recent";
      const list = map.get(slug) || [];
      list.push(h);
      map.set(slug, list);
    }
    const keys = Array.from(map.keys()).sort((a, b) => {
      const ia = order.indexOf(a);
      const ib = order.indexOf(b);
      if (ia === -1 && ib === -1) return a.localeCompare(b);
      if (ia === -1) return 1;
      if (ib === -1) return -1;
      return ia - ib;
    });
    return keys.map((k) => {
      const def = secLookup.get(k);
      return {
        slug: k,
        items: map.get(k) || [],
        info: def || {
          slug: k,
          title_en: k,
          title_tr: k,
          meta_en: "Records",
          meta_tr: "Kayıtlar",
        },
      };
    });
  }, [filtered, configuredSections]);

  const kickerText = t(
    config?.kicker_en || "NEWS & ACTIVITY LOG",
    config?.kicker_tr || "HABERLER & GÜNDEM AKIŞI"
  );

  return (
    <>
      <section className="page-hero">
        <div className="container">
          {kickerText && <div className="kicker">{kickerText}</div>}
          <h1 className="page-title">{t(meta.title_en, meta.title_tr)}</h1>
          <p className="lead-text">{t(meta.intro_en, meta.intro_tr)}</p>

          {sections.length > 1 && (
            <div className="chip-nav">
              {sections.map((sec) => (
                <a key={sec.slug} href={`#${sec.slug}`} className="chip">
                  <span>{t(sec.info.title_en, sec.info.title_tr)}</span>
                  <span className="mono muted" style={{ fontSize: "11px" }}>
                    {sec.items.length}
                  </span>
                </a>
              ))}
            </div>
          )}

          <search>
            <form
              className="filter-bar"
              onSubmit={(e) => e.preventDefault()}
              aria-label={t("Highlights filters", "Gündem filtreleri")}
            >
              <div className="field-group">
                <label htmlFor="hl-search" className="field-label">
                  {t("Search", "Ara")}
                </label>
                <input
                  id="hl-search"
                  className="input"
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={t(
                    "Search news & highlights...",
                    "Haber ve gündemde ara..."
                  )}
                />
              </div>

              <div className="field-group" style={{ maxWidth: "220px" }}>
                <label htmlFor="hl-cat" className="field-label">
                  {t("Category", "Kategori")}
                </label>
                <select
                  id="hl-cat"
                  className="select"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  <option value="all">{t("All categories", "Tümü")}</option>
                  {categoryDefs.map((cat) => (
                    <option key={cat.slug} value={cat.slug}>
                      {t(cat.label_en, cat.label_tr)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field-group" style={{ maxWidth: "160px" }}>
                <label htmlFor="hl-year" className="field-label">
                  {t("Year", "Yıl")}
                </label>
                <select
                  id="hl-year"
                  className="select"
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                >
                  <option value="all">{t("All years", "Tümü")}</option>
                  {years.map((y) => (
                    <option key={y} value={String(y)}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                className="btn"
                onClick={() => {
                  setSearch("");
                  setCategory("all");
                  setYear("all");
                }}
              >
                {t("Clear", "Temizle")}
              </button>
            </form>
          </search>

          {(meta.subintro_en || meta.subintro_tr) && (
            <div className="callout-note mt-3">
              {t(meta.subintro_en || "", meta.subintro_tr || "")}
            </div>
          )}
        </div>
      </section>

      {sections.length === 0 ? (
        <section className="page-section">
          <div className="container">
            <div className="callout-note">
              {t(
                "No news or highlights match your filters.",
                "Filtrelere uyan haber veya gündem kaydı bulunamadı."
              )}
            </div>
          </div>
        </section>
      ) : (
        sections.map((sec) => (
          <section key={sec.slug} className="page-section" id={sec.slug}>
            <div className="container">
              <div className="section-header">
                <h2 className="section-title">
                  {t(sec.info.title_en, sec.info.title_tr)}
                </h2>
                <span className="section-meta">
                  {t(sec.info.meta_en, sec.info.meta_tr)}
                </span>
              </div>

              <div className="grid-2">
                {sec.items.map((item) => {
                  const cover =
                    item.cover_image ||
                    defaultHighlightCover(item.category, item.title_en);
                  const catDef = categoryMap.get(item.category);
                  const catLabel = catDef
                    ? t(catDef.label_en, catDef.label_tr)
                    : item.category;
                  return (
                    <article
                      key={item.id}
                      id={`hl-${item.id}`}
                      className="sci-card cover-card"
                    >
                      <Link
                        href={`/highlights/${item.id}`}
                        className="cover-media"
                        style={{ display: "block" }}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={cover}
                          alt={t(item.title_en, item.title_tr)}
                        />
                        <span className="cover-badge-overlay">
                          {catLabel.toUpperCase()}
                        </span>
                      </Link>

                      <div className="cover-body">
                        <div className="meta-row">
                          {item.is_featured && (
                            <span className="badge badge-accent">
                              <Pin size={11} aria-hidden="true" />
                              <span>{t("Featured", "Öne Çıkan")}</span>
                            </span>
                          )}
                          {(item.date_iso || item.date_display) && (
                            <span className="badge">
                              {item.date_display || item.date_iso}
                            </span>
                          )}
                          {item.authors && (
                            <span className="badge">{item.authors}</span>
                          )}
                        </div>

                        <h3>
                          <Link
                            href={`/highlights/${item.id}`}
                            style={{ color: "inherit", textDecoration: "none" }}
                          >
                            {t(item.title_en, item.title_tr)}
                          </Link>
                        </h3>
                        <p style={{ whiteSpace: "pre-line" }}>
                          {t(item.summary_en, item.summary_tr)}
                        </p>

                        {item.tags?.length > 0 && (
                          <div className="meta-row">
                            {item.tags.map((tag, ti) => (
                              <span key={ti} className="tag">
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}

                        <div
                          className="meta-row"
                          style={{ marginTop: "auto", paddingTop: "6px" }}
                        >
                          <Link
                            href={`/highlights/${item.id}`}
                            className="btn btn-sm btn-primary"
                          >
                            {t("Open Detail", "Detayı Aç")}
                          </Link>
                          {item.links?.map((lnk, li) =>
                            lnk.external ? (
                              <a
                                key={li}
                                href={lnk.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn btn-sm"
                              >
                                <span>{t(lnk.label_en, lnk.label_tr)}</span>
                                <ExternalLink size={12} />
                              </a>
                            ) : (
                              <Link
                                key={li}
                                href={lnk.href}
                                className="btn btn-sm"
                              >
                                {t(lnk.label_en, lnk.label_tr)}
                              </Link>
                            )
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>
        ))
      )}
    </>
  );
}
