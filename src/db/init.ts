import { query } from "./client";
import { runSchema } from "./schema";
import {
  SEED_ABOUT,
  SEED_GLOBAL,
  SEED_HIGHLIGHTS,
  SEED_HOME,
  SEED_MODEL_LIBRARY,
  SEED_PAGES_META,
  SEED_PEOPLE,
  SEED_PROGRAMS,
  SEED_PROJECTS,
  SEED_PUBLICATIONS,
  SEED_TRAINING,
} from "./seed-data";
import { hashPassword } from "@/lib/auth";
import {
  defaultHighlightCover,
  defaultModelCover,
  defaultProgramCover,
  defaultProjectCover,
  defaultPublicationCover,
  defaultTrainingCover,
} from "@/lib/default-covers";

const globalForInit = globalThis as unknown as {
  __dbInitPromise?: Promise<void>;
};

async function seedSettings(): Promise<void> {
  const settingsEntries: Array<[string, unknown]> = [
    ["global", SEED_GLOBAL],
    ["home", SEED_HOME],
    ["about", SEED_ABOUT],
    ["pages_meta", SEED_PAGES_META],
  ];

  for (const [key, value] of settingsEntries) {
    await query(
      `INSERT INTO site_settings (key, value)
       VALUES ($1, $2::jsonb)
       ON CONFLICT (key) DO NOTHING`,
      [key, JSON.stringify(value)]
    );
  }
}

async function seedAdminUser(): Promise<void> {
  const username = (process.env.ADMIN_USERNAME || "admin").trim();
  const { rows } = await query<{ count: string }>(
    "SELECT COUNT(*)::text AS count FROM admin_users"
  );
  if (Number(rows[0]?.count || 0) === 0) {
    const password = process.env.ADMIN_PASSWORD || "origemus2026";
    const passwordHash = hashPassword(password);
    await query(
      `INSERT INTO admin_users (username, password_hash, full_name, role, is_active)
       VALUES ($1, $2, 'Super Admin', 'super_admin', TRUE)
       ON CONFLICT (username) DO NOTHING`,
      [username, passwordHash]
    );
  } else {
    // Ensure the primary/env super admin account always retains super_admin role
    await query(
      `UPDATE admin_users
       SET role = 'super_admin', is_active = TRUE
       WHERE LOWER(username) = LOWER($1) AND role <> 'super_admin'`,
      [username]
    );
  }
}

async function seedCollections(): Promise<void> {
  // Research Programs
  const progCount = await query<{ count: string }>(
    "SELECT COUNT(*)::text AS count FROM research_programs"
  );
  if (Number(progCount.rows[0]?.count || 0) === 0) {
    for (const item of SEED_PROGRAMS) {
      await query(
        `INSERT INTO research_programs
          (slug, title_en, title_tr, description_en, description_tr, tags, related_links, cover_image, sort_order, is_published)
         VALUES ($1,$2,$3,$4,$5,$6::jsonb,$7::jsonb,$8,$9,$10)`,
        [
          item.slug,
          item.title_en,
          item.title_tr,
          item.description_en,
          item.description_tr,
          JSON.stringify(item.tags),
          JSON.stringify(item.related_links),
          item.cover_image || defaultProgramCover(item.slug),
          item.sort_order,
          item.is_published,
        ]
      );
    }
  }

  // Projects
  const projCount = await query<{ count: string }>(
    "SELECT COUNT(*)::text AS count FROM projects"
  );
  if (Number(projCount.rows[0]?.count || 0) === 0) {
    for (const item of SEED_PROJECTS) {
      await query(
        `INSERT INTO projects
          (category_slug, category_en, category_tr, title_en, title_tr, summary_en, summary_tr, status, links, cover_image, sort_order, is_published)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb,$10,$11,$12)`,
        [
          item.category_slug,
          item.category_en,
          item.category_tr,
          item.title_en,
          item.title_tr,
          item.summary_en,
          item.summary_tr,
          item.status,
          JSON.stringify(item.links),
          item.cover_image || defaultProjectCover(item.category_slug),
          item.sort_order,
          item.is_published,
        ]
      );
    }
  }

  // Model Library
  const mlCount = await query<{ count: string }>(
    "SELECT COUNT(*)::text AS count FROM model_library_items"
  );
  if (Number(mlCount.rows[0]?.count || 0) === 0) {
    for (const item of SEED_MODEL_LIBRARY) {
      await query(
        `INSERT INTO model_library_items
          (section_slug, section_en, section_tr, item_kind, title_en, title_tr, description_en, description_tr, outputs_en, outputs_tr, cover_image, sort_order, is_published)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`,
        [
          item.section_slug,
          item.section_en,
          item.section_tr,
          item.item_kind,
          item.title_en,
          item.title_tr,
          item.description_en,
          item.description_tr,
          item.outputs_en,
          item.outputs_tr,
          item.cover_image || defaultModelCover(item.section_slug),
          item.sort_order,
          item.is_published,
        ]
      );
    }
  }

  // Publications
  const pubCount = await query<{ count: string }>(
    "SELECT COUNT(*)::text AS count FROM publications"
  );
  if (Number(pubCount.rows[0]?.count || 0) === 0) {
    for (const item of SEED_PUBLICATIONS) {
      await query(
        `INSERT INTO publications
          (anchor_id, year, pub_type, category_en, category_tr, citation_en, citation_tr, badges, focus_tags, links, note_en, note_tr, cover_image, sort_order, is_published)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9::jsonb,$10::jsonb,$11,$12,$13,$14,$15)`,
        [
          item.anchor_id,
          item.year,
          item.pub_type,
          item.category_en,
          item.category_tr,
          item.citation_en,
          item.citation_tr,
          JSON.stringify(item.badges),
          JSON.stringify(item.focus_tags),
          JSON.stringify(item.links),
          item.note_en,
          item.note_tr,
          item.cover_image || defaultPublicationCover(item.pub_type, item.citation_en),
          item.sort_order,
          item.is_published,
        ]
      );
    }
  }

  // People
  const peopleCount = await query<{ count: string }>(
    "SELECT COUNT(*)::text AS count FROM people"
  );
  if (Number(peopleCount.rows[0]?.count || 0) === 0) {
    for (const item of SEED_PEOPLE) {
      await query(
        `INSERT INTO people
          (group_slug, name, display_name_en, display_name_tr, role_en, role_tr, affiliation_en, affiliation_tr, bio_en, bio_tr, secondary_bio_en, secondary_bio_tr, keywords_en, keywords_tr, image_url, links, sort_order, is_published)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16::jsonb,$17,$18)`,
        [
          item.group_slug,
          item.name,
          item.display_name_en,
          item.display_name_tr,
          item.role_en,
          item.role_tr,
          item.affiliation_en,
          item.affiliation_tr,
          item.bio_en,
          item.bio_tr,
          item.secondary_bio_en,
          item.secondary_bio_tr,
          item.keywords_en,
          item.keywords_tr,
          item.image_url,
          JSON.stringify(item.links),
          item.sort_order,
          item.is_published,
        ]
      );
    }
  }

  // Training & Consulting
  const trainCount = await query<{ count: string }>(
    "SELECT COUNT(*)::text AS count FROM training_items"
  );
  if (Number(trainCount.rows[0]?.count || 0) === 0) {
    for (const item of SEED_TRAINING) {
      await query(
        `INSERT INTO training_items
          (section_slug, section_en, section_tr, section_meta_en, section_meta_tr, title_en, title_tr, description_en, description_tr, bullets, badges, tags, note_en, note_tr, cover_image, sort_order, is_published)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10::jsonb,$11::jsonb,$12::jsonb,$13,$14,$15,$16,$17)`,
        [
          item.section_slug,
          item.section_en,
          item.section_tr,
          item.section_meta_en,
          item.section_meta_tr,
          item.title_en,
          item.title_tr,
          item.description_en,
          item.description_tr,
          JSON.stringify(item.bullets),
          JSON.stringify(item.badges),
          JSON.stringify(item.tags),
          item.note_en,
          item.note_tr,
          item.cover_image || defaultTrainingCover(item.section_slug),
          item.sort_order,
          item.is_published,
        ]
      );
    }
  }

  // Highlights
  const hlCount = await query<{ count: string }>(
    "SELECT COUNT(*)::text AS count FROM highlights"
  );
  if (Number(hlCount.rows[0]?.count || 0) === 0) {
    for (const item of SEED_HIGHLIGHTS) {
      await query(
        `INSERT INTO highlights
          (section_slug, category, year, date_iso, date_display, title_en, title_tr, summary_en, summary_tr, authors, tags, links, cover_image, is_featured, sort_order, is_published)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11::jsonb,$12::jsonb,$13,$14,$15,$16)`,
        [
          item.section_slug,
          item.category,
          item.year,
          item.date_iso,
          item.date_display,
          item.title_en,
          item.title_tr,
          item.summary_en,
          item.summary_tr,
          item.authors,
          JSON.stringify(item.tags),
          JSON.stringify(item.links),
          item.cover_image || defaultHighlightCover(item.category, item.title_en),
          item.is_featured,
          item.sort_order,
          item.is_published,
        ]
      );
    }
  }
}

async function backfillCovers(): Promise<void> {
  const progs = await query<{ id: number; slug: string }>(
    "SELECT id, slug FROM research_programs WHERE cover_image = ''"
  );
  for (const row of progs.rows) {
    await query("UPDATE research_programs SET cover_image = $1 WHERE id = $2", [
      defaultProgramCover(row.slug),
      row.id,
    ]);
  }

  const projs = await query<{ id: number; category_slug: string }>(
    "SELECT id, category_slug FROM projects WHERE cover_image = ''"
  );
  for (const row of projs.rows) {
    await query("UPDATE projects SET cover_image = $1 WHERE id = $2", [
      defaultProjectCover(row.category_slug),
      row.id,
    ]);
  }

  const models = await query<{ id: number; section_slug: string }>(
    "SELECT id, section_slug FROM model_library_items WHERE cover_image = ''"
  );
  for (const row of models.rows) {
    await query(
      "UPDATE model_library_items SET cover_image = $1 WHERE id = $2",
      [defaultModelCover(row.section_slug), row.id]
    );
  }

  const pubs = await query<{ id: number; pub_type: string; citation_en: string }>(
    "SELECT id, pub_type, citation_en FROM publications WHERE cover_image = ''"
  );
  for (const row of pubs.rows) {
    await query("UPDATE publications SET cover_image = $1 WHERE id = $2", [
      defaultPublicationCover(row.pub_type, row.citation_en),
      row.id,
    ]);
  }

  const trains = await query<{ id: number; section_slug: string }>(
    "SELECT id, section_slug FROM training_items WHERE cover_image = ''"
  );
  for (const row of trains.rows) {
    await query("UPDATE training_items SET cover_image = $1 WHERE id = $2", [
      defaultTrainingCover(row.section_slug),
      row.id,
    ]);
  }

  const hls = await query<{ id: number; category: string; title_en: string }>(
    "SELECT id, category, title_en FROM highlights WHERE cover_image = ''"
  );
  for (const row of hls.rows) {
    await query("UPDATE highlights SET cover_image = $1 WHERE id = $2", [
      defaultHighlightCover(row.category, row.title_en),
      row.id,
    ]);
  }
}

export async function ensureDbReady(): Promise<void> {
  if (!globalForInit.__dbInitPromise) {
    globalForInit.__dbInitPromise = (async () => {
      await runSchema();
      await seedSettings();
      await seedAdminUser();
      await seedCollections();
      await backfillCovers();
      // Clean up legacy broken portrait path if present
      await query(
        "UPDATE people SET image_url = '' WHERE image_url = '/img/people/n-sarioglu.jpg'"
      );
    })().catch((err) => {
      globalForInit.__dbInitPromise = undefined;
      throw err;
    });
  }
  return globalForInit.__dbInitPromise;
}
