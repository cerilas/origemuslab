"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useLang } from "@/components/LanguageProvider";
import { defaultProjectCover } from "@/lib/default-covers";
import type { PageMetaBlock, ProjectItem } from "@/lib/types";

const STATUS_TR: Record<string, string> = {
  "In progress": "Devam ediyor",
  "Under review": "Değerlendirmede",
  Published: "Yayımlandı",
  Demo: "Demo",
};

export function ProjectsView({
  meta,
  projects,
}: {
  meta: PageMetaBlock;
  projects: ProjectItem[];
}) {
  const { lang, t } = useLang();
  const [statusFilter, setStatusFilter] = useState("all");

  const categories = useMemo(() => {
    const map = new Map<
      string,
      { slug: string; en: string; tr: string; items: ProjectItem[] }
    >();
    for (const p of projects) {
      if (statusFilter !== "all" && p.status !== statusFilter) continue;
      const existing = map.get(p.category_slug);
      if (existing) {
        existing.items.push(p);
      } else {
        map.set(p.category_slug, {
          slug: p.category_slug,
          en: p.category_en,
          tr: p.category_tr,
          items: [p],
        });
      }
    }
    return Array.from(map.values());
  }, [projects, statusFilter]);

  const allCategories = useMemo(() => {
    const map = new Map<string, { slug: string; en: string; tr: string }>();
    for (const p of projects) {
      if (!map.has(p.category_slug)) {
        map.set(p.category_slug, {
          slug: p.category_slug,
          en: p.category_en,
          tr: p.category_tr,
        });
      }
    }
    return Array.from(map.values());
  }, [projects]);

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="kicker">APPLIED WORK & PROTOTYPES</div>
          <h1 className="page-title">{t(meta.title_en, meta.title_tr)}</h1>
          <p className="lead-text">{t(meta.intro_en, meta.intro_tr)}</p>
          {(meta.subintro_en || meta.subintro_tr) && (
            <p className="body-text mt-2">
              {t(meta.subintro_en || "", meta.subintro_tr || "")} ·{" "}
              <Link href="/model-library">
                {t("Model Library", "Model Kütüphanesi")}
              </Link>{" "}
              · <Link href="/publications">{t("Publications", "Yayınlar")}</Link>
            </p>
          )}

          <div className="sci-card mt-3">
            <span className="sci-code">METHODOLOGY // GUIDE</span>
            <h3>{t(meta.box_title_en || "", meta.box_title_tr || "")}</h3>
            <p>{t(meta.box_text_en || "", meta.box_text_tr || "")}</p>
            <p className="mono" style={{ fontSize: "12px", color: "var(--accent)" }}>
              {t(meta.box_meta_en || "", meta.box_meta_tr || "")}
            </p>
          </div>

          <div className="chip-nav" aria-label="Quick jump">
            {allCategories.map((cat) => (
              <a key={cat.slug} href={`#${cat.slug}`} className="chip">
                {t(cat.en, cat.tr)}
              </a>
            ))}
          </div>

          <div className="filter-bar">
            <div className="field-group" style={{ maxWidth: "280px" }}>
              <label htmlFor="proj-status" className="field-label">
                {t("Filter by status", "Duruma göre filtrele")}
              </label>
              <select
                id="proj-status"
                className="select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">
                  {t("All statuses", "Tüm durumlar")}
                </option>
                <option value="In progress">
                  {lang === "tr" ? "Devam ediyor" : "In progress"}
                </option>
                <option value="Under review">
                  {lang === "tr" ? "Değerlendirmede" : "Under review"}
                </option>
                <option value="Published">
                  {lang === "tr" ? "Yayımlandı" : "Published"}
                </option>
                <option value="Demo">Demo</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      {categories.map((cat) => (
        <section key={cat.slug} className="page-section" id={cat.slug}>
          <div className="container">
            <div className="section-header">
              <h2 className="section-title">{t(cat.en, cat.tr)}</h2>
              <span className="section-meta">{cat.items.length} ITEMS</span>
            </div>

            <div className="grid-3">
              {cat.items.map((item) => {
                const cover =
                  item.cover_image || defaultProjectCover(item.category_slug);
                return (
                  <article key={item.id} className="sci-card cover-card">
                    <div className="cover-media">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={cover}
                        alt={t(item.title_en, item.title_tr)}
                      />
                      <span className="cover-badge-overlay">
                        {lang === "tr"
                          ? STATUS_TR[item.status] || item.status
                          : item.status}
                      </span>
                    </div>

                    <div className="cover-body">
                      <h3>{t(item.title_en, item.title_tr)}</h3>
                      <p>{t(item.summary_en, item.summary_tr)}</p>
                      {item.links?.length > 0 && (
                        <div
                          className="meta-row"
                          style={{ marginTop: "auto", paddingTop: "6px" }}
                        >
                          {item.links.map((lnk, i) => (
                            <Link key={i} href={lnk.href} className="badge">
                              {t(lnk.label_en, lnk.label_tr)}
                            </Link>
                          ))}
                        </div>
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
            <div className="sci-card">
              <span className="sci-code">INQUIRY</span>
              <h3>
                {t(meta.closing_title_en || "", meta.closing_title_tr || "")}
              </h3>
              <p>
                {t(meta.closing_text_en || "", meta.closing_text_tr || "")}
              </p>
              <div className="meta-row mt-2">
                <Link href="/contact" className="btn btn-sm btn-primary">
                  {t("Go to Contact", "İletişime Git")}
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
