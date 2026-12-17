import { connection } from "next/server";
import { query } from "./client";
import { ensureDbReady } from "./init";
import {
  SEED_ABOUT,
  SEED_GLOBAL,
  SEED_HOME,
  SEED_PAGES_META,
} from "./seed-data";
import type {
  AboutSettings,
  ContactMessage,
  FullSiteData,
  GlobalSettings,
  HighlightItem,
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

  const latestRes = await query<HighlightItem>(
    `SELECT * FROM highlights
     WHERE is_published = TRUE AND section_slug = 'recent'
     ORDER BY (date_iso ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$') DESC, date_iso DESC, sort_order ASC, id DESC
     LIMIT 1`
  );
  const latest = latestRes.rows[0] ?? null;

  return {
    global: globalSettings,
    home: homeSettings,
    about: aboutSettings,
    pages_meta: pagesMeta,
    latest_highlight: latest,
    last_updated: latest?.date_iso || "2025-12-31",
  };
}

export async function getSiteShellData(): Promise<{
  global: GlobalSettings;
  latest_highlight: HighlightItem | null;
  last_updated: string;
}> {
  await connection();
  const data = await getSiteSettings();
  return {
    global: data.global,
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
    `SELECT * FROM highlights ${where} ORDER BY sort_order ASC, date_iso DESC, id DESC`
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
