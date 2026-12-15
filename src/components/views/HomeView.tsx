"use client";

import React, { useMemo, useRef, useState } from "react";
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
import { PersonAvatar } from "@/components/PersonAvatar";
import Antigravity from "@/components/Antigravity";
import { defaultProjectCover } from "@/lib/default-covers";
import type {
  HighlightItem,
  HomeSettings,
  PersonItem,
  ProjectItem,
  PublicationItem,
} from "@/lib/types";

type LabTab = "uav" | "game" | "portfolio" | "ai";

const DOMAIN_BRIEFS: Record<string, { en: string; tr: string }> = {
  uav: {
    en: "Task allocation, routing, and energy-safe coalition control for multi-UAV fleets under real comms limits.",
    tr: "Haberleşme ve batarya kısıtları altında çoklu İHA filoları için görev paylaşımı, rota ve koalisyon kontrolü.",
  },
  game: {
    en: "Incentive-compatible pricing, fair Shapley payoff allocation, and Stackelberg leadership under strategic competition.",
    tr: "Stratejik rekabet altında teşvik uyumlu fiyatlama, adil Shapley dağılımı ve Stackelberg denge tasarımı.",
  },
  energy: {
    en: "Demand forecasting, DEA/TFDEA efficiency benchmarking, and transition incentives for industrial energy systems.",
    tr: "Endüstriyel enerji sistemleri için talep tahmini, DEA/TFDEA verimlilik ölçümü ve dönüşüm teşvik analizleri.",
  },
  ml: {
    en: "Gaussian Process (GPR) surrogate search, clean validation benchmarks, and explainable ensemble pipelines.",
    tr: "Gauss süreci (GPR) vekil modelleri, temiz doğrulama kıyasları ve açıklanabilir topluluk öğrenme hatları.",
  },
  portfolio: {
    en: "Risk-aware asset allocation across BEFAS & pension funds combining game theory with CVaR tail-risk control.",
    tr: "BEFAS ve emeklilik fonlarında oyun teorisi ile CVaR kuyruk-riski kontrolünü birleştiren varlık tahsisi.",
  },
  digital: {
    en: "Dynamic pricing, consumer perception modeling, and analytical decision support for digital markets.",
    tr: "Dijital pazarlar için dinamik fiyatlama, tüketici algısı modelleme ve analitik karar destek şablonları.",
  },
  tourism: {
    en: "Stakeholder behavioral nudges and fair Shapley impact sharing for sustainable destination management.",
    tr: "Sürdürülebilir turizm yönetimi için paydaş analizi, davranışsal dürtme ve adil etki paylaşımı.",
  },
};

const HERO_STATUS_TR: Record<string, string> = {
  "In progress": "Devam ediyor",
  "Under review": "Değerlendirmede",
  Published: "Yayımlandı",
  Demo: "Demo",
};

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

export function HomeView({
  home,
  highlights,
  publications,
  projects,
  people,
}: {
  home: HomeSettings;
  highlights: HighlightItem[];
  publications: PublicationItem[];
  projects: ProjectItem[];
  people: PersonItem[];
}) {
  const { lang, theme, t } = useLang();
  const [labTab, setLabTab] = useState<LabTab>("uav");
  const heroTabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const heroCategories = useMemo(() => {
    const map = new Map<
      string,
      { slug: string; en: string; tr: string; items: ProjectItem[] }
    >();
    for (const p of projects) {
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
  }, [projects]);

  const [selectedHeroSlug, setSelectedHeroSlug] = useState<string>(
    () => heroCategories[0]?.slug || "uav"
  );

  const activeCategory =
    heroCategories.find((cat) => cat.slug === selectedHeroSlug) ||
    heroCategories[0] ||
    null;

  const activeCategoryIndex = activeCategory
    ? heroCategories.findIndex((cat) => cat.slug === activeCategory.slug)
    : -1;

  const handleHeroTabKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    idx: number
  ) => {
    if (!heroCategories.length) return;
    let nextIdx: number | null = null;
    if (e.key === "ArrowRight") nextIdx = (idx + 1) % heroCategories.length;
    else if (e.key === "ArrowLeft")
      nextIdx = (idx - 1 + heroCategories.length) % heroCategories.length;
    else if (e.key === "Home") nextIdx = 0;
    else if (e.key === "End") nextIdx = heroCategories.length - 1;
    if (nextIdx === null) return;
    e.preventDefault();
    const target = heroCategories[nextIdx];
    setSelectedHeroSlug(target.slug);
    const btn = heroTabRefs.current[nextIdx];
    btn?.focus();
    btn?.scrollIntoView({ block: "nearest", inline: "nearest" });
  };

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

  const recentHighlights = highlights.slice(0, 3);
  const recentPubs = publications.slice(0, 3);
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
          <Antigravity
            colors={
              theme === "light"
                ? ["#0D7A78", "#0A1A2F", "#2563EB"]
                : ["#47C1BF", "#2DD4BF", "#8BB8D6"]
            }
            count={1400}
            magnetRadius={9}
            ringRadius={7}
            particleSize={0.85}
            waveAmplitude={0.85}
            waveCount={3}
            ambient={0.22}
            opacity={theme === "light" ? 0.55 : 0.78}
            lightMode={theme === "light"}
            autoAnimate={true}
            interactive={true}
            clickBurst={true}
          />
        </div>
        <div className="container hero-split">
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

            <motion.h1 variants={fadeUp} className="hero-title hero-title-left">
              {t(home.hero_title_en, home.hero_title_tr)}
            </motion.h1>

            <motion.p
              variants={fadeUp}
              className="hero-subtitle hero-subtitle-left"
            >
              {t(home.hero_subtitle_en, home.hero_subtitle_tr)}
            </motion.p>

            <motion.div
              variants={fadeUp}
              className="hero-actions hero-actions-left"
            >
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

            <motion.p variants={fadeUp} className="hero-proof hero-proof-left">
              {t(home.hero_proof_en, home.hero_proof_tr)} ·{" "}
              <Link href="/highlights">{t("Highlights", "Gündem")}</Link> ·{" "}
              <Link href="/publications">{t("Publications", "Yayınlar")}</Link>
            </motion.p>
          </motion.div>

          {/* Applied Research & Project Explorer */}
          <motion.div
            className="hero-visual-stage"
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="visual-frame">
              <div className="visual-topbar">
                <span className="hero-explorer-heading">
                  <Compass
                    size={15}
                    style={{ color: "var(--accent)", flexShrink: 0 }}
                    aria-hidden="true"
                  />
                  <span>
                    {t(
                      "Explore Applied Research by Domain",
                      "Çalışma Alanına Göre Keşfet"
                    )}
                  </span>
                </span>
                <Link href="/projects" className="hero-explorer-count mono">
                  {t(
                    `${projects.length} Active Studies`,
                    `${projects.length} Aktif Çalışma`
                  )}
                </Link>
              </div>

              {heroCategories.length > 0 && activeCategory ? (
                <>
                  <div
                    className="hero-domain-tablist"
                    role="tablist"
                    aria-label={t(
                      "Research application domains",
                      "Araştırma uygulama alanları"
                    )}
                  >
                    {heroCategories.map((cat, idx) => {
                      const isActive = cat.slug === activeCategory.slug;
                      return (
                        <button
                          key={cat.slug}
                          ref={(el) => {
                            heroTabRefs.current[idx] = el;
                          }}
                          id={`hero-domain-tab-${cat.slug}`}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          tabIndex={isActive ? 0 : -1}
                          className={`hero-domain-tab ${
                            isActive ? "is-active" : ""
                          }`}
                          onClick={(e) => {
                            setSelectedHeroSlug(cat.slug);
                            e.currentTarget.scrollIntoView({
                              block: "nearest",
                              inline: "nearest",
                            });
                          }}
                          onKeyDown={(e) => handleHeroTabKeyDown(e, idx)}
                        >
                          <span>{t(cat.en, cat.tr)}</span>
                          <span className="hero-domain-tab-count mono">
                            {cat.items.length}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeCategory.slug}
                      role="tabpanel"
                      aria-labelledby={`hero-domain-tab-${activeCategory.slug}`}
                      className="hero-explorer-body"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.18 }}
                    >
                      <div className="hero-domain-banner">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={
                            activeCategory.items[0]?.cover_image ||
                            defaultProjectCover(activeCategory.slug)
                          }
                          alt={t(activeCategory.en, activeCategory.tr)}
                        />
                        <div className="hero-domain-banner-scrim" />
                        <div className="hero-domain-banner-caption">
                          <span className="hero-domain-kicker mono">
                            {t("Focus Area", "Odak Alanı")} ·{" "}
                            {activeCategoryIndex + 1}/{heroCategories.length}
                          </span>
                          <strong>
                            {t(activeCategory.en, activeCategory.tr)}
                          </strong>
                        </div>
                      </div>

                      <p className="hero-domain-brief">
                        {DOMAIN_BRIEFS[activeCategory.slug]
                          ? t(
                              DOMAIN_BRIEFS[activeCategory.slug].en,
                              DOMAIN_BRIEFS[activeCategory.slug].tr
                            )
                          : t(
                              activeCategory.items[0]?.summary_en || "",
                              activeCategory.items[0]?.summary_tr || ""
                            )}
                      </p>

                      <div className="hero-domain-projects">
                        {activeCategory.items.slice(0, 3).map((proj) => {
                          const statusText =
                            lang === "tr"
                              ? HERO_STATUS_TR[proj.status] || proj.status
                              : proj.status;
                          return (
                            <Link
                              key={proj.id}
                              href={`/projects#${activeCategory.slug}`}
                              className="hero-project-row"
                            >
                              <div className="hero-project-main">
                                <span className="hero-project-title">
                                  {t(proj.title_en, proj.title_tr)}
                                </span>
                                <span className="hero-project-summary">
                                  {t(proj.summary_en, proj.summary_tr)}
                                </span>
                              </div>
                              <div className="hero-project-meta">
                                {statusText && (
                                  <span className="hero-status-pill mono">
                                    {statusText}
                                  </span>
                                )}
                                <ArrowUpRight
                                  size={14}
                                  style={{ color: "var(--accent)", flexShrink: 0 }}
                                  aria-hidden="true"
                                />
                              </div>
                            </Link>
                          );
                        })}
                      </div>

                      <div className="hero-explorer-footer">
                        <Link
                          href={`/projects#${activeCategory.slug}`}
                          className="hero-explorer-link"
                        >
                          <span>
                            {t(
                              `Open ${activeCategory.en} projects`,
                              `${activeCategory.tr} projelerini aç`
                            )}
                          </span>
                          <ArrowRight size={13} aria-hidden="true" />
                        </Link>
                        <Link
                          href="/model-library"
                          className="hero-explorer-secondary mono"
                        >
                          {t("Model Library →", "Model Kütüphanesi →")}
                        </Link>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </>
              ) : (
                <div className="hero-explorer-body">
                  <div className="hero-domain-banner">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={home.hero_image_url || "/img/visuals/hero-system.jpg"}
                      alt="Origemus Applied Decision Systems"
                    />
                  </div>
                  <p className="hero-domain-brief">
                    {t(home.intro_text_en, home.intro_text_tr)}
                  </p>
                </div>
              )}
            </div>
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
              <span>{t("All 21 Projects", "Tüm 21 Proje")}</span>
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
              <span className="sci-code">LATEST HIGHLIGHTS & OUTPUTS</span>
              <Link href="/highlights" className="mono" style={{ fontSize: "12px" }}>
                {t("All highlights →", "Tüm gündem →")}
              </Link>
            </div>

            <div style={{ display: "grid", gap: "10px" }}>
              {recentHighlights.map((hl) => (
                <Link
                  key={hl.id}
                  href="/highlights"
                  className="bento-list-row"
                >
                  <div>
                    <div className="meta-row">
                      <span className="badge badge-accent">{hl.category}</span>
                      {hl.date_iso && (
                        <span className="mono muted" style={{ fontSize: "11px" }}>
                          {hl.date_iso}
                        </span>
                      )}
                    </div>
                    <div
                      style={{
                        fontWeight: 600,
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
              ))}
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
