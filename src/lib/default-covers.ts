export function defaultProgramCover(slug: string): string {
  switch (slug) {
    case "gt":
      return "/img/visuals/pillar-gametheory.jpg";
    case "ai":
      return "/img/visuals/pillar-ai.jpg";
    case "opt":
      return "/img/visuals/pillar-optimization.jpg";
    case "energy":
      return "/img/visuals/cover-energy.jpg";
    case "uav":
      return "/img/visuals/lab-uav.jpg";
    case "digital":
      return "/img/visuals/cover-ecommerce.jpg";
    default:
      return "/img/visuals/hero-system.jpg";
  }
}

export function defaultProjectCover(categorySlug: string): string {
  switch (categorySlug) {
    case "uav":
      return "/img/visuals/lab-uav.jpg";
    case "game":
      return "/img/visuals/pillar-gametheory.jpg";
    case "energy":
      return "/img/visuals/cover-energy.jpg";
    case "ml":
      return "/img/visuals/pillar-ai.jpg";
    case "portfolio":
      return "/img/visuals/cover-portfolio.jpg";
    case "digital":
      return "/img/visuals/cover-ecommerce.jpg";
    case "tourism":
      return "/img/visuals/cover-tourism.jpg";
    default:
      return "/img/visuals/hero-system.jpg";
  }
}

export function defaultModelCover(sectionSlug: string): string {
  switch (sectionSlug) {
    case "principles":
      return "/img/visuals/hero-system.jpg";
    case "game":
      return "/img/visuals/pillar-gametheory.jpg";
    case "rl":
    case "forecast":
      return "/img/visuals/cover-rl-dea.jpg";
    case "opt":
      return "/img/visuals/pillar-optimization.jpg";
    case "uav":
      return "/img/visuals/lab-uav.jpg";
    case "portfolio":
      return "/img/visuals/cover-portfolio.jpg";
    default:
      return "/img/visuals/hero-system.jpg";
  }
}

export function defaultPublicationCover(
  pubType: string,
  citation: string
): string {
  const c = citation.toLowerCase();
  if (c.includes("portfolio") || c.includes("markowitz")) {
    return "/img/visuals/cover-portfolio.jpg";
  }
  if (c.includes("e-commerce") || c.includes("q-learning") || c.includes("commerce")) {
    return "/img/visuals/cover-ecommerce.jpg";
  }
  if (c.includes("airline") || c.includes("hub") || c.includes("logistics") || c.includes("fleet")) {
    return "/img/visuals/pillar-optimization.jpg";
  }
  if (c.includes("neural") || c.includes("forecasting") || c.includes("real estate") || c.includes("bulgur")) {
    return "/img/visuals/pillar-ai.jpg";
  }
  if (c.includes("ahp") || c.includes("hedef programlama") || c.includes("leader")) {
    return "/img/visuals/cover-rl-dea.jpg";
  }
  if (pubType === "editorial" || pubType === "editor") {
    return "/img/visuals/cover-publications.jpg";
  }
  return "/img/visuals/cover-publications.jpg";
}

export function defaultTrainingCover(sectionSlug: string): string {
  switch (sectionSlug) {
    case "training":
      return "/img/visuals/cover-training.jpg";
    case "workshops":
      return "/img/visuals/hero-system.jpg";
    case "consulting":
      return "/img/visuals/pillar-optimization.jpg";
    case "partnerships":
      return "/img/visuals/cover-tourism.jpg";
    default:
      return "/img/visuals/cover-training.jpg";
  }
}

export function defaultHighlightCover(category: string, title: string): string {
  const t = title.toLowerCase();
  if (t.includes("e-commerce") || t.includes("b2c")) {
    return "/img/visuals/cover-ecommerce.jpg";
  }
  if (t.includes("portfolio")) {
    return "/img/visuals/cover-portfolio.jpg";
  }
  if (t.includes("logistics") || t.includes("smart cities")) {
    return "/img/visuals/pillar-optimization.jpg";
  }
  if (t.includes("editorial") || t.includes("publications")) {
    return "/img/visuals/cover-publications.jpg";
  }
  if (category === "call") {
    return "/img/visuals/hero-system.jpg";
  }
  if (t.includes("workshop") || t.includes("seminar")) {
    return "/img/visuals/cover-training.jpg";
  }
  return "/img/visuals/cover-rl-dea.jpg";
}

export function defaultScopeCover(title: string): string {
  const t = title.toLowerCase();
  if (t.includes("uav")) return "/img/visuals/lab-uav.jpg";
  if (t.includes("multi-agent")) return "/img/visuals/pillar-gametheory.jpg";
  if (t.includes("optimization")) return "/img/visuals/pillar-optimization.jpg";
  if (t.includes("ai/ml") || t.includes("decision support")) return "/img/visuals/pillar-ai.jpg";
  if (t.includes("portfolio")) return "/img/visuals/cover-portfolio.jpg";
  if (t.includes("e-commerce")) return "/img/visuals/cover-ecommerce.jpg";
  if (t.includes("energy")) return "/img/visuals/cover-energy.jpg";
  if (t.includes("dea") || t.includes("efficiency")) return "/img/visuals/cover-rl-dea.jpg";
  return "/img/visuals/hero-system.jpg";
}
