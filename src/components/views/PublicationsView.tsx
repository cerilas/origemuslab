"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { ArrowRight, ExternalLink, UserCheck, X } from "lucide-react";
import { useLang } from "@/components/LanguageProvider";
import { PersonAvatar } from "@/components/PersonAvatar";
import { defaultPublicationCover } from "@/lib/default-covers";
import {
  asciiFold,
  isOrganizationPerson,
  personMatchesPublication,
} from "@/lib/author-publications";
import type { PageMetaBlock, PersonItem, PublicationItem } from "@/lib/types";

function resolveAuthorParam(
  rawAuthor: string | null,
  researchers: PersonItem[]
): string {
  if (!rawAuthor) return "all";
  const trimmed = rawAuthor.trim();
  if (!trimmed || trimmed === "all") return "all";

  const byId = researchers.find((p) => String(p.id) === trimmed);
  if (byId) return String(byId.id);

  const folded = asciiFold(trimmed);
  const byName = researchers.find(
    (p) =>
      asciiFold(p.name) === folded ||
      asciiFold(p.display_name_en) === folded ||
      asciiFold(p.display_name_tr) === folded ||
      asciiFold(p.name).includes(folded)
  );
  if (byName) return String(byName.id);

  return "all";
}

export function PublicationsView({
  meta,
  publications,
  people = [],
}: {
  meta: PageMetaBlock;
  publications: PublicationItem[];
  people?: PersonItem[];
}) {
  const searchParams = useSearchParams();
  const researchers = useMemo(
    () => people.filter((p) => !isOrganizationPerson(p)),
    [people]
  );
  const resolvedAuthor = resolveAuthorParam(
    searchParams.get("author"),
    researchers
  );

  return (
    <PublicationsViewInner
      key={resolvedAuthor}
      meta={meta}
      publications={publications}
      researchers={researchers}
      initialAuthor={resolvedAuthor}
    />
  );
}

function PublicationsViewInner({
  meta,
  publications,
  researchers,
  initialAuthor,
}: {
  meta: PageMetaBlock;
  publications: PublicationItem[];
  researchers: PersonItem[];
  initialAuthor: string;
}) {
  const { t } = useLang();
  const pathname = usePathname();
  const [queryText, setQueryText] = useState("");
  const [yearFilter, setYearFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [authorFilter, setAuthorFilter] = useState(initialAuthor);

  const syncAuthorInUrl = (nextAuthor: string) => {
    setAuthorFilter(nextAuthor);
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (!nextAuthor || nextAuthor === "all") {
      params.delete("author");
    } else {
      params.set("author", nextAuthor);
    }
    const qs = params.toString();
    window.history.replaceState(null, "", qs ? `${pathname}?${qs}` : pathname);
  };

  const authorPubCounts = useMemo(() => {
    const counts = new Map<number, number>();
    for (const person of researchers) {
      let c = 0;
      for (const pub of publications) {
        if (personMatchesPublication(person, pub)) c += 1;
      }
      counts.set(person.id, c);
    }
    return counts;
  }, [researchers, publications]);

  const matchedAuthorsByPubId = useMemo(() => {
    const map = new Map<number, PersonItem[]>();
    for (const pub of publications) {
      const matched = researchers.filter((person) =>
        personMatchesPublication(person, pub)
      );
      if (matched.length > 0) {
        map.set(pub.id, matched);
      }
    }
    return map;
  }, [publications, researchers]);

  const selectedPerson = useMemo(() => {
    if (authorFilter === "all") return null;
    return researchers.find((p) => String(p.id) === authorFilter) || null;
  }, [authorFilter, researchers]);

  const years = useMemo(() => {
    const set = new Set<number>();
    publications.forEach((p) => set.add(p.year));
    return Array.from(set).sort((a, b) => b - a);
  }, [publications]);

  const filtered = useMemo(() => {
    const q = queryText.toLowerCase().trim();
    return publications.filter((p) => {
      if (selectedPerson && !personMatchesPublication(selectedPerson, p)) {
        return false;
      }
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
  }, [publications, queryText, yearFilter, typeFilter, selectedPerson]);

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
                  placeholder={t(
                    "e.g., Q-learning, airline, DEA, forest fire...",
                    "örn. Q-learning, havayolu, DEA, optimizasyon..."
                  )}
                />
              </div>

              {researchers.length > 0 && (
                <div className="field-group" style={{ maxWidth: "260px" }}>
                  <label htmlFor="pub-author" className="field-label">
                    {t("Researcher / Author", "Araştırmacı / Yazar")}
                  </label>
                  <select
                    id="pub-author"
                    className="select"
                    value={authorFilter}
                    onChange={(e) => syncAuthorInUrl(e.target.value)}
                  >
                    <option value="all">
                      {t("All researchers", "Tüm ekip & yazarlar")}
                    </option>
                    {researchers.map((person) => {
                      const cnt = authorPubCounts.get(person.id) || 0;
                      return (
                        <option key={person.id} value={String(person.id)}>
                          {t(person.display_name_en, person.display_name_tr)} (
                          {cnt})
                        </option>
                      );
                    })}
                  </select>
                </div>
              )}

              <div className="field-group" style={{ maxWidth: "160px" }}>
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

              <div className="field-group" style={{ maxWidth: "200px" }}>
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
                  syncAuthorInUrl("all");
                }}
              >
                {t("Clear", "Temizle")}
              </button>
            </form>
          </search>

          {selectedPerson && (
            <div className="author-filter-banner mt-2">
              <div className="author-filter-banner-info">
                <PersonAvatar
                  src={selectedPerson.image_url}
                  alt={t(
                    selectedPerson.display_name_en,
                    selectedPerson.display_name_tr
                  )}
                  name={selectedPerson.name}
                  className="author-filter-avatar"
                />
                <div style={{ minWidth: 0 }}>
                  <div className="mono" style={{ fontSize: "11px", color: "var(--accent)" }}>
                    <UserCheck
                      size={12}
                      style={{ display: "inline", verticalAlign: "-1px", marginRight: "5px" }}
                      aria-hidden="true"
                    />
                    {t("FILTERED BY RESEARCHER", "ARAŞTIRMACIYA GÖRE FİLTRELENDİ")}
                  </div>
                  <strong>
                    {t(
                      selectedPerson.display_name_en,
                      selectedPerson.display_name_tr
                    )}
                  </strong>{" "}
                  <span className="muted" style={{ fontSize: "13px" }}>
                    · {filtered.length}{" "}
                    {t("matching publications", "eşleşen yayın")}
                  </span>
                </div>
              </div>
              <div className="meta-row">
                <Link
                  href={`/people#person-${selectedPerson.id}`}
                  className="btn btn-sm btn-ghost"
                >
                  {t("View Profile", "Profili Gör")}
                </Link>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => syncAuthorInUrl("all")}
                >
                  <X size={12} aria-hidden="true" />
                  <span>{t("Show All", "Tümünü Göster")}</span>
                </button>
              </div>
            </div>
          )}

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
              {selectedPerson
                ? t(
                    `No published records currently match ${selectedPerson.display_name_en} with the selected filters.`,
                    `Seçili filtrelerle ${selectedPerson.display_name_tr} için eşleşen yayın kaydı bulunamadı.`
                  )
                : t(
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
                        const matchedAuthors =
                          matchedAuthorsByPubId.get(pub.id) || [];
                        return (
                          <article
                            key={pub.id}
                            id={pub.anchor_id || `pub-${pub.id}`}
                            className="sci-card pub-visual-card"
                          >
                            <Link
                              href={`/publications/${pub.id}`}
                              className="pub-thumb"
                              aria-label={t(pub.citation_en, pub.citation_tr).slice(0, 90)}
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={cover}
                                alt={t(pub.category_en, pub.category_tr)}
                              />
                              <span className="cover-badge-overlay">
                                {pub.year}
                              </span>
                            </Link>

                            <div style={{ display: "grid", gap: "10px", minWidth: 0 }}>
                              <p
                                style={{
                                  color: "var(--text-primary)",
                                  fontSize: "14.5px",
                                  lineHeight: 1.65,
                                }}
                              >
                                <Link
                                  href={`/publications/${pub.id}`}
                                  className="pub-citation-link"
                                >
                                  {t(pub.citation_en, pub.citation_tr)}
                                </Link>
                              </p>

                              {matchedAuthors.length > 0 && (
                                <div className="meta-row">
                                  {matchedAuthors.map((person) => {
                                    const isActive =
                                      authorFilter === String(person.id);
                                    return (
                                      <button
                                        key={person.id}
                                        type="button"
                                        className={`pub-author-chip ${
                                          isActive ? "is-active" : ""
                                        }`}
                                        onClick={() =>
                                          syncAuthorInUrl(
                                            isActive ? "all" : String(person.id)
                                          )
                                        }
                                        title={t(
                                          `Filter publications by ${person.display_name_en}`,
                                          `${person.display_name_tr} yayınlarını filtrele`
                                        )}
                                      >
                                        <span>{person.name}</span>
                                      </button>
                                    );
                                  })}
                                </div>
                              )}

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

                              <div className="meta-row">
                                <Link
                                  href={`/publications/${pub.id}`}
                                  className="btn btn-sm btn-primary"
                                >
                                  <span>
                                    {t("Article Detail", "Makale Detayı")}
                                  </span>
                                  <ArrowRight size={12} aria-hidden="true" />
                                </Link>
                                {pub.links?.map((lnk, li) => (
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
