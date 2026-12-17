"use client";

import React, { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Compass,
  Cpu,
  Layers,
  Network,
  Sparkles,
  Users,
} from "lucide-react";
import { useLang } from "@/components/LanguageProvider";
import { OrigemusAnimatedMark } from "@/components/OrigemusLogo";
import { PersonAvatar } from "@/components/PersonAvatar";
import Antigravity from "@/components/Antigravity";
import type {
  HighlightItem,
  HighlightsConfig,
  HomeSettings,
  PersonItem,
  ProjectItem,
  PublicationItem,
} from "@/lib/types";

type LabTab = "uav" | "game" | "portfolio" | "ai";

const MARQUEE_TAGS = [
  "Game Theory",
  "Multi-Agent RL",
  "UAV Coalition Formation",
  "MILP & Metaheuristics",
  "GPR Surrogate Models",
  "CVaR Portfolio Optimization",
  "DEA / TFDEA Efficiency",
  "Energy & Sustainability",
  "Digital Market Strategy",
  "Shapley Explanations",
];

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

function subscribeDesktopQuery(callback: () => void) {
  const mq = window.matchMedia("(min-width: 768px)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getDesktopSnapshot() {
  return window.matchMedia("(min-width: 768px)").matches;
}

function getDesktopServerSnapshot() {
  return false;
}

export function HomeView({
  home,
  highlightsConfig,
  highlights,
  publications,
  projects,
  people,
}: {
  home: HomeSettings;
  highlightsConfig?: HighlightsConfig;
  highlights: HighlightItem[];
  publications: PublicationItem[];
  projects: ProjectItem[];
  people: PersonItem[];
}) {
  const { lang, theme, t } = useLang();
  const [labTab, setLabTab] = useState<LabTab>("uav");
  const isDesktop = useSyncExternalStore(
    subscribeDesktopQuery,
    getDesktopSnapshot,
    getDesktopServerSnapshot
  );

  const labSpecs: Record<
    LabTab,
    {
      titleEn: string;
      titleTr: string;
      descEn: string;
      descTr: string;
      image: string;
      href: string;
      badge: string;
      stats: Array<{ k: string; v: string }>;
    }
  > = {
    uav: {
      titleEn: "Multi-UAV Task Allocation & Trajectory Control",
      titleTr: "Çoklu UAV Görev Dağıtımı & Yörünge Kontrolü",
      descEn:
        "Heterogeneous autonomous teams form stable coalitions under battery, delay, and communication constraints without relying on fragile afterthought penalties.",
      descTr:
        "Heterojen otonom ekipler; batarya, gecikme ve haberleşme kısıtları altında sonradan eklenen ceza terimlerine bel bağlamadan kararlı koalisyonlar kurar.",
      image: "/img/visuals/lab-uav.jpg",
      href: "/projects#uav",
      badge: "SYSTEM // 01",
      stats: [
        { k: "CONSTRAINTS", v: "Energy + Comms" },
        { k: "STABILITY", v: "Coalition Core" },
        { k: "SPACE", v: "2D / 3D Sim" },
      ],
    },
    game: {
      titleEn: "Cooperative Shapley & Stackelberg Mechanisms",
      titleTr: "Kooperatif Shapley & Stackelberg Mekanizmaları",
      descEn:
        "Leader–follower pricing, competitive strategy learning under bounded rationality, and Shapley contribution layers on top of predictive ensembles.",
      descTr:
        "Lider–takipçi fiyatlama, sınırlı rasyonellik altında stratejik öğrenme ve tahmin modelleri üzerinde Shapley tabanlı katkı açıklamaları.",
      image: "/img/visuals/pillar-gametheory.jpg",
      href: "/model-library#game",
      badge: "SYSTEM // 02",
      stats: [
        { k: "FRAMEWORK", v: "Nash / Stackelberg" },
        { k: "ALLOCATION", v: "Shapley Value" },
        { k: "STRESS", v: "Parameter Shifts" },
      ],
    },
    portfolio: {
      titleEn: "KTAP & Risk-Aware Portfolio Frontiers",
      titleTr: "KTAP & Risk-Duyarlı Portföy Sınırları",
      descEn:
        "Integrating game theory, AI-enhanced Markowitz baselines, and transition modeling across BEFAS / pension regimes with explicit CVaR tail-risk checks.",
      descTr:
        "Oyun teorisi, YZ destekli Markowitz temelleri ve geçiş modellemesini BEFAS / emeklilik rejimlerinde açık CVaR kuyruk-riski kontrolleriyle birleştirir.",
      image: "/img/visuals/pillar-optimization.jpg",
      href: "/model-library#portfolio",
      badge: "SYSTEM // 03",
      stats: [
        { k: "MODEL", v: "KTAP + Markowitz" },
        { k: "METRIC", v: "CVaR / Sharpe" },
        { k: "VALIDATION", v: "Out-of-Sample" },
      ],
    },
    ai: {
      titleEn: "Surrogate GPR & Explainable ML Pipelines",
      titleTr: "Surrogate GPR & Açıklanabilir ML Süreçleri",
      descEn:
        "Comparing baselines vs tuned learners with clean train/test splits, calibrated uncertainty estimates, and reproducible feature attribution.",
      descTr:
        "Net eğitim/test ayrımları, kalibre edilmiş belirsizlik tahminleri ve tekrarlanabilir öznitelik atfıyla temel ve ayarlı modellerin karşılaştırılması.",
      image: "/img/visuals/pillar-ai.jpg",
      href: "/model-library#rl",
      badge: "SYSTEM // 04",
      stats: [
        { k: "SURROGATE", v: "Gaussian Process" },
        { k: "POLICY", v: "Tabular Q / MARL" },
        { k: "PRIORITY", v: "Interpretability" },
      ],
    },
  };

  const homeLimit = Math.max(1, Math.min(8, highlightsConfig?.home_items_limit || 3));
  const recentHighlights = highlights.slice(0, homeLimit);
  const categoryLabelMap = new Map(
    (highlightsConfig?.categories || []).map((c) => [c.slug, c])
  );
  const recentPubs = publications.slice(0, 3);
  const leadScientist =
    people.find((p) => p.group_slug === "lead") || people[0] || null;
  const leadAcademicLinks = (leadScientist?.links || [])
    .filter((l) => l.external)
    .slice(0, 2);
  const teamMembers = people.filter(
    (p) => !p.name.toLowerCase().includes("partner")
  );
  const activeLab = labSpecs[labTab];

  const defaultPillarImages = [
    "/img/visuals/pillar-gametheory.jpg",
    "/img/visuals/pillar-ai.jpg",
    "/img/visuals/pillar-optimization.jpg",
  ];

  const quickIcons = [
    <Compass key="q1" size={18} />,
    <Cpu key="q2" size={18} />,
    <Layers key="q3" size={18} />,
    <Sparkles key="q4" size={18} />,
  ];

  return (
    <>
      {/* 1) KINETIC VISUAL HERO */}
      <section className="hero hero-modern">
        <div className="hero-antigravity-bg" aria-hidden="true">
          {isDesktop && (
            <Antigravity
              colors={
                theme === "light"
                  ? ["#84143F", "#310F2B", "#941344", "#B8305E"]
                  : ["#D1EE58", "#AB2452", "#E0F683", "#FFF1D9"]
              }
              count={1400}
              magnetRadius={9}
              ringRadius={7}
              particleSize={0.85}
              waveAmplitude={0.85}
              waveCount={3}
              ambient={0.22}
              opacity={theme === "light" ? 0.52 : 0.78}
              lightMode={theme === "light"}
              autoAnimate={true}
              interactive={true}
              clickBurst={true}
            />
          )}
        </div>
        <div className="container hero-inner hero-foreground">
          <motion.div
            className="hero-copy"
            initial="hidden"
            animate="visible"
            variants={{
              hidden: {},
              visible: { transition: { staggerChildren: 0.08 } },
            }}
          >
            <motion.div variants={fadeUp} className="kicker">
              <span className="pulse-dot" aria-hidden="true" />
              <span>{t(home.hero_kicker_en, home.hero_kicker_tr)}</span>
            </motion.div>

            <motion.h1 variants={fadeUp} className="hero-title">
              {t(home.hero_title_en, home.hero_title_tr)}
            </motion.h1>

            <motion.p variants={fadeUp} className="hero-subtitle">
              {t(home.hero_subtitle_en, home.hero_subtitle_tr)}
            </motion.p>

            <motion.div variants={fadeUp} className="hero-actions">
              {home.hero_ctas.map((cta, idx) => (
                <Link
                  key={idx}
                  href={cta.href}
                  className={`btn ${
                    cta.variant === "primary" ? "btn-primary" : "btn-ghost"
                  }`}
                >
                  <span>{t(cta.label_en, cta.label_tr)}</span>
                  <ArrowUpRight size={15} />
                </Link>
              ))}
            </motion.div>

            <motion.div variants={fadeUp} className="hero-stats-row">
              <div className="hero-stat-pill">
                <span className="mono">{publications.length}+</span>
                <span>{t("Publications", "Yayın")}</span>
              </div>
              <div className="hero-stat-pill">
                <span className="mono">{projects.length}</span>
                <span>{t("Active Studies", "Aktif Çalışma")}</span>
              </div>
              <div className="hero-stat-pill">
                <span className="mono">{people.length}</span>
                <span>{t("Researchers & Partners", "Araştırmacı & Ortak")}</span>
              </div>
            </motion.div>

            <motion.p variants={fadeUp} className="hero-proof" style={{ marginBlockEnd: 0 }}>
              {t(home.hero_proof_en, home.hero_proof_tr)} ·{" "}
              <Link href="/highlights">{t("Highlights", "Gündem")}</Link> ·{" "}
              <Link href="/publications">{t("Publications", "Yayınlar")}</Link>
            </motion.p>
          </motion.div>
        </div>
      </section>

      {/* 2) RESEARCH DOMAINS MARQUEE */}
      <div className="marquee-strip" aria-label="Active research domains">
        <div className="marquee-track">
          {[...MARQUEE_TAGS, ...MARQUEE_TAGS].map((tag, idx) => (
            <span key={idx} className="marquee-item">
              <span className="marquee-dot" aria-hidden="true" />
              <span>{tag}</span>
            </span>
          ))}
        </div>
      </div>

      {/* 2.5) MEET THE LEAD SCIENTIST / FOUNDER BADGE */}
      {leadScientist && (
        <section className="founder-strip-section" aria-label="Founder & Lead Scientist">
          <div className="container">
            <motion.div
              className="founder-badge-card"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.25 }}
              variants={fadeUp}
            >
              <Link
                href="/people"
                className="founder-badge-avatar-wrap"
                aria-label={t(leadScientist.display_name_en, leadScientist.display_name_tr)}
              >
                <PersonAvatar
                  src={leadScientist.image_url}
                  alt={t(leadScientist.display_name_en, leadScientist.display_name_tr)}
                  name={leadScientist.name}
                  className="founder-badge-avatar"
                />
                <span className="founder-badge-dot" aria-hidden="true" />
              </Link>

              <div className="founder-badge-info">
                <div className="founder-badge-eyebrow">
                  <span className="founder-pill mono">
                    {t("MEET THE LEAD SCIENTIST", "BAŞ ARAŞTIRMACIYI TANI")}
                  </span>
                  <span className="founder-role-tag mono">
                    {t("Founder", "Kurucu")} · {t(leadScientist.role_en, leadScientist.role_tr)}
                  </span>
                </div>
                <div className="founder-badge-name">
                  <Link href="/people">
                    {t(leadScientist.display_name_en, leadScientist.display_name_tr)}
                  </Link>
                </div>
                <p className="founder-badge-affil">
                  {t(leadScientist.affiliation_en, leadScientist.affiliation_tr)}
                </p>
              </div>

              <div className="founder-badge-actions">
                {leadAcademicLinks.map((lnk, idx) => (
                  <a
                    key={idx}
                    href={lnk.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-sm btn-ghost"
                  >
                    <span>{t(lnk.label_en, lnk.label_tr)}</span>
                    <ArrowUpRight size={12} />
                  </a>
                ))}
                <Link href="/people" className="btn btn-sm btn-primary">
                  <span>{t("Lead Profile", "Profili İncele")}</span>
                  <ArrowRight size={13} />
                </Link>
              </div>
            </motion.div>
          </div>
        </section>
      )}

      {/* 3) METHODOLOGICAL INTRO */}
      <section className="page-section">
        <div className="container">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
            variants={fadeUp}
            className="intro-visual-banner"
          >
            <div>
              <span className="sci-code">METHODOLOGY // OVERVIEW</span>
              <h2 className="section-title mt-1">
                {t(home.intro_title_en, home.intro_title_tr)}
              </h2>
              <p className="lead-text mt-2">
                {t(home.intro_text_en, home.intro_text_tr)}
              </p>
            </div>
            <div className="intro-banner-actions">
              <Link href="/about" className="btn">
                <span>{t("About Origemus", "Origemus Hakkında")}</span>
                <ArrowRight size={15} />
              </Link>
              <Link href="/model-library" className="btn btn-ghost">
                <span>{t("Model Library", "Model Kütüphanesi")}</span>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 4) VISUAL THREE RESEARCH PILLARS */}
      <section className="page-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">
              {t(home.pillars_title_en, home.pillars_title_tr)}
            </h2>
            <span className="section-meta">CORE ARCHITECTURE</span>
          </div>

          <div className="grid-3">
            {home.pillars.map((pillar, idx) => (
              <motion.article
                key={idx}
                className="sci-card pillar-visual-card"
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                custom={idx}
                variants={fadeUp}
                whileHover={{ y: -4 }}
                transition={{ duration: 0.2 }}
              >
                <div className="pillar-media">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={
                      pillar.image_url ||
                      defaultPillarImages[idx % defaultPillarImages.length]
                    }
                    alt={t(pillar.title_en, pillar.title_tr)}
                  />
                  <span className="pillar-code-badge mono">{pillar.code}</span>
                </div>
                <div className="pillar-body">
                  <h3>{t(pillar.title_en, pillar.title_tr)}</h3>
                  <p>{t(pillar.text_en, pillar.text_tr)}</p>
                  <Link
                    href="/research-programs"
                    className="pillar-link mono"
                  >
                    <span>
                      {t("Explore program", "Programı incele")}
                    </span>
                    <ArrowRight size={13} />
                  </Link>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* 5) INTERACTIVE DECISION LAB SHOWCASE */}
      <section className="page-section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="sci-code">INTERACTIVE SHOWCASE</span>
              <h2 className="section-title mt-1">
                {t(
                  "Decision Frameworks in Action",
                  "Uygulamalı Karar Çerçeveleri"
                )}
              </h2>
            </div>
            <Link href="/projects" className="btn btn-sm">
              <span>
                {t(
                  `All ${projects.length} Projects`,
                  `Tüm ${projects.length} Proje`
                )}
              </span>
              <ArrowUpRight size={13} />
            </Link>
          </div>

          <div className="lab-tabs" role="tablist">
            {(
              [
                { id: "uav", en: "UAV Coordination", tr: "UAV Koordinasyonu" },
                { id: "game", en: "Game Theory", tr: "Oyun Teorisi" },
                { id: "portfolio", en: "Portfolio & KTAP", tr: "Portföy & KTAP" },
                { id: "ai", en: "AI & Surrogates", tr: "YZ & Surrogate" },
              ] as Array<{ id: LabTab; en: string; tr: string }>
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={labTab === tab.id}
                className={`lab-tab-btn ${
                  labTab === tab.id ? "is-active" : ""
                }`}
                onClick={() => setLabTab(tab.id)}
              >
                {labTab === tab.id && (
                  <motion.span
                    layoutId="lab-tab-pill"
                    className="lab-tab-bg"
                    transition={{ type: "spring", stiffness: 360, damping: 30 }}
                  />
                )}
                <span style={{ position: "relative" }}>
                  {t(tab.en, tab.tr)}
                </span>
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={labTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="lab-panel"
            >
              <div className="lab-panel-media">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={activeLab.image}
                  alt={t(activeLab.titleEn, activeLab.titleTr)}
                />
                <span className="pillar-code-badge mono">
                  {activeLab.badge}
                </span>
              </div>

              <div className="lab-panel-copy">
                <h3>{t(activeLab.titleEn, activeLab.titleTr)}</h3>
                <p>{t(activeLab.descEn, activeLab.descTr)}</p>

                <div className="lab-stats-grid">
                  {activeLab.stats.map((st, si) => (
                    <div key={si} className="lab-stat-box">
                      <span className="mono muted" style={{ fontSize: "10px" }}>
                        {st.k}
                      </span>
                      <strong className="mono" style={{ fontSize: "12.5px" }}>
                        {st.v}
                      </strong>
                    </div>
                  ))}
                </div>

                <div className="meta-row mt-2">
                  <Link href={activeLab.href} className="btn btn-primary btn-sm">
                    <span>
                      {t("Inspect Framework", "Çerçeveyi İncele")}
                    </span>
                    <ArrowRight size={13} />
                  </Link>
                  <Link href="/model-library" className="btn btn-sm">
                    <span>{t("Model Library", "Model Kütüphanesi")}</span>
                  </Link>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* 5.5) WIND WAKE RESEARCH SPOTLIGHT & BEHIND THE MARK */}
      <section className="page-section">
        <div className="container" style={{ display: "grid", gap: "28px" }}>
          <motion.div
            className="wind-spotlight-card"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={fadeUp}
          >
            <div className="wind-spotlight-copy">
              <span className="sci-code" style={{ fontWeight: 700 }}>
                {t("WIND ENERGY", "RÜZGÂR ENERJİSİ")}
              </span>
              <h2 className="wind-spotlight-title">
                {lang === "tr" ? (
                  <>
                    Rüzgârın da <em>gölgesi</em> olur mu?
                  </>
                ) : (
                  <>
                    Can wind cast a <em>shadow?</em>
                  </>
                )}
              </h2>
              <p className="body-text" style={{ margin: 0 }}>
                {t(
                  "A turbine slows the wind behind it. How does this affect the best layout for the entire wind farm?",
                  "Bir türbin arkasındaki rüzgârı yavaşlatır. Bu etkiyi hesaba katınca en iyi yerleşim nasıl değişir?"
                )}
              </p>
              <div className="meta-row" style={{ marginTop: "6px" }}>
                <Link href="/research-programs" className="btn btn-primary">
                  <span>{t("Research areas", "Araştırma alanları")}</span>
                  <ArrowUpRight size={15} />
                </Link>
                <Link href="/about#story" className="btn btn-ghost">
                  <span>{t("Our story", "Hikâyemiz")}</span>
                </Link>
              </div>
            </div>

            <div className="wind-spotlight-art-wrap" aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={
                  theme === "dark"
                    ? "/brand/Ruzgar-Gece.svg"
                    : "/brand/Ruzgar-Acik.svg"
                }
                alt=""
                className="wind-spotlight-art"
              />
            </div>
          </motion.div>

          <motion.div
            className="sci-card"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={fadeUp}
          >
            <div className="brand-story-grid">
              <div>
                <span className="sci-code" style={{ fontWeight: 700, display: "block", marginBottom: "14px" }}>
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
                    "In Gaziantep, the first thing you look for when opening a pistachio is the small split in its shell. The eye enters the Origemus mark through a similar opening: an open system ring, a closed sour-cherry constraint ellipse, and an off-centre pistachio-green decision seed.",
                    "Gaziantep’te bir Antep fıstığını açmak için kabuğundaki küçük aralığı bulursunuz. Origemus’un ambleminde de gözün izlediği yol bu açıklıktan başlar: çevreden bilgi alan açık bir halka, sınırları çizen kapalı vişne elips ve merkezden hafifçe kaymış fıstık yeşili karar çekirdeği."
                  )}
                </p>
                <div className="brand-motto-line">
                  {t(
                    "Open Systems. Finite Resources. Better Decisions.",
                    "Açık Sistemler. Sınırlı Kaynaklar. Daha İyi Kararlar."
                  )}
                </div>
                <div>
                  <Link href="/about#story" className="btn btn-sm">
                    <span>{t("Read the full story", "Hikâyenin tamamı")}</span>
                    <ArrowRight size={13} />
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 6) LIVE OUTPUTS + RESEARCH TEAM BENTO */}
      <section className="page-section">
        <div className="container bento-outputs">
          <motion.div
            className="sci-card"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={fadeUp}
          >
            <div className="section-header" style={{ marginBottom: "8px" }}>
              <span className="sci-code">
                {t(
                  highlightsConfig?.home_box_title_en || "LATEST NEWS & HIGHLIGHTS",
                  highlightsConfig?.home_box_title_tr || "SON HABERLER & GÜNDEM"
                )}
              </span>
              <Link href="/highlights" className="mono" style={{ fontSize: "12px" }}>
                {t(
                  highlightsConfig?.home_box_link_en || "All highlights →",
                  highlightsConfig?.home_box_link_tr || "Tüm gündem →"
                )}
              </Link>
            </div>

            <div style={{ display: "grid", gap: "10px" }}>
              {recentHighlights.map((hl) => {
                const catDef = categoryLabelMap.get(hl.category);
                const catText = catDef
                  ? t(catDef.label_en, catDef.label_tr)
                  : hl.category;
                return (
                  <Link
                    key={hl.id}
                    href={`/highlights#hl-${hl.id}`}
                    className="bento-list-row"
                  >
                    <div style={{ minWidth: 0 }}>
                      <div className="meta-row">
                        <span className="badge badge-accent">{catText}</span>
                        {hl.is_featured && (
                          <span className="badge">{t("Pinned", "Sabit")}</span>
                        )}
                        {(hl.date_display || hl.date_iso) && (
                          <span className="mono muted" style={{ fontSize: "11px" }}>
                            {hl.date_iso || hl.date_display}
                          </span>
                        )}
                      </div>
                      <div
                        style={{
                          fontWeight: 700,
                          color: "var(--text-primary)",
                          marginTop: "4px",
                          fontSize: "14px",
                        }}
                      >
                        {t(hl.title_en, hl.title_tr)}
                      </div>
                    </div>
                    <ArrowUpRight
                      size={15}
                      style={{ flexShrink: 0, color: "var(--accent)" }}
                    />
                  </Link>
                );
              })}
            </div>

            <div
              style={{
                borderTop: "1px solid var(--border-subtle)",
                paddingTop: "12px",
                marginTop: "6px",
              }}
            >
              <div className="section-header" style={{ marginBottom: "8px" }}>
                <span className="sci-code">RECENT PUBLICATIONS</span>
                <Link
                  href="/publications"
                  className="mono"
                  style={{ fontSize: "12px" }}
                >
                  {t("Full APA list →", "Tam APA liste →")}
                </Link>
              </div>
              <div style={{ display: "grid", gap: "8px" }}>
                {recentPubs.map((pub) => (
                  <div
                    key={pub.id}
                    style={{ fontSize: "13px", color: "var(--text-secondary)" }}
                  >
                    <span className="badge" style={{ marginRight: "6px" }}>
                      {pub.year}
                    </span>
                    {t(pub.citation_en, pub.citation_tr).slice(0, 140)}
                    {t(pub.citation_en, pub.citation_tr).length > 140
                      ? "…"
                      : ""}
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

          <motion.div
            className="sci-card team-bento-card"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            custom={1}
            variants={fadeUp}
          >
            <span className="sci-code">
              <Users
                size={12}
                style={{ display: "inline", marginRight: "6px" }}
              />
              RESEARCH CORE & CONTRIBUTORS
            </span>
            <h3>
              {t(
                "Academic Rigor Meets Applied Engineering",
                "Akademik Titizlik ve Uygulamalı Mühendislik"
              )}
            </h3>
            <p>
              {t(
                "Led by Assist. Prof. Dr. Yunus Eroğlu with collaborators and graduate researchers across industrial engineering, computer vision, and AI decision systems.",
                "Dr. Öğr. Üyesi Yunus Eroğlu liderliğinde; endüstri mühendisliği, bilgisayarlı görü ve yapay zekâ karar sistemleri alanlarındaki işbirlikçiler ve lisansüstü araştırmacılarla yürütülür."
              )}
            </p>

            <div className="avatar-stack">
              {teamMembers.map((person) => (
                <Link
                  key={person.id}
                  href="/people"
                  className="avatar-stack-item"
                  title={t(person.display_name_en, person.display_name_tr)}
                >
                  <PersonAvatar
                    src={person.image_url}
                    alt={t(person.display_name_en, person.display_name_tr)}
                    name={person.name}
                    className="avatar-stack-img"
                  />
                </Link>
              ))}
            </div>

            <div className="avatar-names mono">
              {teamMembers
                .map((p) => p.name)
                .slice(0, 6)
                .join(" · ")}
            </div>

            <div className="meta-row" style={{ marginTop: "auto" }}>
              <Link href="/people" className="btn btn-primary btn-sm">
                <span>{t("Meet the Team", "Ekibi Tanıyın")}</span>
                <ArrowRight size={13} />
              </Link>
              <Link href="/contact" className="btn btn-sm">
                <span>{t("Collaborate", "İşbirliği Yap")}</span>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 7) QUICK LINKS MATRIX */}
      <section className="page-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">
              {t(home.quicklinks_title_en, home.quicklinks_title_tr)}
            </h2>
            <span className="section-meta">NAVIGATION MATRIX</span>
          </div>

          <div className="grid-2">
            {home.quicklinks.map((item, idx) => (
              <motion.div
                key={idx}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                custom={idx}
                variants={fadeUp}
                whileHover={{ y: -2 }}
              >
                <Link
                  href={item.href}
                  className="sci-card sci-card-link"
                  style={{ height: "100%" }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "10px",
                    }}
                  >
                    <span
                      className="mega-icon"
                      style={{ flexShrink: 0 }}
                    >
                      {quickIcons[idx % quickIcons.length] || (
                        <Network size={18} />
                      )}
                    </span>
                    <ArrowUpRight
                      size={16}
                      style={{ flexShrink: 0, color: "var(--accent)" }}
                    />
                  </div>
                  <h3>{t(item.title_en, item.title_tr)}</h3>
                  <p>{t(item.sub_en, item.sub_tr)}</p>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
