import { query } from "@/db/client";
import { ensureDbReady } from "@/db/init";
import { touchSiteLastUpdated } from "@/db/queries";

export type CollectionKey =
  | "programs"
  | "projects"
  | "models"
  | "publications"
  | "people"
  | "training"
  | "highlights";

interface ColumnSpec {
  name: string;
  type: "string" | "int" | "bool" | "json";
  defaultValue?: unknown;
}

interface CollectionConfig {
  table: string;
  orderBy: string;
  columns: ColumnSpec[];
}

export const COLLECTION_CONFIGS: Record<CollectionKey, CollectionConfig> = {
  programs: {
    table: "research_programs",
    orderBy: "sort_order ASC, id ASC",
    columns: [
      { name: "slug", type: "string", defaultValue: "" },
      { name: "title_en", type: "string", defaultValue: "" },
      { name: "title_tr", type: "string", defaultValue: "" },
      { name: "description_en", type: "string", defaultValue: "" },
      { name: "description_tr", type: "string", defaultValue: "" },
      { name: "tags", type: "json", defaultValue: [] },
      { name: "related_links", type: "json", defaultValue: [] },
      { name: "cover_image", type: "string", defaultValue: "" },
      { name: "sort_order", type: "int", defaultValue: 0 },
      { name: "is_published", type: "bool", defaultValue: true },
    ],
  },
  projects: {
    table: "projects",
    orderBy: "sort_order ASC, id ASC",
    columns: [
      { name: "category_slug", type: "string", defaultValue: "uav" },
      { name: "category_en", type: "string", defaultValue: "UAV Coordination" },
      { name: "category_tr", type: "string", defaultValue: "UAV Koordinasyonu" },
      { name: "title_en", type: "string", defaultValue: "" },
      { name: "title_tr", type: "string", defaultValue: "" },
      { name: "summary_en", type: "string", defaultValue: "" },
      { name: "summary_tr", type: "string", defaultValue: "" },
      { name: "status", type: "string", defaultValue: "In progress" },
      { name: "links", type: "json", defaultValue: [] },
      { name: "cover_image", type: "string", defaultValue: "" },
      { name: "sort_order", type: "int", defaultValue: 0 },
      { name: "is_published", type: "bool", defaultValue: true },
    ],
  },
  models: {
    table: "model_library_items",
    orderBy: "sort_order ASC, id ASC",
    columns: [
      { name: "section_slug", type: "string", defaultValue: "game" },
      { name: "section_en", type: "string", defaultValue: "Game theory" },
      { name: "section_tr", type: "string", defaultValue: "Oyun teorisi" },
      { name: "item_kind", type: "string", defaultValue: "card" },
      { name: "title_en", type: "string", defaultValue: "" },
      { name: "title_tr", type: "string", defaultValue: "" },
      { name: "description_en", type: "string", defaultValue: "" },
      { name: "description_tr", type: "string", defaultValue: "" },
      { name: "outputs_en", type: "string", defaultValue: "" },
      { name: "outputs_tr", type: "string", defaultValue: "" },
      { name: "cover_image", type: "string", defaultValue: "" },
      { name: "sort_order", type: "int", defaultValue: 0 },
      { name: "is_published", type: "bool", defaultValue: true },
    ],
  },
  publications: {
    table: "publications",
    orderBy: "year DESC, sort_order ASC, id ASC",
    columns: [
      { name: "anchor_id", type: "string", defaultValue: "" },
      { name: "year", type: "int", defaultValue: 2025 },
      { name: "pub_type", type: "string", defaultValue: "journal" },
      { name: "category_en", type: "string", defaultValue: "Journal Articles" },
      { name: "category_tr", type: "string", defaultValue: "Dergi Makaleleri" },
      { name: "citation_en", type: "string", defaultValue: "" },
      { name: "citation_tr", type: "string", defaultValue: "" },
      { name: "badges", type: "json", defaultValue: [] },
      { name: "focus_tags", type: "json", defaultValue: [] },
      { name: "author_ids", type: "json", defaultValue: [] },
      { name: "links", type: "json", defaultValue: [] },
      { name: "note_en", type: "string", defaultValue: "" },
      { name: "note_tr", type: "string", defaultValue: "" },
      { name: "cover_image", type: "string", defaultValue: "" },
      { name: "sort_order", type: "int", defaultValue: 0 },
      { name: "is_published", type: "bool", defaultValue: true },
    ],
  },
  people: {
    table: "people",
    orderBy: "sort_order ASC, id ASC",
    columns: [
      { name: "group_slug", type: "string", defaultValue: "collaborators" },
      { name: "name", type: "string", defaultValue: "" },
      { name: "display_name_en", type: "string", defaultValue: "" },
      { name: "display_name_tr", type: "string", defaultValue: "" },
      { name: "role_en", type: "string", defaultValue: "" },
      { name: "role_tr", type: "string", defaultValue: "" },
      { name: "affiliation_en", type: "string", defaultValue: "" },
      { name: "affiliation_tr", type: "string", defaultValue: "" },
      { name: "bio_en", type: "string", defaultValue: "" },
      { name: "bio_tr", type: "string", defaultValue: "" },
      { name: "secondary_bio_en", type: "string", defaultValue: "" },
      { name: "secondary_bio_tr", type: "string", defaultValue: "" },
      { name: "keywords_en", type: "string", defaultValue: "" },
      { name: "keywords_tr", type: "string", defaultValue: "" },
      { name: "image_url", type: "string", defaultValue: "" },
      { name: "links", type: "json", defaultValue: [] },
      { name: "cover_image", type: "string", defaultValue: "" },
      { name: "sort_order", type: "int", defaultValue: 0 },
      { name: "is_published", type: "bool", defaultValue: true },
    ],
  },
  training: {
    table: "training_items",
    orderBy: "sort_order ASC, id ASC",
    columns: [
      { name: "section_slug", type: "string", defaultValue: "training" },
      { name: "section_en", type: "string", defaultValue: "Training Programs" },
      { name: "section_tr", type: "string", defaultValue: "Eğitim Programları" },
      { name: "section_meta_en", type: "string", defaultValue: "" },
      { name: "section_meta_tr", type: "string", defaultValue: "" },
      { name: "title_en", type: "string", defaultValue: "" },
      { name: "title_tr", type: "string", defaultValue: "" },
      { name: "description_en", type: "string", defaultValue: "" },
      { name: "description_tr", type: "string", defaultValue: "" },
      { name: "bullets", type: "json", defaultValue: [] },
      { name: "badges", type: "json", defaultValue: [] },
      { name: "tags", type: "json", defaultValue: [] },
      { name: "note_en", type: "string", defaultValue: "" },
      { name: "note_tr", type: "string", defaultValue: "" },
      { name: "cover_image", type: "string", defaultValue: "" },
      { name: "sort_order", type: "int", defaultValue: 0 },
      { name: "is_published", type: "bool", defaultValue: true },
    ],
  },
  highlights: {
    table: "highlights",
    orderBy:
      "is_featured DESC, (date_iso ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$') DESC, date_iso DESC, year DESC, sort_order ASC, id DESC",
    columns: [
      { name: "section_slug", type: "string", defaultValue: "recent" },
      { name: "category", type: "string", defaultValue: "announcement" },
      { name: "year", type: "int", defaultValue: 2026 },
      { name: "date_iso", type: "string", defaultValue: "" },
      { name: "date_display", type: "string", defaultValue: "" },
      { name: "title_en", type: "string", defaultValue: "" },
      { name: "title_tr", type: "string", defaultValue: "" },
      { name: "summary_en", type: "string", defaultValue: "" },
      { name: "summary_tr", type: "string", defaultValue: "" },
      { name: "authors", type: "string", defaultValue: "" },
      { name: "tags", type: "json", defaultValue: [] },
      { name: "links", type: "json", defaultValue: [] },
      { name: "cover_image", type: "string", defaultValue: "" },
      { name: "is_featured", type: "bool", defaultValue: false },
      { name: "sort_order", type: "int", defaultValue: 0 },
      { name: "is_published", type: "bool", defaultValue: true },
    ],
  },
};

export function isCollectionKey(value: string): value is CollectionKey {
  return Object.hasOwn(COLLECTION_CONFIGS, value);
}

function coerceValue(spec: ColumnSpec, raw: unknown): unknown {
  const val = raw === undefined ? spec.defaultValue : raw;
  switch (spec.type) {
    case "int": {
      const n = Number(val);
      return Number.isFinite(n) ? Math.trunc(n) : Number(spec.defaultValue ?? 0);
    }
    case "bool":
      return Boolean(val);
    case "json":
      return JSON.stringify(val ?? spec.defaultValue ?? []);
    case "string":
    default:
      return String(val ?? spec.defaultValue ?? "");
  }
}

export async function listCollection(key: CollectionKey) {
  await ensureDbReady();
  const cfg = COLLECTION_CONFIGS[key];
  const { rows } = await query(
    `SELECT * FROM ${cfg.table} ORDER BY ${cfg.orderBy}`
  );
  return rows;
}

export async function createCollectionItem(
  key: CollectionKey,
  payload: Record<string, unknown>
) {
  await ensureDbReady();
  const cfg = COLLECTION_CONFIGS[key];
  const cols = cfg.columns;
  const colNames = cols.map((c) => c.name).join(", ");
  const placeholders = cols
    .map((c, idx) => (c.type === "json" ? `$${idx + 1}::jsonb` : `$${idx + 1}`))
    .join(", ");
  const values = cols.map((c) => coerceValue(c, payload[c.name]));

  const { rows } = await query(
    `INSERT INTO ${cfg.table} (${colNames}) VALUES (${placeholders}) RETURNING *`,
    values
  );
  await touchSiteLastUpdated();
  return rows[0];
}

export async function updateCollectionItem(
  key: CollectionKey,
  id: number,
  payload: Record<string, unknown>
) {
  await ensureDbReady();
  const cfg = COLLECTION_CONFIGS[key];
  const cols = cfg.columns;
  const assignments = cols
    .map((c, idx) =>
      c.type === "json"
        ? `${c.name} = $${idx + 1}::jsonb`
        : `${c.name} = $${idx + 1}`
    )
    .concat("updated_at = NOW()");
  const values = cols.map((c) => coerceValue(c, payload[c.name]));
  values.push(id);

  const { rows } = await query(
    `UPDATE ${cfg.table} SET ${assignments.join(", ")} WHERE id = $${cols.length + 1} RETURNING *`,
    values
  );
  if (rows[0]) {
    await touchSiteLastUpdated();
  }
  return rows[0] ?? null;
}

export async function deleteCollectionItem(key: CollectionKey, id: number) {
  await ensureDbReady();
  const cfg = COLLECTION_CONFIGS[key];
  const { rowCount } = await query(`DELETE FROM ${cfg.table} WHERE id = $1`, [
    id,
  ]);
  const deleted = (rowCount ?? 0) > 0;
  if (deleted) {
    await touchSiteLastUpdated();
  }
  return deleted;
}
