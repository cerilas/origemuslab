"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ExternalLink, Pin } from "lucide-react";
import { useLang } from "@/components/LanguageProvider";
import { defaultHighlightCover } from "@/lib/default-covers";
import type { HighlightItem, HighlightsConfig } from "@/lib/types";

export function HighlightDetailView({
  item,
  related,
  config,
  navTitle,
}: {
  item: HighlightItem;
  related: HighlightItem[];
  config?: HighlightsConfig;
  navTitle?: { en: string; tr: string };
}) {
  const { t } = useLang();

  const catDef = (config?.categories || []).find(
    (c) => c.slug === item.category
  );
  const catLabel = catDef
    ? t(catDef.label_en, catDef.label_tr)
    : item.category;

  const secDef = (config?.sections || []).find(
    (s) => s.slug === item.section_slug
  );
  const secLabel = secDef
    ? t(secDef.title_en, secDef.title_tr)
    : "";

  const cover =
    item.cover_image || defaultHighlightCover(item.category, item.title_en);

  return (
    <>
      <section className="page-hero">
        <div className="container" style={{ maxWidth: "880px" }}>
          <div style={{ marginBottom: "16px" }}>
            <Link href="/highlights" className="btn btn-sm btn-ghost">
              <ArrowLeft size={14} aria-hidden="true" />
              <span>
                {t(
                  `All ${navTitle?.en || "Highlights"}`,
                  `Tüm ${navTitle?.tr || "Haberler & Gündem"}`
                )}
              </span>
            </Link>
          </div>

          <div className="meta-row" style={{ marginBottom: "14px" }}>
            <span className="badge badge-accent">{catLabel}</span>
            {secLabel && <span className="badge">{secLabel}</span>}
            {item.is_featured && (
              <span className="badge">
                <Pin size={11} aria-hidden="true" />
                <span>{t("Featured", "Öne Çıkan")}</span>
              </span>
            )}
            {(item.date_display || item.date_iso) && (
              <span className="badge mono">
                {item.date_display || item.date_iso}
              </span>
            )}
            {item.authors && <span className="badge">{item.authors}</span>}
          </div>

          <h1 className="page-title">{t(item.title_en, item.title_tr)}</h1>
        </div>
      </section>

      <section className="page-section">
        <div className="container" style={{ maxWidth: "880px" }}>
          <article className="sci-card cover-card">
            <div
              className="cover-media"
              style={{ maxHeight: "360px", aspectRatio: "21 / 9" }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={cover} alt={t(item.title_en, item.title_tr)} />
              <span className="cover-badge-overlay">
                {catLabel.toUpperCase()}
              </span>
            </div>

            <div className="cover-body" style={{ padding: "26px", gap: "16px" }}>
              <p
                style={{
                  fontSize: "16.5px",
                  lineHeight: 1.72,
                  color: "var(--text-primary)",
                  whiteSpace: "pre-line",
                }}
              >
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

              {item.links?.length > 0 && (
                <div
                  className="meta-row"
                  style={{
                    paddingTop: "12px",
                    borderTop: "1px solid var(--border-subtle)",
                  }}
                >
                  {item.links.map((lnk, li) =>
                    lnk.external ? (
                      <a
                        key={li}
                        href={lnk.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-primary"
                      >
                        <span>{t(lnk.label_en, lnk.label_tr)}</span>
                        <ExternalLink size={14} aria-hidden="true" />
                      </a>
                    ) : (
                      <Link
                        key={li}
                        href={lnk.href}
                        className="btn btn-primary"
                      >
                        <span>{t(lnk.label_en, lnk.label_tr)}</span>
                        <ArrowRight size={14} aria-hidden="true" />
                      </Link>
                    )
                  )}
                </div>
              )}
            </div>
          </article>

          {related.length > 0 && (
            <div style={{ marginTop: "36px" }}>
              <div className="section-header">
                <h2 className="section-title" style={{ fontSize: "20px" }}>
                  {t(
                    "Other Recent Announcements & Calls",
                    "Diğer Güncel Haber, Duyuru & Çağrılar"
                  )}
                </h2>
                <Link
                  href="/highlights"
                  className="mono"
                  style={{ fontSize: "12px" }}
                >
                  {t("View all →", "Tümünü gör →")}
                </Link>
              </div>

              <div className="grid-2">
                {related.map((rel) => {
                  const rCat = (config?.categories || []).find(
                    (c) => c.slug === rel.category
                  );
                  return (
                    <Link
                      key={rel.id}
                      href={`/highlights/${rel.id}`}
                      className="sci-card sci-card-link"
                    >
                      <div className="meta-row">
                        <span className="badge badge-accent">
                          {rCat
                            ? t(rCat.label_en, rCat.label_tr)
                            : rel.category}
                        </span>
                        {(rel.date_iso || rel.date_display) && (
                          <span
                            className="mono muted"
                            style={{ fontSize: "11.5px" }}
                          >
                            {rel.date_iso || rel.date_display}
                          </span>
                        )}
                      </div>
                      <h3 style={{ fontSize: "16px" }}>
                        {t(rel.title_en, rel.title_tr)}
                      </h3>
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
