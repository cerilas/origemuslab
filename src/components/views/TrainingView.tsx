"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { useLang } from "@/components/LanguageProvider";
import { defaultTrainingCover } from "@/lib/default-covers";
import type { PageMetaBlock, TrainingItem } from "@/lib/types";

export function TrainingView({
  meta,
  items,
}: {
  meta: PageMetaBlock;
  items: TrainingItem[];
}) {
  const { t } = useLang();

  const sections = useMemo(() => {
    const map = new Map<
      string,
      {
        slug: string;
        en: string;
        tr: string;
        metaEn: string;
        metaTr: string;
        items: TrainingItem[];
      }
    >();
    for (const item of items) {
      let sec = map.get(item.section_slug);
      if (!sec) {
        sec = {
          slug: item.section_slug,
          en: item.section_en,
          tr: item.section_tr,
          metaEn: item.section_meta_en,
          metaTr: item.section_meta_tr,
          items: [],
        };
        map.set(item.section_slug, sec);
      }
      sec.items.push(item);
    }
    return Array.from(map.values());
  }, [items]);

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="kicker">APPLIED TRANSFER & ADVISORY</div>
          <h1 className="page-title">{t(meta.title_en, meta.title_tr)}</h1>
          <p className="lead-text">{t(meta.intro_en, meta.intro_tr)}</p>

          <div className="meta-row mt-3">
            <Link href="/contact" className="btn btn-primary btn-sm">
              {t("Contact", "İletişim")}
            </Link>
            <Link href="/projects" className="btn btn-sm">
              {t("Projects & Demos", "Projeler & Demolar")}
            </Link>
          </div>

          {(meta.subintro_en || meta.subintro_tr) && (
            <p className="muted mt-2" style={{ fontSize: "13px" }}>
              {t(meta.subintro_en || "", meta.subintro_tr || "")}
            </p>
          )}
        </div>
      </section>

      {sections.map((sec) => (
        <section key={sec.slug} className="page-section" id={sec.slug}>
          <div className="container">
            <div className="section-header">
              <h2 className="section-title">{t(sec.en, sec.tr)}</h2>
              <span className="section-meta">{t(sec.metaEn, sec.metaTr)}</span>
            </div>

            <div className="grid-2">
              {sec.items.map((item) => {
                const cover =
                  item.cover_image || defaultTrainingCover(item.section_slug);
                return (
                  <article key={item.id} className="sci-card cover-card">
                    <div className="cover-media">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={cover}
                        alt={t(item.title_en, item.title_tr)}
                      />
                      <span className="cover-badge-overlay">
                        {t(sec.metaEn, sec.metaTr) || sec.slug.toUpperCase()}
                      </span>
                    </div>

                    <div className="cover-body">
                      <h3>{t(item.title_en, item.title_tr)}</h3>

                      {(item.description_en || item.description_tr) && (
                        <p>{t(item.description_en, item.description_tr)}</p>
                      )}

                      {item.badges?.length > 0 && (
                        <div className="meta-row">
                          {item.badges.map((b, bi) => (
                            <span
                              key={bi}
                              className={`badge ${
                                b.emphasis ? "badge-accent" : ""
                              }`}
                            >
                              <strong>{b.label}:</strong> {b.value}
                            </span>
                          ))}
                        </div>
                      )}

                      {item.bullets?.length > 0 && (
                        <ul className="sci-list">
                          {item.bullets.map((b, bi) => (
                            <li key={bi}>{t(b.en, b.tr)}</li>
                          ))}
                        </ul>
                      )}

                      {item.tags?.length > 0 && (
                        <div className="meta-row">
                          {item.tags.map((tag, ti) => (
                            <span key={ti} className="tag">
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}

                      {(item.note_en || item.note_tr) && (
                        <p
                          className="muted"
                          style={{ fontSize: "12.5px", marginTop: "auto" }}
                        >
                          {t(item.note_en, item.note_tr)}
                        </p>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      ))}

      {(meta.closing_text_en || meta.closing_text_tr) && (
        <section className="page-section">
          <div className="container">
            <div className="callout-note">
              <p>{t(meta.closing_text_en || "", meta.closing_text_tr || "")}</p>
              <div className="meta-row mt-2">
                <Link href="/contact" className="btn btn-sm btn-primary">
                  {t("Go to Contact", "İletişime Git")}
                </Link>
                <Link href="/projects" className="btn btn-sm">
                  {t("See related work", "İlgili çalışmalara bak")}
                </Link>
              </div>
              {(meta.box_meta_en || meta.box_meta_tr) && (
                <p className="muted mt-2" style={{ fontSize: "12.5px" }}>
                  {t(meta.box_meta_en || "", meta.box_meta_tr || "")}
                </p>
              )}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
