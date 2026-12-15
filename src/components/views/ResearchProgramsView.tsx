"use client";

import React from "react";
import Link from "next/link";
import { useLang } from "@/components/LanguageProvider";
import { defaultProgramCover } from "@/lib/default-covers";
import type { PageMetaBlock, ResearchProgram } from "@/lib/types";

export function ResearchProgramsView({
  meta,
  programs,
}: {
  meta: PageMetaBlock;
  programs: ResearchProgram[];
}) {
  const { t } = useLang();

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="kicker">RESEARCH ARCHITECTURE</div>
          <h1 className="page-title">{t(meta.title_en, meta.title_tr)}</h1>
          <p className="lead-text">{t(meta.intro_en, meta.intro_tr)}</p>
          {(meta.subintro_en || meta.subintro_tr) && (
            <p className="body-text mt-2">
              {t(meta.subintro_en || "", meta.subintro_tr || "")} ·{" "}
              <Link href="/projects">
                {t("Projects & Demos", "Projeler & Demolar")}
              </Link>{" "}
              ·{" "}
              <Link href="/model-library">
                {t("Model Library", "Model Kütüphanesi")}
              </Link>
            </p>
          )}
        </div>
      </section>

      <section className="page-section">
        <div className="container">
          <div className="grid-3">
            {programs.map((prog, idx) => {
              const cover = prog.cover_image || defaultProgramCover(prog.slug);
              return (
                <article
                  key={prog.id}
                  id={prog.slug}
                  className="sci-card cover-card"
                >
                  <div className="cover-media">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={cover}
                      alt={t(prog.title_en, prog.title_tr)}
                    />
                    <span className="cover-badge-overlay">
                      PROGRAM // {String(idx + 1).padStart(2, "0")}
                    </span>
                  </div>

                  <div className="cover-body">
                    <h3>{t(prog.title_en, prog.title_tr)}</h3>
                    <p>{t(prog.description_en, prog.description_tr)}</p>

                    {prog.tags?.length > 0 && (
                      <div className="meta-row">
                        {prog.tags.map((tag, i) => (
                          <span key={i} className="tag">
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}

                    {prog.related_links?.length > 0 && (
                      <div
                        className="meta-row"
                        style={{ marginTop: "auto", paddingTop: "6px" }}
                      >
                        <span
                          className="muted mono"
                          style={{ fontSize: "11px" }}
                        >
                          {t("Related:", "İlgili:")}
                        </span>
                        {prog.related_links.map((lnk, i) => (
                          <Link
                            key={i}
                            href={lnk.href}
                            className="badge badge-accent"
                          >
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

          {(meta.closing_text_en || meta.closing_text_tr) && (
            <div className="callout-note mt-4">
              {t(meta.closing_text_en || "", meta.closing_text_tr || "")}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
