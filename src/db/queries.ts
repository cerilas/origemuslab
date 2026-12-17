import { connection } from "next/server";
import { query } from "./client";
import { ensureDbReady } from "./init";
import {
  SEED_ABOUT,
  SEED_GLOBAL,
  SEED_HIGHLIGHTS_CONFIG,
  SEED_HOME,
  SEED_PAGES_META,
} from "./seed-data";
import type {
  AboutSettings,
  ContactMessage,
  FullSiteData,
  GlobalSettings,
  HighlightItem,
  HighlightsConfig,
  HomeSettings,
  MediaAssetMeta,
  ModelLibraryItem,
  PagesMetaSettings,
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
  const aboutSettings = {
    ...SEED_ABOUT,
    ...((map.get("about") as Partial<AboutSettings>) || {}),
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
    latest_highlight: latest,
    last_updated: lastUpdated,
  };
}

export async function getSiteShellData(): Promise<{
  global: GlobalSettings;
  highlights_config: HighlightsConfig;
  highlights_nav: { en: string; tr: string };
  latest_highlight: HighlightItem | null;
  last_updated: string;
}> {
  await connection();
  const data = await getSiteSettings();
  return {
    global: data.global,
    highlights_config: data.highlights_config,
    highlights_nav: {
      en: data.pages_meta.highlights?.title_en || "Highlights",
      tr: data.pages_meta.highlights?.title_tr || "Gündem",
    },
    latest_highlight: data.latest_highlight,
    last_updated: data.last_updated,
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
