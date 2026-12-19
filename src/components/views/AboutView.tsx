"use client";

import React from "react";
import Link from "next/link";
import { useLang } from "@/components/LanguageProvider";
import {
  OrigemusAnimatedMark,
  OrigemusLogo,
  OrigemusMarkStage,
} from "@/components/OrigemusLogo";
import { defaultScopeCover } from "@/lib/default-covers";
import type {
  AboutMetricSource,
  AboutSettings,
  LiveSiteCounts,
} from "@/lib/types";

function resolveAboutMetricValue(
  metric: { value: string; auto_source?: AboutMetricSource },
  liveCounts?: LiveSiteCounts
): string {
  if (!liveCounts || !metric.auto_source || metric.auto_source === "manual") {
    return metric.value;
  }
  switch (metric.auto_source) {
    case "publications":
      return String(liveCounts.publications);
    case "programs":
      return String(liveCounts.programs);
    case "projects":
      return String(liveCounts.projects);
    case "models":
      return String(liveCounts.models);
    case "people":
      return String(liveCounts.people);
    case "highlights":
      return String(liveCounts.highlights);
    case "training":
      return String(liveCounts.training);
    case "latest_year":
      return liveCounts.updatedYear;
    default:
      return metric.value;
  }
}

export function AboutView({
  about,
  liveCounts,
}: {
  about: AboutSettings;
  liveCounts?: LiveSiteCounts;
}) {
  const { lang, t } = useLang();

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
                <div className="metric-val">
                  {resolveAboutMetricValue(m, liveCounts)}
                </div>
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

      <section id="story" className="page-section">
        <div className="container">
          <div className="brand-story-grid">
            <div>
              <span
                className="sci-code"
                style={{ fontWeight: 700, display: "block", marginBottom: "16px" }}
              >
                {t("BEHIND THE MARK", "AMBLEMİN HİKÂYESİ")}
              </span>
              <OrigemusAnimatedMark
                replayLabel={t("Play animation", "Animasyonu oynat")}
              />
            </div>

            <div className="brand-story-copy">
              <h2 className="section-title">
                {lang === "tr" ? (
                  <>
                    Kararın <em>geometrisi</em>
                  </>
                ) : (
                  <>
                    The <em>geometry</em> of a decision
                  </>
                )}
              </h2>
              <p>
                {t(
                  "In Gaziantep, the first thing you look for when opening a pistachio is the small split in its shell. The eye enters the Origemus mark through a similar opening.",
                  "Gaziantep’te bir Antep fıstığını açmak için kabuğundaki küçük aralığı bulursunuz. Origemus’un ambleminde de gözün izlediği yol bu açıklıktan başlar."
                )}
              </p>
              <p>
                {t(
                  "The outer ring is the first letter of our name and the boundary of the system we study. We left it open because a production line, a wind farm or a transport network responds to information from outside and to decisions made by others.",
                  "Dış halka, hem Origemus’un ilk harfini hem de incelediğimiz sistemi temsil eder. Halkayı açık bıraktık. Bir üretim hattı, enerji santrali ya da ulaşım ağı, çevresinden gelen bilgiye ve diğer karar vericilerin davranışlarına göre değişir."
                )}
              </p>
              <p>
                {t(
                  "The sour-cherry ellipse inside the ring is closed. Time, budget and capacity limit the choices we can make. The pistachio-green seed represents the decision we make within those limits.",
                  "İçteki vişne rengi elips kapalıdır. Zaman, bütçe ve kapasite hangi seçeneklerin uygulanabilir olduğunu belirler. Fıstık yeşili çekirdek, bu seçenekler arasından verilen karardır."
                )}
              </p>
              <p>
                {t(
                  "We placed the seed slightly off centre. The value of a decision depends on what we want to achieve and how others respond. As those conditions change, the best choice can move.",
                  "Çekirdeği elipsin merkezinden biraz uzağa yerleştirdik. Bir kararın değeri, neyi amaçladığımıza ve başkalarının ne yapacağına bağlıdır. Koşullar değiştiğinde en iyi seçim de değişebilir."
                )}
              </p>
              <div className="brand-motto-line">
                {t(
                  "Open Systems. Finite Resources. Better Decisions.",
                  "Açık Sistemler. Sınırlı Kaynaklar. Daha İyi Kararlar."
                )}
              </div>
            </div>
          </div>

          <div className="brand-geometry-stages">
            <article className="brand-stage-card">
              <div className="brand-stage-visual">
                <OrigemusMarkStage stage="ring" size={82} />
              </div>
              <h3 style={{ fontFamily: "var(--font-display)", fontSize: "19px" }}>
                {t("Open ring", "Açık halka")}
              </h3>
              <p style={{ margin: 0, fontSize: "15px", color: "var(--text-secondary)" }}>
                {t(
                  "Origemus's letter O traces the boundary of the system we study. The lower-left opening leaves room for external information and the influence of other decision-makers.",
                  "Origemus’un O harfi, incelediğimiz sistemin sınırını çizer. Sol alttaki açıklık, çevreden gelen bilginin ve diğer karar vericilerin etkisine yer bırakır."
                )}
              </p>
            </article>

            <article className="brand-stage-card">
              <div className="brand-stage-visual">
                <OrigemusMarkStage stage="ellipse" size={82} />
              </div>
              <h3 style={{ fontFamily: "var(--font-display)", fontSize: "19px" }}>
                {t("Closed ellipse", "Kapalı elips")}
              </h3>
              <p style={{ margin: 0, fontSize: "15px", color: "var(--text-secondary)" }}>
                {t(
                  "Time, capacity, and budget define the boundary of feasible choices. The tilted ellipse symbolizes the relationship among decision variables.",
                  "Zaman, kapasite ve bütçe, uygulanabilir seçeneklerin sınırını belirler. Eğik elips, karar değişkenleri arasındaki ilişkiyi simgeler."
                )}
              </p>
            </article>

            <article className="brand-stage-card">
              <div className="brand-stage-visual">
                <OrigemusMarkStage stage="seed" size={82} />
              </div>
              <h3 style={{ fontFamily: "var(--font-display)", fontSize: "19px" }}>
                {t("The seed", "Çekirdek")}
              </h3>
              <p style={{ margin: 0, fontSize: "15px", color: "var(--text-secondary)" }}>
                {t(
                  "The pistachio-green point marks the chosen decision. Its shift off-centre reminds us that when objectives or other players' strategies change, the best choice can shift too.",
                  "Yeşil nokta, seçilen kararı gösterir. Merkezden kayması, amaç veya diğer oyuncuların stratejileri değiştiğinde en iyi seçimin de değişebileceğini hatırlatır."
                )}
              </p>
            </article>
          </div>

          <div
            className="callout-note mt-3"
            style={{ display: "flex", alignItems: "center", gap: "14px" }}
          >
            <OrigemusLogo size={36} />
            <div>
              <strong>
                {t("A detail from Gaziantep", "Gaziantep’ten bir ayrıntı")}
              </strong>
              <div style={{ fontSize: "14px" }}>
                {t(
                  "The split in a pistachio shell inspired the open outer ring, and the pistachio kernel inspired the green decision point.",
                  "Fıstık kabuğundaki aralık dış halkaya, fıstığın içi ise yeşil karar noktasına ilham verdi."
                )}
              </div>
            </div>
          </div>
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
