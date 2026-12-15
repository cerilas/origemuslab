"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { useLang } from "@/components/LanguageProvider";
import { defaultHighlightCover } from "@/lib/default-covers";
import type { HighlightItem, PageMetaBlock } from "@/lib/types";

const SECTION_LABELS: Record<
  string,
  { en: string; tr: string; metaEn: string; metaTr: string }
> = {
  recent: {
    en: "Recent",
    tr: "Son",
    metaEn: "Selected items",
    metaTr: "Seçilmiş kayıtlar",
  },
  announcements: {
    en: "Announcements",
    tr: "Duyurular",
    metaEn: "Updates",
    metaTr: "Güncellemeler",
  },
  calls: {
    en: "Calls",
    tr: "Çağrılar",
    metaEn: "Collaboration / training",
    metaTr: "İşbirliği / eğitim",
  },
  events: {
    en: "Events",
    tr: "Etkinlikler",
    metaEn: "Public activities",
    metaTr: "Kamuya açık faaliyetler",
  },
  media: {
    en: "Media",
    tr: "Medya",
    metaEn: "Interviews / coverage",
    metaTr: "Röportaj / haber",
  },
};

export function HighlightsView({
  meta,
  highlights,
}: {
  meta: PageMetaBlock;
  highlights: HighlightItem[];
}) {
  const { t } = useLang();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [year, setYear] = useState("all");

  const years = useMemo(() => {
    const s = new Set<number>();
    highlights.forEach((h) => s.add(h.year));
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
        ...(h.tags || []),
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [highlights, search, category, year]);

  const sections = useMemo(() => {
    const order = ["recent", "announcements", "calls", "events", "media"];
    const map = new Map<string, HighlightItem[]>();
    for (const h of filtered) {
      const list = map.get(h.section_slug) || [];
      list.push(h);
      map.set(h.section_slug, list);
    }
    const keys = Array.from(map.keys()).sort((a, b) => {
      const ia = order.indexOf(a);
      const ib = order.indexOf(b);
      if (ia === -1 && ib === -1) return a.localeCompare(b);
      if (ia === -1) return 1;
      if (ib === -1) return -1;
      return ia - ib;
    });
    return keys.map((k) => ({
      slug: k,
      items: map.get(k) || [],
      info: SECTION_LABELS[k] || {
        en: k,
        tr: k,
        metaEn: "Records",
        metaTr: "Kayıtlar",
      },
    }));
  }, [filtered]);

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="kicker">CURATED ACTIVITY LOG</div>
          <h1 className="page-title">{t(meta.title_en, meta.title_tr)}</h1>
          <p className="lead-text">{t(meta.intro_en, meta.intro_tr)}</p>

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
                  placeholder={t("Search highlights...", "Gündemde ara...")}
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
                  <option value="announcement">
                    {t("Announcement", "Duyuru")}
                  </option>
                  <option value="event">{t("Event", "Etkinlik")}</option>
                  <option value="media">{t("Media", "Medya")}</option>
                  <option value="output">{t("Output", "Çıktı")}</option>
                  <option value="call">{t("Call", "Çağrı")}</option>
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
                "No highlights match your filters.",
                "Filtrelere uyan kayıt bulunamadı."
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
                  {t(sec.info.en, sec.info.tr)}
                </h2>
                <span className="section-meta">
                  {t(sec.info.metaEn, sec.info.metaTr)}
                </span>
              </div>

              <div className="grid-2">
                {sec.items.map((item) => {
                  const cover =
                    item.cover_image ||
                    defaultHighlightCover(item.category, item.title_en);
                  return (
                    <article key={item.id} className="sci-card cover-card">
                      <div className="cover-media">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={cover}
                          alt={t(item.title_en, item.title_tr)}
                        />
                        <span className="cover-badge-overlay">
                          {item.category.toUpperCase()}
                        </span>
                      </div>

                      <div className="cover-body">
                        <div className="meta-row">
                          {(item.date_iso || item.date_display) && (
                            <span className="badge">
                              {item.date_display || item.date_iso}
                            </span>
                          )}
                          {item.authors && (
                            <span className="badge">{item.authors}</span>
                          )}
                        </div>

                        <h3>{t(item.title_en, item.title_tr)}</h3>
                        <p>{t(item.summary_en, item.summary_tr)}</p>

                        {item.tags?.length > 0 && (
                          <div className="meta-row">
                            {item.tags.map((tag, ti) => (
                              <span key={ti} className="tag">
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}

                        {item.links?.length > 0 && (
                          <div
                            className="meta-row"
                            style={{ marginTop: "auto", paddingTop: "6px" }}
                          >
                            {item.links.map((lnk, li) =>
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
                        )}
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
