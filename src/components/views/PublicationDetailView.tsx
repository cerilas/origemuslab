"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Check,
  Copy,
  ExternalLink,
} from "lucide-react";
import { useLang } from "@/components/LanguageProvider";
import { PersonAvatar } from "@/components/PersonAvatar";
import { defaultPublicationCover } from "@/lib/default-covers";
import {
  extractFromApaCitation,
  isOrganizationPerson,
  personMatchesPublication,
} from "@/lib/author-publications";
import type { PersonItem, PublicationItem } from "@/lib/types";

export function PublicationDetailView({
  publication,
  people,
  related,
}: {
  publication: PublicationItem;
  people: PersonItem[];
  related: PublicationItem[];
}) {
  const { t } = useLang();
  const [copied, setCopied] = useState(false);

  const cover =
    publication.cover_image ||
    defaultPublicationCover(publication.pub_type, publication.citation_en);

  const citationText = t(publication.citation_en, publication.citation_tr);
  const parsed = extractFromApaCitation(citationText, publication.year);

  const matchedAuthors = people.filter(
    (p) => !isOrganizationPerson(p) && personMatchesPublication(p, publication)
  );

  const handleCopyCitation = () => {
    navigator.clipboard?.writeText(citationText).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  return (
    <>
      <section className="page-hero">
        <div className="container" style={{ maxWidth: "960px" }}>
          <div style={{ marginBottom: "16px" }}>
            <Link href="/publications" className="btn btn-sm btn-ghost">
              <ArrowLeft size={14} aria-hidden="true" />
              <span>{t("All Publications", "Tüm Yayınlar Listesi")}</span>
            </Link>
          </div>

          <div className="meta-row" style={{ marginBottom: "14px" }}>
            <span className="badge badge-accent mono">{publication.year}</span>
            <span className="badge">
              {t(publication.category_en, publication.category_tr)}
            </span>
            {publication.badges?.map((b, bi) => (
              <span
                key={bi}
                className={`badge ${b.emphasis ? "badge-accent" : ""}`}
              >
                <strong>{t(b.label_en, b.label_tr)}:</strong>{" "}
                {t(b.value_en, b.value_tr)}
              </span>
            ))}
          </div>

          <h1 className="page-title" style={{ fontSize: "clamp(24px, 3.2vw, 36px)" }}>
            {parsed.title || citationText}
          </h1>

          {parsed.authors && (
            <p className="lead-text mono" style={{ fontSize: "14.5px" }}>
              {parsed.authors}
              {parsed.venue ? ` · ${parsed.venue}` : ""}
            </p>
          )}
        </div>
      </section>

      <section className="page-section">
        <div className="container" style={{ maxWidth: "960px" }}>
          <article className="sci-card pub-detail-layout">
            {/* Vertical (Portrait 3:4) Article Cover */}
            <div className="pub-detail-cover-col">
              <div className="pub-thumb pub-thumb-lg">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={cover}
                  alt={parsed.title || t(publication.category_en, publication.category_tr)}
                />
                <span className="cover-badge-overlay">{publication.year}</span>
              </div>
            </div>

            <div className="pub-detail-body-col">
              {/* Full APA Citation Block */}
              <div className="callout-note" style={{ margin: 0 }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "8px",
                    marginBottom: "8px",
                    flexWrap: "wrap",
                  }}
                >
                  <span className="sci-code">
                    <BookOpen
                      size={12}
                      style={{ display: "inline", marginRight: "6px" }}
                      aria-hidden="true"
                    />
                    {t("APA CITATION", "APA KÜNYESİ")}
                  </span>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={handleCopyCitation}
                  >
                    {copied ? (
                      <>
                        <Check size={12} aria-hidden="true" />
                        <span>{t("Copied", "Kopyalandı")}</span>
                      </>
                    ) : (
                      <>
                        <Copy size={12} aria-hidden="true" />
                        <span>{t("Copy APA", "Künyeyi Kopyala")}</span>
                      </>
                    )}
                  </button>
                </div>
                <p
                  style={{
                    color: "var(--text-primary)",
                    fontSize: "15px",
                    lineHeight: 1.68,
                    margin: 0,
                  }}
                >
                  {citationText}
                </p>
              </div>

              {/* Focus Tags */}
              {publication.focus_tags?.length > 0 && (
                <div>
                  <span
                    className="field-label"
                    style={{ display: "block", marginBottom: "8px" }}
                  >
                    {t("Research Focus & Keywords", "Araştırma Odağı & Anahtar Kelimeler")}
                  </span>
                  <div className="meta-row">
                    {publication.focus_tags.map((tag, ti) => (
                      <span key={ti} className="tag">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Matched Origemus Researchers */}
              {matchedAuthors.length > 0 && (
                <div>
                  <span
                    className="field-label"
                    style={{ display: "block", marginBottom: "8px" }}
                  >
                    {t("Origemus Authors & Supervisors", "Origemus Yazarları & Danışmanlar")}
                  </span>
                  <div className="home-team-grid">
                    {matchedAuthors.map((person) => (
                      <Link
                        key={person.id}
                        href={`/people#person-${person.id}`}
                        className="home-person-chip"
                      >
                        <PersonAvatar
                          src={person.image_url}
                          alt={t(
                            person.display_name_en,
                            person.display_name_tr
                          )}
                          name={person.name}
                          className="home-person-chip-avatar"
                        />
                        <div className="home-person-chip-info">
                          <span className="home-person-chip-name">
                            {t(person.display_name_en, person.display_name_tr)}
                          </span>
                          <span className="home-person-chip-role">
                            {t(person.role_en, person.role_tr)}
                          </span>
                        </div>
                        <ArrowUpRight
                          size={13}
                          className="home-person-chip-arrow"
                          aria-hidden="true"
                        />
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* External DOI / PDF / Publisher Links */}
              {publication.links?.length > 0 && (
                <div
                  className="meta-row"
                  style={{
                    paddingTop: "12px",
                    borderTop: "1px solid var(--border-subtle)",
                  }}
                >
                  {publication.links.map((lnk, li) => (
                    <a
                      key={li}
                      href={lnk.href}
                      target={lnk.external ? "_blank" : undefined}
                      rel={lnk.external ? "noopener noreferrer" : undefined}
                      className={`btn ${li === 0 ? "btn-primary" : ""}`}
                    >
                      <span>{t(lnk.label_en, lnk.label_tr)}</span>
                      {lnk.external && (
                        <ExternalLink size={14} aria-hidden="true" />
                      )}
                    </a>
                  ))}
                </div>
              )}

              {(publication.note_en || publication.note_tr) && (
                <p className="muted" style={{ fontSize: "12.5px", margin: 0 }}>
                  {t(publication.note_en, publication.note_tr)}
                </p>
              )}
            </div>
          </article>

          {related.length > 0 && (
            <div style={{ marginTop: "36px" }}>
              <div className="section-header">
                <h2 className="section-title" style={{ fontSize: "20px" }}>
                  {t("More Recent Publications", "Diğer Seçilmiş Yayınlar")}
                </h2>
                <Link
                  href="/publications"
                  className="mono"
                  style={{ fontSize: "12px" }}
                >
                  {t("Full APA list →", "Tam APA liste →")}
                </Link>
              </div>

              <div className="grid-2">
                {related.map((rel) => {
                  const rParsed = extractFromApaCitation(
                    t(rel.citation_en, rel.citation_tr),
                    rel.year
                  );
                  return (
                    <Link
                      key={rel.id}
                      href={`/publications/${rel.id}`}
                      className="sci-card sci-card-link"
                    >
                      <div className="meta-row">
                        <span className="badge badge-accent mono">
                          {rel.year}
                        </span>
                        <span className="badge">
                          {t(rel.category_en, rel.category_tr)}
                        </span>
                      </div>
                      <h3 style={{ fontSize: "15.5px" }}>
                        {rParsed.title ||
                          t(rel.citation_en, rel.citation_tr).slice(0, 120)}
                      </h3>
                      {rParsed.authors && (
                        <span
                          className="mono muted"
                          style={{ fontSize: "11.5px" }}
                        >
                          {rParsed.authors}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
