export type Lang = "en" | "tr";

export interface BilingualLink {
  label_en: string;
  label_tr: string;
  href: string;
  external?: boolean;
  variant?: "primary" | "secondary" | "ghost";
}

export interface GlobalSettings {
  brand_name: string;
  brand_tagline_en: string;
  brand_tagline_tr: string;
  footer_copyright_en: string;
  footer_copyright_tr: string;
  logo_url: string;
  splash_enabled?: boolean;
  default_lang: Lang;
  contact_email: string;
  notification_email?: string;
  contact_response_en: string;
  contact_response_tr: string;
  contact_address_en: string;
  contact_address_tr: string;
  contact_map_query: string;
  contact_map_embed_url: string;
  contact_scope_notes_en: string;
  contact_scope_notes_tr: string;
  contact_footer_note_en: string;
  contact_footer_note_tr: string;
}

export interface HomeSpotlightSlide {
  publication_id?: number | null;
  kicker_en?: string;
  kicker_tr?: string;
  title_en?: string;
  title_tr?: string;
  summary_en?: string;
  summary_tr?: string;
  visual_mode?: "wind" | "cover" | "custom";
  custom_image_url?: string;
}

export interface HomeShowcaseItem {
  id: string;
  tab_en: string;
  tab_tr: string;
  badge: string;
  title_en: string;
  title_tr: string;
  desc_en: string;
  desc_tr: string;
  image_url: string;
  href: string;
  stats: Array<{ k: string; v: string }>;
}

export interface HomeSettings {
  hero_kicker_en: string;
  hero_kicker_tr: string;
  hero_title_en: string;
  hero_title_tr: string;
  hero_subtitle_en: string;
  hero_subtitle_tr: string;
  hero_proof_en: string;
  hero_proof_tr: string;
  hero_image_url?: string;
  hero_ctas: BilingualLink[];
  spotlight_slides?: HomeSpotlightSlide[];
  spotlight_all_areas_en?: string;
  spotlight_all_areas_tr?: string;
  showcase_kicker_en?: string;
  showcase_kicker_tr?: string;
  showcase_title_en?: string;
  showcase_title_tr?: string;
  showcase_cta_en?: string;
  showcase_cta_tr?: string;
  showcase_items?: HomeShowcaseItem[];
  home_team_limit?: number;
  intro_title_en: string;
  intro_title_tr: string;
  intro_text_en: string;
  intro_text_tr: string;
  pillars_title_en: string;
  pillars_title_tr: string;
  pillars: Array<{
    code: string;
    title_en: string;
    title_tr: string;
    text_en: string;
    text_tr: string;
    image_url?: string;
  }>;
  quicklinks_title_en: string;
  quicklinks_title_tr: string;
  quicklinks: Array<{
    title_en: string;
    title_tr: string;
    sub_en: string;
    sub_tr: string;
    href: string;
  }>;
}

export type AboutMetricSource =
  | "publications"
  | "programs"
  | "projects"
  | "models"
  | "people"
  | "highlights"
  | "training"
  | "latest_year"
  | "manual";

export interface LiveSiteCounts {
  publications: number;
  programs: number;
  projects: number;
  models: number;
  people: number;
  highlights: number;
  training: number;
  updatedYear: string;
}

export interface AboutSettings {
  page_title_en: string;
  page_title_tr: string;
  value_prop_en: string;
  value_prop_tr: string;
  quicklinks: BilingualLink[];
  narrative_p1_en: string;
  narrative_p1_tr: string;
  narrative_p2_en: string;
  narrative_p2_tr: string;
  metrics: Array<{
    value: string;
    label_en: string;
    label_tr: string;
    auto_source?: AboutMetricSource;
  }>;
  metrics_hint_en: string;
  metrics_hint_tr: string;
  scope_title_en: string;
  scope_title_tr: string;
  scope_cards: Array<{
    title_en: string;
    title_tr: string;
    text_en: string;
    text_tr: string;
    tags: string[];
    image_url?: string;
  }>;
  scope_footer_note_en: string;
  scope_footer_note_tr: string;
  founder_title_en: string;
  founder_title_tr: string;
  founder_text_en: string;
  founder_text_tr: string;
  institutional_title_en: string;
  institutional_title_tr: string;
  institutional_text_en: string;
  institutional_text_tr: string;
}

export interface PageMetaBlock {
  title_en: string;
  title_tr: string;
  intro_en: string;
  intro_tr: string;
  subintro_en?: string;
  subintro_tr?: string;
  box_title_en?: string;
  box_title_tr?: string;
  box_text_en?: string;
  box_text_tr?: string;
  box_meta_en?: string;
  box_meta_tr?: string;
  closing_title_en?: string;
  closing_title_tr?: string;
  closing_text_en?: string;
  closing_text_tr?: string;
}

export type PagesMetaSettings = Record<
  | "research_programs"
  | "projects"
  | "model_library"
  | "publications"
  | "people"
  | "training_consulting"
  | "highlights"
  | "contact",
  PageMetaBlock
>;

export interface ResearchProgram {
  id: number;
  slug: string;
  title_en: string;
  title_tr: string;
  description_en: string;
  description_tr: string;
  tags: string[];
  related_links: BilingualLink[];
  cover_image: string;
  sort_order: number;
  is_published: boolean;
}

export interface ProjectItem {
  id: number;
  category_slug: string;
  category_en: string;
  category_tr: string;
  title_en: string;
  title_tr: string;
  summary_en: string;
  summary_tr: string;
  status: string;
  links: BilingualLink[];
  cover_image: string;
  sort_order: number;
  is_published: boolean;
}

export interface ModelLibraryItem {
  id: number;
  section_slug: string;
  section_en: string;
  section_tr: string;
  item_kind: "card" | "banner" | "wide";
  title_en: string;
  title_tr: string;
  description_en: string;
  description_tr: string;
  outputs_en: string;
  outputs_tr: string;
  cover_image: string;
  sort_order: number;
  is_published: boolean;
}

export interface PublicationBadge {
  label_en: string;
  label_tr: string;
  value_en: string;
  value_tr: string;
  emphasis?: boolean;
}

export interface PublicationItem {
  id: number;
  anchor_id: string;
  year: number;
  pub_type: string;
  category_en: string;
  category_tr: string;
  citation_en: string;
  citation_tr: string;
  badges: PublicationBadge[];
  focus_tags: string[];
  author_ids?: number[];
  links: BilingualLink[];
  note_en: string;
  note_tr: string;
  cover_image: string;
  sort_order: number;
  is_published: boolean;
}

export interface PersonItem {
  id: number;
  group_slug: "lead" | "collaborators" | "graduate" | string;
  name: string;
  display_name_en: string;
  display_name_tr: string;
  role_en: string;
  role_tr: string;
  affiliation_en: string;
  affiliation_tr: string;
  bio_en: string;
  bio_tr: string;
  secondary_bio_en: string;
  secondary_bio_tr: string;
  keywords_en: string;
  keywords_tr: string;
  image_url: string;
  links: BilingualLink[];
  sort_order: number;
  is_published: boolean;
}

export interface TrainingItem {
  id: number;
  section_slug: string;
  section_en: string;
  section_tr: string;
  section_meta_en: string;
  section_meta_tr: string;
  title_en: string;
  title_tr: string;
  description_en: string;
  description_tr: string;
  bullets: Array<{ en: string; tr: string }>;
  badges: Array<{ label: string; value: string; emphasis?: boolean }>;
  tags: string[];
  note_en: string;
  note_tr: string;
  cover_image: string;
  sort_order: number;
  is_published: boolean;
}

export interface HighlightItem {
  id: number;
  section_slug: "recent" | "announcements" | "calls" | "events" | "media" | string;
  category: "output" | "event" | "announcement" | "call" | "media" | string;
  year: number;
  date_iso: string;
  date_display: string;
  title_en: string;
  title_tr: string;
  summary_en: string;
  summary_tr: string;
  authors: string;
  tags: string[];
  links: BilingualLink[];
  cover_image: string;
  is_featured: boolean;
  sort_order: number;
  is_published: boolean;
}

export interface MediaAssetMeta {
  id: number;
  filename: string;
  mime_type: string;
  size_bytes: number;
  created_at: string;
}

export interface ContactMessage {
  id: number;
  name: string;
  email: string;
  organization: string;
  topic: string;
  message: string;
  status: string;
  created_at: string;
}

export interface HighlightSectionDef {
  slug: string;
  title_en: string;
  title_tr: string;
  meta_en: string;
  meta_tr: string;
}

export interface HighlightCategoryDef {
  slug: string;
  label_en: string;
  label_tr: string;
}

export interface HighlightsConfig {
  kicker_en: string;
  kicker_tr: string;
  banner_enabled: boolean;
  banner_label_en: string;
  banner_label_tr: string;
  banner_cta_en: string;
  banner_cta_tr: string;
  home_box_title_en: string;
  home_box_title_tr: string;
  home_box_link_en: string;
  home_box_link_tr: string;
  home_items_limit: number;
  sections: HighlightSectionDef[];
  categories: HighlightCategoryDef[];
}

export interface PeopleGroupDef {
  slug: string;
  title_en: string;
  title_tr: string;
  meta_en: string;
  meta_tr: string;
  description_en?: string;
  description_tr?: string;
  layout: "featured" | "grid-2" | "grid-3";
}

export interface PeopleConfig {
  kicker_en: string;
  kicker_tr: string;
  groups: PeopleGroupDef[];
}

export interface CourseValidationCheck {
  id: string;
  ok: boolean;
  warning?: boolean;
  label_en: string;
  label_tr: string;
  detail_en: string;
  detail_tr: string;
}

export interface CourseValidationReport {
  valid: boolean;
  detectedTitle?: string;
  entryFile: string;
  strippedRootFolder?: string | null;
  counts: {
    totalFiles: number;
    htmlFiles: number;
    scriptAndStyleFiles: number;
    pdfAndDocFiles: number;
    imageAndMediaFiles: number;
  };
  missingAssets: string[];
  checks: CourseValidationCheck[];
  checkedAt: string;
}

export const SUGGESTED_COURSE_CATEGORIES = [
  "Courses",
  "Workshops",
  "Labs & Simulations",
  "Seminars",
  "Tutorials",
  "Certificates",
] as const;

export interface CoursePackageItem {
  id: number;
  slug: string;
  course_code: string;
  category: string;
  title_en: string;
  title_tr: string;
  description_en: string;
  description_tr: string;
  term_en: string;
  term_tr: string;
  cover_image: string;
  entry_file: string;
  source_zip_name: string;
  file_count: number;
  total_bytes: number;
  validation_report: CourseValidationReport;
  is_published: boolean;
  is_listed: boolean;
  members_only: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface CoursePackageFileMeta {
  id: number;
  file_path: string;
  mime_type: string;
  size_bytes: number;
  is_editable_text: boolean;
  updated_at: string;
}

export interface FullSiteData {
  global: GlobalSettings;
  home: HomeSettings;
  about: AboutSettings;
  pages_meta: PagesMetaSettings;
  highlights_config: HighlightsConfig;
  people_config: PeopleConfig;
  latest_highlight: HighlightItem | null;
  last_updated: string;
}
