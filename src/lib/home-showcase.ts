import type { HomeShowcaseItem } from "./types";

export const DEFAULT_HOME_SHOWCASE_ITEMS: HomeShowcaseItem[] = [
  {
    id: "uav",
    tab_en: "UAV Coordination",
    tab_tr: "UAV Koordinasyonu",
    badge: "SYSTEM // 01",
    title_en: "Multi-UAV Task Allocation & Trajectory Control",
    title_tr: "Çoklu UAV Görev Dağıtımı & Yörünge Kontrolü",
    desc_en:
      "Heterogeneous autonomous teams form stable coalitions under battery, delay, and communication constraints without relying on fragile afterthought penalties.",
    desc_tr:
      "Heterojen otonom ekipler; batarya, gecikme ve haberleşme kısıtları altında sonradan eklenen ceza terimlerine bel bağlamadan kararlı koalisyonlar kurar.",
    image_url: "/img/visuals/lab-uav.jpg",
    href: "/projects#uav",
    stats: [
      { k: "CONSTRAINTS", v: "Energy + Comms" },
      { k: "STABILITY", v: "Coalition Core" },
      { k: "SPACE", v: "2D / 3D Sim" },
    ],
  },
  {
    id: "game",
    tab_en: "Game Theory",
    tab_tr: "Oyun Teorisi",
    badge: "SYSTEM // 02",
    title_en: "Cooperative Shapley & Stackelberg Mechanisms",
    title_tr: "Kooperatif Shapley & Stackelberg Mekanizmaları",
    desc_en:
      "Leader–follower pricing, competitive strategy learning under bounded rationality, and Shapley contribution layers on top of predictive ensembles.",
    desc_tr:
      "Lider–takipçi fiyatlama, sınırlı rasyonellik altında stratejik öğrenme ve tahmin modelleri üzerinde Shapley tabanlı katkı açıklamaları.",
    image_url: "/img/visuals/pillar-gametheory.jpg",
    href: "/model-library#game",
    stats: [
      { k: "FRAMEWORK", v: "Nash / Stackelberg" },
      { k: "ALLOCATION", v: "Shapley Value" },
      { k: "STRESS", v: "Parameter Shifts" },
    ],
  },
  {
    id: "portfolio",
    tab_en: "Portfolio & KTAP",
    tab_tr: "Portföy & KTAP",
    badge: "SYSTEM // 03",
    title_en: "KTAP & Risk-Aware Portfolio Frontiers",
    title_tr: "KTAP & Risk-Duyarlı Portföy Sınırları",
    desc_en:
      "Integrating game theory, AI-enhanced Markowitz baselines, and transition modeling across BEFAS / pension regimes with explicit CVaR tail-risk checks.",
    desc_tr:
      "Oyun teorisi, YZ destekli Markowitz temelleri ve geçiş modellemesini BEFAS / emeklilik rejimlerinde açık CVaR kuyruk-riski kontrolleriyle birleştirir.",
    image_url: "/img/visuals/pillar-optimization.jpg",
    href: "/model-library#portfolio",
    stats: [
      { k: "MODEL", v: "KTAP + Markowitz" },
      { k: "METRIC", v: "CVaR / Sharpe" },
      { k: "VALIDATION", v: "Out-of-Sample" },
    ],
  },
  {
    id: "ai",
    tab_en: "AI & Surrogates",
    tab_tr: "YZ & Surrogate",
    badge: "SYSTEM // 04",
    title_en: "Surrogate GPR & Explainable ML Pipelines",
    title_tr: "Surrogate GPR & Açıklanabilir ML Süreçleri",
    desc_en:
      "Comparing baselines vs tuned learners with clean train/test splits, calibrated uncertainty estimates, and reproducible feature attribution.",
    desc_tr:
      "Net eğitim/test ayrımları, kalibre edilmiş belirsizlik tahminleri ve tekrarlanabilir öznitelik atfıyla temel ve ayarlı modellerin karşılaştırılması.",
    image_url: "/img/visuals/pillar-ai.jpg",
    href: "/model-library#rl",
    stats: [
      { k: "SURROGATE", v: "Gaussian Process" },
      { k: "POLICY", v: "Tabular Q / MARL" },
      { k: "PRIORITY", v: "Interpretability" },
    ],
  },
];
