"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { useLang } from "@/components/LanguageProvider";
import { defaultModelCover } from "@/lib/default-covers";
import type { ModelLibraryItem, PageMetaBlock } from "@/lib/types";

export function ModelLibraryView({
  meta,
  items,
}: {
  meta: PageMetaBlock;
  items: ModelLibraryItem[];
}) {
  const { t } = useLang();

  const sections = useMemo(() => {
    const map = new Map<
      string,
      {
        slug: string;
        en: string;
        tr: string;
        cards: ModelLibraryItem[];
        banners: ModelLibraryItem[];
      }
    >();
    for (const item of items) {
      let sec = map.get(item.section_slug);
      if (!sec) {
        sec = {
          slug: item.section_slug,
          en: item.section_en,
          tr: item.section_tr,
          cards: [],
          banners: [],
        };
        map.set(item.section_slug, sec);
      }
      if (item.item_kind === "banner" || item.item_kind === "wide") {
        sec.banners.push(item);
      } else {
        sec.cards.push(item);
      }
    }
    return Array.from(map.values());
  }, [items]);

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="kicker">REFERENCE FRAMEWORKS</div>
          <h1 className="page-title">{t(meta.title_en, meta.title_tr)}</h1>
          <p className="lead-text">{t(meta.intro_en, meta.intro_tr)}</p>
          {(meta.subintro_en || meta.subintro_tr) && (
            <p className="body-text mt-2">
              {t(meta.subintro_en || "", meta.subintro_tr || "")} ·{" "}
              <Link href="/projects">
                {t("Projects & Demos", "Projeler & Demolar")}
              </Link>{" "}
              · <Link href="/publications">{t("Publications", "Yayınlar")}</Link>
            </p>
          )}

          <div className="chip-nav" aria-label="Model sections">
            {sections.map((sec) => (
              <a key={sec.slug} href={`#${sec.slug}`} className="chip">
                {t(sec.en, sec.tr)}
              </a>
            ))}
          </div>
        </div>
      </section>

      {sections.map((sec) => (
        <section key={sec.slug} className="page-section" id={sec.slug}>
          <div className="container">
            <div className="section-header">
              <h2 className="section-title">{t(sec.en, sec.tr)}</h2>
              <span className="section-meta">
                {sec.cards.length + sec.banners.length} ENTRIES
              </span>
            </div>

            {sec.cards.length > 0 && (
              <div className="grid-3">
                {sec.cards.map((card) => {
                  const cover =
                    card.cover_image || defaultModelCover(card.section_slug);
                  return (
                    <article key={card.id} className="sci-card cover-card">
                      <div className="cover-media">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={cover}
                          alt={t(card.title_en, card.title_tr)}
                        />
                        <span className="cover-badge-overlay">
                          {card.section_slug.toUpperCase()}
                        </span>
                      </div>
                      <div className="cover-body">
                        <h3>{t(card.title_en, card.title_tr)}</h3>
                        <p>{t(card.description_en, card.description_tr)}</p>
                        {(card.outputs_en || card.outputs_tr) && (
                          <p
                            className="mono"
                            style={{
                              fontSize: "12px",
                              color: "var(--accent)",
                              marginTop: "auto",
                            }}
                          >
                            <strong>{t("Outputs:", "Çıktı:")}</strong>{" "}
                            {t(card.outputs_en, card.outputs_tr)}
                          </p>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {sec.banners.map((banner) => {
              const cover =
                banner.cover_image || defaultModelCover(banner.section_slug);
              return (
                <article
                  key={banner.id}
                  className="sci-card pub-visual-card mt-3"
                >
                  <div className="pub-thumb">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={cover}
                      alt={t(banner.title_en, banner.title_tr)}
                    />
                  </div>
                  <div style={{ display: "grid", gap: "8px" }}>
                    <span className="sci-code">SPECIFICATION</span>
                    <h3>{t(banner.title_en, banner.title_tr)}</h3>
                    <p>{t(banner.description_en, banner.description_tr)}</p>
                    {(banner.outputs_en || banner.outputs_tr) && (
                      <p
                        className="mono"
                        style={{ fontSize: "12px", color: "var(--accent)" }}
                      >
                        <strong>{t("Typical outputs:", "Tipik çıktı:")}</strong>{" "}
                        {t(banner.outputs_en, banner.outputs_tr)}
                      </p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      ))}

      {(meta.closing_text_en || meta.closing_text_tr) && (
        <section className="page-section">
          <div className="container">
            <div className="callout-note">
              <strong>
                {t(meta.closing_title_en || "", meta.closing_title_tr || "")}:{" "}
              </strong>
              {t(meta.closing_text_en || "", meta.closing_text_tr || "")}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
