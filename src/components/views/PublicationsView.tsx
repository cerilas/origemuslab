"use client";

import React, { useMemo, useState } from "react";
import { ExternalLink } from "lucide-react";
import { useLang } from "@/components/LanguageProvider";
import { defaultPublicationCover } from "@/lib/default-covers";
import type { PageMetaBlock, PublicationItem } from "@/lib/types";

export function PublicationsView({
  meta,
  publications,
}: {
  meta: PageMetaBlock;
  publications: PublicationItem[];
}) {
  const { t } = useLang();
  const [queryText, setQueryText] = useState("");
  const [yearFilter, setYearFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");

  const years = useMemo(() => {
    const set = new Set<number>();
    publications.forEach((p) => set.add(p.year));
    return Array.from(set).sort((a, b) => b - a);
  }, [publications]);

  const filtered = useMemo(() => {
    const q = queryText.toLowerCase().trim();
    return publications.filter((p) => {
      if (yearFilter !== "all" && String(p.year) !== yearFilter) return false;
      if (typeFilter !== "all" && p.pub_type !== typeFilter) return false;
      if (!q) return true;
      const haystack = [
        p.citation_en,
        p.citation_tr,
        p.category_en,
        p.category_tr,
        ...(p.focus_tags || []),
        ...(p.badges || []).flatMap((b) => [b.value_en, b.value_tr]),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [publications, queryText, yearFilter, typeFilter]);

  const groupedByYear = useMemo(() => {
    const yearMap = new Map<
      number,
      Map<string, { en: string; tr: string; items: PublicationItem[] }>
    >();
    for (const pub of filtered) {
      let catMap = yearMap.get(pub.year);
      if (!catMap) {
        catMap = new Map();
        yearMap.set(pub.year, catMap);
      }
      const catKey = pub.category_en || pub.pub_type;
      let catGroup = catMap.get(catKey);
      if (!catGroup) {
        catGroup = { en: pub.category_en, tr: pub.category_tr, items: [] };
        catMap.set(catKey, catGroup);
      }
      catGroup.items.push(pub);
    }
    return Array.from(yearMap.entries())
      .sort((a, b) => b[0] - a[0])
      .map(([year, catMap]) => ({
        year,
        categories: Array.from(catMap.values()),
      }));
  }, [filtered]);

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="kicker">PEER-REVIEWED & TECHNICAL OUTPUTS</div>
          <h1 className="page-title">{t(meta.title_en, meta.title_tr)}</h1>
          <p className="lead-text">{t(meta.intro_en, meta.intro_tr)}</p>

          <search>
            <form
              className="filter-bar"
              onSubmit={(e) => e.preventDefault()}
              aria-label={t("Publication filters", "Yayın filtreleri")}
            >
              <div className="field-group">
                <label htmlFor="pub-q" className="field-label">
                  {t("Search", "Ara")}
                </label>
                <input
                  id="pub-q"
                  className="input"
                  type="search"
                  value={queryText}
                  onChange={(e) => setQueryText(e.target.value)}
                  placeholder="e.g., Q-learning, airline, DEA, forest fire..."
                />
              </div>

              <div className="field-group" style={{ maxWidth: "180px" }}>
                <label htmlFor="pub-year" className="field-label">
                  {t("Year", "Yıl")}
                </label>
                <select
                  id="pub-year"
                  className="select"
                  value={yearFilter}
                  onChange={(e) => setYearFilter(e.target.value)}
                >
                  <option value="all">{t("All years", "Tüm yıllar")}</option>
                  {years.map((y) => (
                    <option key={y} value={String(y)}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field-group" style={{ maxWidth: "220px" }}>
                <label htmlFor="pub-type" className="field-label">
                  {t("Type", "Tür")}
                </label>
                <select
                  id="pub-type"
                  className="select"
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                >
                  <option value="all">{t("All", "Tümü")}</option>
                  <option value="journal">
                    {t("Journal article", "Dergi makalesi")}
                  </option>
                  <option value="conference">
                    {t("Conference paper", "Konferans bildirisi")}
                  </option>
                  <option value="bookchapter">
                    {t("Book chapter", "Kitap bölümü")}
                  </option>
                  <option value="thesis">{t("Thesis", "Tez")}</option>
                  <option value="editorial">
                    {t("Editorial role", "Editörlük")}
                  </option>
                  <option value="editor">
                    {t("Edited book", "Editörlü kitap")}
                  </option>
                </select>
              </div>

              <button
                type="button"
                className="btn"
                onClick={() => {
                  setQueryText("");
                  setYearFilter("all");
                  setTypeFilter("all");
                }}
              >
                {t("Clear", "Temizle")}
              </button>
            </form>
          </search>

          {(meta.subintro_en || meta.subintro_tr) && (
            <p className="muted mt-2" style={{ fontSize: "13px" }}>
              {t(meta.subintro_en || "", meta.subintro_tr || "")} ·{" "}
              <span className="mono">{filtered.length}</span>{" "}
              {t("results", "kayıt")}
            </p>
          )}
        </div>
      </section>

      <section className="page-section">
        <div className="container">
          {groupedByYear.length === 0 ? (
            <div className="callout-note">
              {t(
                "No items match your filters.",
                "Filtrelere uyan kayıt bulunamadı."
              )}
            </div>
          ) : (
            groupedByYear.map((yearBlock) => (
              <div
                key={yearBlock.year}
                id={`y${yearBlock.year}`}
                style={{ marginBottom: "36px" }}
              >
                <div
                  className="section-header"
                  style={{
                    borderBottom: "1px solid var(--border-subtle)",
                    paddingBottom: "8px",
                  }}
                >
                  <h2 className="section-title mono">{yearBlock.year}</h2>
                  <span className="section-meta">
                    {t("Selected outputs", "Seçilmiş çıktılar")}
                  </span>
                </div>

                {yearBlock.categories.map((cat, idx) => (
                  <div key={idx} className="mt-3">
                    <h3
                      className="mono"
                      style={{
                        fontSize: "12px",
                        letterSpacing: "0.06em",
                        textTransform: "uppercase",
                        color: "var(--accent)",
                        marginBottom: "10px",
                      }}
                    >
                      {t(cat.en, cat.tr)}
                    </h3>

                    <div style={{ display: "grid", gap: "12px" }}>
                      {cat.items.map((pub) => {
                        const cover =
                          pub.cover_image ||
                          defaultPublicationCover(pub.pub_type, pub.citation_en);
                        return (
                          <article
                            key={pub.id}
                            id={pub.anchor_id || undefined}
                            className="sci-card pub-visual-card"
                          >
                            <div className="pub-thumb">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={cover}
                                alt={t(pub.category_en, pub.category_tr)}
                              />
                              <span className="cover-badge-overlay">
                                {pub.year}
                              </span>
                            </div>

                            <div style={{ display: "grid", gap: "10px" }}>
                              <p
                                style={{
                                  color: "var(--text-primary)",
                                  fontSize: "14.5px",
                                  lineHeight: 1.65,
                                }}
                              >
                                {t(pub.citation_en, pub.citation_tr)}
                              </p>

                              <div className="meta-row">
                                {pub.badges?.map((b, bi) => (
                                  <span
                                    key={bi}
                                    className={`badge ${
                                      b.emphasis ? "badge-accent" : ""
                                    }`}
                                  >
                                    <strong>
                                      {t(b.label_en, b.label_tr)}:
                                    </strong>{" "}
                                    {t(b.value_en, b.value_tr)}
                                  </span>
                                ))}
                                {pub.focus_tags?.map((tag, ti) => (
                                  <span key={ti} className="tag">
                                    {tag}
                                  </span>
                                ))}
                              </div>

                              {pub.links?.length > 0 && (
                                <div className="meta-row">
                                  {pub.links.map((lnk, li) => (
                                    <a
                                      key={li}
                                      href={lnk.href}
                                      target={
                                        lnk.external ? "_blank" : undefined
                                      }
                                      rel={
                                        lnk.external
                                          ? "noopener noreferrer"
                                          : undefined
                                      }
                                      className="btn btn-sm"
                                    >
                                      <span>
                                        {t(lnk.label_en, lnk.label_tr)}
                                      </span>
                                      {lnk.external && (
                                        <ExternalLink size={12} />
                                      )}
                                    </a>
                                  ))}
                                </div>
                              )}

                              {(pub.note_en || pub.note_tr) && (
                                <p
                                  className="muted"
                                  style={{ fontSize: "12px" }}
                                >
                                  {t(pub.note_en, pub.note_tr)}
                                </p>
                              )}
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            ))
          )}
        </div>
      </section>
    </>
  );
}
