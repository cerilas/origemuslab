"use client";

import React from "react";
import Link from "next/link";
import { useLang } from "@/components/LanguageProvider";
import { defaultScopeCover } from "@/lib/default-covers";
import type { AboutSettings } from "@/lib/types";

export function AboutView({ about }: { about: AboutSettings }) {
  const { t } = useLang();

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="kicker">INSTITUTIONAL PROFILE</div>
          <h1 className="page-title">
            {t(about.page_title_en, about.page_title_tr)}
          </h1>
          <p className="lead-text">
            {t(about.value_prop_en, about.value_prop_tr)}
          </p>

          <div className="chip-nav">
            {about.quicklinks.map((q, idx) => (
              <Link key={idx} href={q.href} className="chip">
                {t(q.label_en, q.label_tr)}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="page-section">
        <div className="container">
          <p className="body-text">
            {t(about.narrative_p1_en, about.narrative_p1_tr)}
          </p>
          <p className="body-text mt-2">
            {t(about.narrative_p2_en, about.narrative_p2_tr)}
          </p>

          <div className="grid-4 mt-4" aria-label="Origemus in numbers">
            {about.metrics.map((m, idx) => (
              <div key={idx} className="metric-card">
                <div className="metric-val">{m.value}</div>
                <div className="metric-label">
                  {t(m.label_en, m.label_tr)}
                </div>
              </div>
            ))}
          </div>
          <p className="muted mt-2" style={{ fontSize: "13px" }}>
            {t(about.metrics_hint_en, about.metrics_hint_tr)}
          </p>
        </div>
      </section>

      <section className="page-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">
              {t(about.scope_title_en, about.scope_title_tr)}
            </h2>
            <span className="section-meta">
              {about.scope_cards.length} DOMAINS
            </span>
          </div>

          <div className="grid-3">
            {about.scope_cards.map((card, idx) => {
              const cover = card.image_url || defaultScopeCover(card.title_en);
              return (
                <article key={idx} className="sci-card cover-card">
                  <div className="cover-media">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={cover}
                      alt={t(card.title_en, card.title_tr)}
                    />
                    <span className="cover-badge-overlay">
                      DOMAIN // {String(idx + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <div className="cover-body">
                    <h3>{t(card.title_en, card.title_tr)}</h3>
                    <p>{t(card.text_en, card.text_tr)}</p>
                    <div className="meta-row" style={{ marginTop: "auto" }}>
                      {card.tags.map((tag, i) => (
                        <span key={i} className="tag">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <p className="body-text mt-3">
            {t(about.scope_footer_note_en, about.scope_footer_note_tr)} ·{" "}
            <Link href="/research-programs">
              {t("Research Programs", "Araştırma Programları")}
            </Link>{" "}
            · <Link href="/highlights">{t("Highlights", "Gündem")}</Link>
          </p>
        </div>
      </section>

      <section className="page-section">
        <div className="container grid-2">
          <article className="sci-card">
            <span className="sci-code">LEADERSHIP</span>
            <h3>{t(about.founder_title_en, about.founder_title_tr)}</h3>
            <p>{t(about.founder_text_en, about.founder_text_tr)}</p>
            <div className="meta-row mt-2">
              <Link href="/people" className="btn btn-sm">
                {t("People", "Ekip")}
              </Link>
              <Link href="/publications" className="btn btn-sm">
                {t("Publications", "Yayınlar")}
              </Link>
            </div>
          </article>

          <article className="sci-card">
            <span className="sci-code">CONTEXT</span>
            <h3>
              {t(about.institutional_title_en, about.institutional_title_tr)}
            </h3>
            <p>{t(about.institutional_text_en, about.institutional_text_tr)}</p>
            <div className="meta-row mt-2">
              <Link href="/projects" className="btn btn-sm">
                {t("Projects & Demos", "Projeler & Demolar")}
              </Link>
              <Link href="/contact" className="btn btn-sm">
                {t("Contact", "İletişim")}
              </Link>
            </div>
          </article>
        </div>
      </section>
    </>
  );
}
