import { connection } from "next/server";
import { query } from "./client";
import { ensureDbReady } from "./init";
import {
  SEED_ABOUT,
  SEED_GLOBAL,
  SEED_HIGHLIGHTS_CONFIG,
  SEED_HOME,
  SEED_PAGES_META,
  SEED_PEOPLE_CONFIG,
} from "./seed-data";
import type {
  AboutMetricSource,
  AboutSettings,
  ContactMessage,
  FullSiteData,
  GlobalSettings,
  HighlightItem,
  HighlightsConfig,
  HomeSettings,
  LiveSiteCounts,
  MediaAssetMeta,
  ModelLibraryItem,
  PagesMetaSettings,
  PeopleConfig,
  PersonItem,
  ProjectItem,
  PublicationItem,
  ResearchProgram,
  TrainingItem,
} from "@/lib/types";

function formatIstanbulDate(input: Date | string): string | null {
  const d = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(d.getTime())) return null;
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Istanbul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
}

export async function touchSiteLastUpdated(): Promise<void> {
  await ensureDbReady();
  const nowIso = new Date().toISOString();
  await query(
    `INSERT INTO site_settings (key, value, updated_at)
     VALUES ('site_meta_touch', $1::jsonb, NOW())
     ON CONFLICT (key) DO UPDATE
     SET value = EXCLUDED.value, updated_at = NOW()`,
    [JSON.stringify({ updated_at: nowIso })]
  );
}

export async function getSiteSettings(): Promise<FullSiteData> {
  await ensureDbReady();
  const { rows } = await query<{ key: string; value: unknown }>(
    "SELECT key, value FROM site_settings"
  );
  const map = new Map<string, unknown>(rows.map((r) => [r.key, r.value]));

  const rawGlobal = (map.get("global") as Partial<GlobalSettings>) || {};
  const isLegacyTagline =
    !rawGlobal.brand_tagline_en ||
    rawGlobal.brand_tagline_en === "Independent Research Initiative";
  const isLegacyCopyright =
    !rawGlobal.footer_copyright_en ||
    rawGlobal.footer_copyright_en ===
      "© 2025 Origemus · Independent Research Initiative";
  const globalSettings: GlobalSettings = {
    ...SEED_GLOBAL,
    ...rawGlobal,
    brand_tagline_en: isLegacyTagline
      ? SEED_GLOBAL.brand_tagline_en
      : (rawGlobal.brand_tagline_en as string),
    brand_tagline_tr: isLegacyTagline
      ? SEED_GLOBAL.brand_tagline_tr
      : (rawGlobal.brand_tagline_tr || SEED_GLOBAL.brand_tagline_tr),
    footer_copyright_en: isLegacyCopyright
      ? SEED_GLOBAL.footer_copyright_en
      : (rawGlobal.footer_copyright_en as string),
    footer_copyright_tr: isLegacyCopyright
      ? SEED_GLOBAL.footer_copyright_tr
      : (rawGlobal.footer_copyright_tr || SEED_GLOBAL.footer_copyright_tr),
    notification_email:
      rawGlobal.notification_email ??
      rawGlobal.contact_email ??
      SEED_GLOBAL.notification_email,
  };
  const homeSettings = {
    ...SEED_HOME,
    ...((map.get("home") as Partial<HomeSettings>) || {}),
  };
  const rawAbout = (map.get("about") as Partial<AboutSettings>) || {};
  const isLegacyStaticMetrics =
    Array.isArray(rawAbout.metrics) &&
    rawAbout.metrics.length === 4 &&
    rawAbout.metrics.every((m) => !m.auto_source) &&
    rawAbout.metrics[0]?.value === "12+" &&
    rawAbout.metrics[1]?.value === "6+";

  const inferMetricSource = (
    m: { label_en?: string; auto_source?: AboutMetricSource },
    idx: number
  ): AboutMetricSource => {
    if (m.auto_source) return m.auto_source;
    const lbl = (m.label_en || "").toLowerCase();
    if (lbl.includes("output") || lbl.includes("publication")) return "publications";
    if (lbl.includes("theme") || lbl.includes("program")) return "programs";
    if (lbl.includes("project") || lbl.includes("demo")) return "projects";
    if (lbl.includes("model") || lbl.includes("template")) return "models";
    if (lbl.includes("people") || lbl.includes("researcher") || lbl.includes("team")) return "people";
    if (lbl.includes("highlight") || lbl.includes("news")) return "highlights";
    if (lbl.includes("update") || lbl.includes("year")) return "latest_year";
    const fallbackOrder: AboutMetricSource[] = [
      "publications",
      "programs",
      "projects",
      "models",
    ];
    return fallbackOrder[idx] || "manual";
  };

  const normalizedMetrics = isLegacyStaticMetrics
    ? SEED_ABOUT.metrics
    : (Array.isArray(rawAbout.metrics) && rawAbout.metrics.length > 0
        ? rawAbout.metrics
        : SEED_ABOUT.metrics
      ).map((m, idx) => ({
        ...m,
        auto_source: inferMetricSource(m, idx),
      }));

  const aboutSettings: AboutSettings = {
    ...SEED_ABOUT,
    ...rawAbout,
    metrics: normalizedMetrics,
  };
  const pagesMeta = {
    ...SEED_PAGES_META,
    ...((map.get("pages_meta") as Partial<PagesMetaSettings>) || {}),
  };
  const rawHlCfg =
    (map.get("highlights_config") as Partial<HighlightsConfig>) || {};
  const highlightsConfig: HighlightsConfig = {
    ...SEED_HIGHLIGHTS_CONFIG,
    ...rawHlCfg,
    sections:
      Array.isArray(rawHlCfg.sections) && rawHlCfg.sections.length > 0
        ? rawHlCfg.sections
        : SEED_HIGHLIGHTS_CONFIG.sections,
    categories:
      Array.isArray(rawHlCfg.categories) && rawHlCfg.categories.length > 0
        ? rawHlCfg.categories
        : SEED_HIGHLIGHTS_CONFIG.categories,
  };
  const rawPeopleCfg =
    (map.get("people_config") as Partial<PeopleConfig>) || {};
  const peopleConfig: PeopleConfig = {
    ...SEED_PEOPLE_CONFIG,
    ...rawPeopleCfg,
    groups:
      Array.isArray(rawPeopleCfg.groups) && rawPeopleCfg.groups.length > 0
        ? rawPeopleCfg.groups
        : SEED_PEOPLE_CONFIG.groups,
  };

  const [latestRes, maxUpdatedRes] = await Promise.all([
    query<HighlightItem>(
      `SELECT * FROM highlights
       WHERE is_published = TRUE
       ORDER BY is_featured DESC,
                (date_iso ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$') DESC,
                date_iso DESC,
                updated_at DESC,
                sort_order ASC,
                id DESC
       LIMIT 1`
    ),
    query<{ max_ts: Date | string | null }>(
      `SELECT MAX(ts) AS max_ts FROM (
         SELECT MAX(updated_at) AS ts FROM site_settings
         UNION ALL SELECT MAX(updated_at) FROM research_programs
         UNION ALL SELECT MAX(updated_at) FROM projects
         UNION ALL SELECT MAX(updated_at) FROM model_library_items
         UNION ALL SELECT MAX(updated_at) FROM publications
         UNION ALL SELECT MAX(updated_at) FROM people
         UNION ALL SELECT MAX(updated_at) FROM training_items
         UNION ALL SELECT MAX(updated_at) FROM highlights
         UNION ALL SELECT MAX(updated_at) FROM course_packages
         UNION ALL SELECT MAX(created_at) FROM media_assets
       ) AS all_updates`
    ),
  ]);
  const latest = latestRes.rows[0] ?? null;

  const dbDateIso = maxUpdatedRes.rows[0]?.max_ts
    ? formatIstanbulDate(maxUpdatedRes.rows[0].max_ts)
    : null;
  const hlDateIso =
    latest?.date_iso && /^\d{4}-\d{2}-\d{2}$/.test(latest.date_iso)
      ? latest.date_iso
      : null;

  let lastUpdated =
    formatIstanbulDate(new Date()) || "2026-12-17";
  if (dbDateIso && hlDateIso) {
    lastUpdated = dbDateIso >= hlDateIso ? dbDateIso : hlDateIso;
  } else if (dbDateIso) {
    lastUpdated = dbDateIso;
  } else if (hlDateIso) {
    lastUpdated = hlDateIso;
  }

  return {
    global: globalSettings,
    home: homeSettings,
    about: aboutSettings,
    pages_meta: pagesMeta,
    highlights_config: highlightsConfig,
    people_config: peopleConfig,
    latest_highlight: latest,
    last_updated: lastUpdated,
  };
}

export async function getLiveSiteCounts(
  lastUpdatedOverride?: string
): Promise<LiveSiteCounts> {
  await connection();
  await ensureDbReady();
  const { rows } = await query<{
    publications: number;
    programs: number;
    projects: number;
    models: number;
    people: number;
    highlights: number;
    training: number;
  }>(
    `SELECT
       (SELECT COUNT(*)::int FROM publications WHERE is_published = TRUE) AS publications,
       (SELECT COUNT(*)::int FROM research_programs WHERE is_published = TRUE) AS programs,
       (SELECT COUNT(*)::int FROM projects WHERE is_published = TRUE) AS projects,
       (SELECT COUNT(*)::int FROM model_library_items WHERE is_published = TRUE) AS models,
       (SELECT COUNT(*)::int FROM people WHERE is_published = TRUE AND LOWER(name) NOT LIKE '%partner%') AS people,
       (SELECT COUNT(*)::int FROM highlights WHERE is_published = TRUE) AS highlights,
       (SELECT COUNT(*)::int FROM training_items WHERE is_published = TRUE) AS training`
  );
  const row = rows[0];
  const yearStr =
    (lastUpdatedOverride && /^\d{4}/.test(lastUpdatedOverride)
      ? lastUpdatedOverride.slice(0, 4)
      : String(new Date().getFullYear()));

  return {
    publications: Number(row?.publications ?? 0),
    programs: Number(row?.programs ?? 0),
    projects: Number(row?.projects ?? 0),
    models: Number(row?.models ?? 0),
    people: Number(row?.people ?? 0),
    highlights: Number(row?.highlights ?? 0),
    training: Number(row?.training ?? 0),
    updatedYear: yearStr,
  };
}

export async function getSiteShellData(): Promise<{
  global: GlobalSettings;
  highlights_config: HighlightsConfig;
  highlights_nav: { en: string; tr: string };
  latest_highlight: HighlightItem | null;
  last_updated: string;
  course_categories: Array<{ category: string; count: number }>;
}> {
  await connection();
  const [data, catRes] = await Promise.all([
    getSiteSettings(),
    query<{ category: string; count: number }>(
      `SELECT COALESCE(NULLIF(TRIM(category), ''), 'Courses') AS category,
              COUNT(*)::int AS count
       FROM course_packages
       WHERE is_published = TRUE AND is_listed = TRUE
       GROUP BY 1
       ORDER BY MIN(sort_order) ASC, 1 ASC`
    ).catch(() => ({ rows: [] as Array<{ category: string; count: number }> })),
  ]);
  return {
    global: data.global,
    highlights_config: data.highlights_config,
    highlights_nav: {
      en: data.pages_meta.highlights?.title_en || "Highlights",
      tr: data.pages_meta.highlights?.title_tr || "Gündem",
    },
    latest_highlight: data.latest_highlight,
    last_updated: data.last_updated,
    course_categories: catRes.rows.map((r) => ({
      category: String(r.category || "Courses"),
      count: Number(r.count || 0),
    })),
  };
}

export async function getPublicSiteData(): Promise<FullSiteData> {
  await connection();
  return getSiteSettings();
}

export async function getResearchPrograms(includeUnpublished = false): Promise<ResearchProgram[]> {
  await connection();
  await ensureDbReady();
  const where = includeUnpublished ? "" : "WHERE is_published = TRUE";
  const { rows } = await query<ResearchProgram>(
    `SELECT * FROM research_programs ${where} ORDER BY sort_order ASC, id ASC`
  );
  return rows;
}

export async function getProjects(includeUnpublished = false): Promise<ProjectItem[]> {
  await connection();
  await ensureDbReady();
  const where = includeUnpublished ? "" : "WHERE is_published = TRUE";
  const { rows } = await query<ProjectItem>(
    `SELECT * FROM projects ${where} ORDER BY sort_order ASC, id ASC`
  );
  return rows;
}

export async function getModelLibraryItems(includeUnpublished = false): Promise<ModelLibraryItem[]> {
  await connection();
  await ensureDbReady();
  const where = includeUnpublished ? "" : "WHERE is_published = TRUE";
  const { rows } = await query<ModelLibraryItem>(
    `SELECT * FROM model_library_items ${where} ORDER BY sort_order ASC, id ASC`
  );
  return rows;
}

export async function getPublications(includeUnpublished = false): Promise<PublicationItem[]> {
  await connection();
  await ensureDbReady();
  const where = includeUnpublished ? "" : "WHERE is_published = TRUE";
  const { rows } = await query<PublicationItem>(
    `SELECT * FROM publications ${where} ORDER BY year DESC, sort_order ASC, id ASC`
  );
  return rows;
}

export async function getPublicationById(
  id: number,
  includeUnpublished = false
): Promise<PublicationItem | null> {
  await connection();
  await ensureDbReady();
  const pubClause = includeUnpublished ? "" : "AND is_published = TRUE";
  const { rows } = await query<PublicationItem>(
    `SELECT * FROM publications WHERE id = $1 ${pubClause} LIMIT 1`,
    [id]
  );
  return rows[0] ?? null;
}

export async function getPeople(includeUnpublished = false): Promise<PersonItem[]> {
  await connection();
  await ensureDbReady();
  const where = includeUnpublished ? "" : "WHERE is_published = TRUE";
  const { rows } = await query<PersonItem>(
    `SELECT * FROM people ${where} ORDER BY sort_order ASC, id ASC`
  );
  return rows;
}

export async function getTrainingItems(includeUnpublished = false): Promise<TrainingItem[]> {
  await connection();
  await ensureDbReady();
  const where = includeUnpublished ? "" : "WHERE is_published = TRUE";
  const { rows } = await query<TrainingItem>(
    `SELECT * FROM training_items ${where} ORDER BY sort_order ASC, id ASC`
  );
  return rows;
}

export async function getHighlights(includeUnpublished = false): Promise<HighlightItem[]> {
  await connection();
  await ensureDbReady();
  const where = includeUnpublished ? "" : "WHERE is_published = TRUE";
  const { rows } = await query<HighlightItem>(
    `SELECT * FROM highlights ${where}
     ORDER BY is_featured DESC,
              (date_iso ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$') DESC,
              date_iso DESC,
              year DESC,
              sort_order ASC,
              id DESC`
  );
  return rows;
}

export async function getHighlightById(
  id: number,
  includeUnpublished = false
): Promise<HighlightItem | null> {
  await connection();
  await ensureDbReady();
  const pubClause = includeUnpublished ? "" : "AND is_published = TRUE";
  const { rows } = await query<HighlightItem>(
    `SELECT * FROM highlights WHERE id = $1 ${pubClause} LIMIT 1`,
    [id]
  );
  return rows[0] ?? null;
}

export async function getMediaAssets(): Promise<MediaAssetMeta[]> {
  await ensureDbReady();
  const { rows } = await query<MediaAssetMeta>(
    `SELECT id, filename, mime_type, size_bytes, created_at::text
     FROM media_assets
     ORDER BY id DESC`
  );
  return rows;
}

export async function getContactMessages(): Promise<ContactMessage[]> {
  await connection();
  await ensureDbReady();
  const { rows } = await query<ContactMessage>(
    `SELECT id, name, email, organization, topic, message, status, created_at::text
     FROM contact_messages
     ORDER BY id DESC`
  );
  return rows;
}
