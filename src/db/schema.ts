import { execRaw } from "./client";

export const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS site_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS research_programs (
  id SERIAL PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  title_en TEXT NOT NULL,
  title_tr TEXT NOT NULL,
  description_en TEXT NOT NULL,
  description_tr TEXT NOT NULL,
  tags JSONB NOT NULL DEFAULT '[]'::jsonb,
  related_links JSONB NOT NULL DEFAULT '[]'::jsonb,
  cover_image TEXT NOT NULL DEFAULT '',
  sort_order INT NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS projects (
  id SERIAL PRIMARY KEY,
  category_slug TEXT NOT NULL,
  category_en TEXT NOT NULL,
  category_tr TEXT NOT NULL,
  title_en TEXT NOT NULL,
  title_tr TEXT NOT NULL,
  summary_en TEXT NOT NULL,
  summary_tr TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'In progress',
  links JSONB NOT NULL DEFAULT '[]'::jsonb,
  cover_image TEXT NOT NULL DEFAULT '',
  sort_order INT NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS model_library_items (
  id SERIAL PRIMARY KEY,
  section_slug TEXT NOT NULL,
  section_en TEXT NOT NULL,
  section_tr TEXT NOT NULL,
  item_kind TEXT NOT NULL DEFAULT 'card',
  title_en TEXT NOT NULL,
  title_tr TEXT NOT NULL,
  description_en TEXT NOT NULL,
  description_tr TEXT NOT NULL,
  outputs_en TEXT NOT NULL DEFAULT '',
  outputs_tr TEXT NOT NULL DEFAULT '',
  cover_image TEXT NOT NULL DEFAULT '',
  sort_order INT NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS publications (
  id SERIAL PRIMARY KEY,
  anchor_id TEXT NOT NULL DEFAULT '',
  year INT NOT NULL,
  pub_type TEXT NOT NULL,
  category_en TEXT NOT NULL,
  category_tr TEXT NOT NULL,
  citation_en TEXT NOT NULL,
  citation_tr TEXT NOT NULL,
  badges JSONB NOT NULL DEFAULT '[]'::jsonb,
  focus_tags JSONB NOT NULL DEFAULT '[]'::jsonb,
  links JSONB NOT NULL DEFAULT '[]'::jsonb,
  note_en TEXT NOT NULL DEFAULT '',
  note_tr TEXT NOT NULL DEFAULT '',
  cover_image TEXT NOT NULL DEFAULT '',
  sort_order INT NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS people (
  id SERIAL PRIMARY KEY,
  group_slug TEXT NOT NULL,
  name TEXT NOT NULL,
  display_name_en TEXT NOT NULL,
  display_name_tr TEXT NOT NULL,
  role_en TEXT NOT NULL,
  role_tr TEXT NOT NULL,
  affiliation_en TEXT NOT NULL,
  affiliation_tr TEXT NOT NULL,
  bio_en TEXT NOT NULL,
  bio_tr TEXT NOT NULL,
  secondary_bio_en TEXT NOT NULL DEFAULT '',
  secondary_bio_tr TEXT NOT NULL DEFAULT '',
  keywords_en TEXT NOT NULL DEFAULT '',
  keywords_tr TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL DEFAULT '',
  links JSONB NOT NULL DEFAULT '[]'::jsonb,
  cover_image TEXT NOT NULL DEFAULT '',
  sort_order INT NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS training_items (
  id SERIAL PRIMARY KEY,
  section_slug TEXT NOT NULL,
  section_en TEXT NOT NULL,
  section_tr TEXT NOT NULL,
  section_meta_en TEXT NOT NULL DEFAULT '',
  section_meta_tr TEXT NOT NULL DEFAULT '',
  title_en TEXT NOT NULL,
  title_tr TEXT NOT NULL,
  description_en TEXT NOT NULL DEFAULT '',
  description_tr TEXT NOT NULL DEFAULT '',
  bullets JSONB NOT NULL DEFAULT '[]'::jsonb,
  badges JSONB NOT NULL DEFAULT '[]'::jsonb,
  tags JSONB NOT NULL DEFAULT '[]'::jsonb,
  note_en TEXT NOT NULL DEFAULT '',
  note_tr TEXT NOT NULL DEFAULT '',
  cover_image TEXT NOT NULL DEFAULT '',
  sort_order INT NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS highlights (
  id SERIAL PRIMARY KEY,
  section_slug TEXT NOT NULL,
  category TEXT NOT NULL,
  year INT NOT NULL,
  date_iso TEXT NOT NULL DEFAULT '',
  date_display TEXT NOT NULL DEFAULT '',
  title_en TEXT NOT NULL,
  title_tr TEXT NOT NULL,
  summary_en TEXT NOT NULL,
  summary_tr TEXT NOT NULL,
  authors TEXT NOT NULL DEFAULT '',
  tags JSONB NOT NULL DEFAULT '[]'::jsonb,
  links JSONB NOT NULL DEFAULT '[]'::jsonb,
  cover_image TEXT NOT NULL DEFAULT '',
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INT NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS media_assets (
  id SERIAL PRIMARY KEY,
  filename TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  size_bytes INT NOT NULL,
  data BYTEA NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS contact_messages (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  organization TEXT NOT NULL DEFAULT '',
  topic TEXT NOT NULL DEFAULT '',
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS admin_users (
  id SERIAL PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  full_name TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL DEFAULT 'editor',
  permissions JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE admin_users ADD COLUMN IF NOT EXISTS full_name TEXT NOT NULL DEFAULT '';
ALTER TABLE admin_users ADD COLUMN IF NOT EXISTS email TEXT NOT NULL DEFAULT '';
ALTER TABLE admin_users ADD COLUMN IF NOT EXISTS role TEXT NOT NULL DEFAULT 'editor';
ALTER TABLE admin_users ADD COLUMN IF NOT EXISTS permissions JSONB NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE admin_users ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE admin_users ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

ALTER TABLE research_programs ADD COLUMN IF NOT EXISTS cover_image TEXT NOT NULL DEFAULT '';
ALTER TABLE projects ADD COLUMN IF NOT EXISTS cover_image TEXT NOT NULL DEFAULT '';
ALTER TABLE model_library_items ADD COLUMN IF NOT EXISTS cover_image TEXT NOT NULL DEFAULT '';
ALTER TABLE publications ADD COLUMN IF NOT EXISTS cover_image TEXT NOT NULL DEFAULT '';
ALTER TABLE publications ADD COLUMN IF NOT EXISTS author_ids JSONB NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE people ADD COLUMN IF NOT EXISTS cover_image TEXT NOT NULL DEFAULT '';
ALTER TABLE training_items ADD COLUMN IF NOT EXISTS cover_image TEXT NOT NULL DEFAULT '';
ALTER TABLE highlights ADD COLUMN IF NOT EXISTS cover_image TEXT NOT NULL DEFAULT '';

CREATE TABLE IF NOT EXISTS analytics_visits (
  id SERIAL PRIMARY KEY,
  session_id TEXT NOT NULL,
  visitor_id TEXT NOT NULL,
  path TEXT NOT NULL,
  referrer TEXT NOT NULL DEFAULT '',
  country_code TEXT NOT NULL DEFAULT '',
  country_name TEXT NOT NULL DEFAULT '',
  region TEXT NOT NULL DEFAULT '',
  city TEXT NOT NULL DEFAULT '',
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  device_type TEXT NOT NULL DEFAULT 'desktop',
  browser TEXT NOT NULL DEFAULT '',
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  duration_seconds INT NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_analytics_visits_started_at ON analytics_visits (started_at DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_visits_session_id ON analytics_visits (session_id);
CREATE INDEX IF NOT EXISTS idx_analytics_visits_country ON analytics_visits (country_code);

CREATE TABLE IF NOT EXISTS course_packages (
  id SERIAL PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  course_code TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'Courses',
  title_en TEXT NOT NULL,
  title_tr TEXT NOT NULL,
  description_en TEXT NOT NULL DEFAULT '',
  description_tr TEXT NOT NULL DEFAULT '',
  term_en TEXT NOT NULL DEFAULT '',
  term_tr TEXT NOT NULL DEFAULT '',
  cover_image TEXT NOT NULL DEFAULT '',
  entry_file TEXT NOT NULL DEFAULT 'index.html',
  source_zip_name TEXT NOT NULL DEFAULT '',
  file_count INT NOT NULL DEFAULT 0,
  total_bytes INT NOT NULL DEFAULT 0,
  validation_report JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  is_listed BOOLEAN NOT NULL DEFAULT TRUE,
  members_only BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE course_packages ADD COLUMN IF NOT EXISTS cover_image TEXT NOT NULL DEFAULT '';
ALTER TABLE course_packages ADD COLUMN IF NOT EXISTS members_only BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE course_packages ADD COLUMN IF NOT EXISTS category TEXT NOT NULL DEFAULT 'Courses';

CREATE TABLE IF NOT EXISTS course_package_files (
  id SERIAL PRIMARY KEY,
  package_id INT NOT NULL REFERENCES course_packages(id) ON DELETE CASCADE,
  file_path TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  size_bytes INT NOT NULL,
  data BYTEA NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(package_id, file_path)
);

CREATE INDEX IF NOT EXISTS idx_course_package_files_pkg_path
  ON course_package_files (package_id, file_path);

CREATE TABLE IF NOT EXISTS uploaded_media (
  filename TEXT PRIMARY KEY,
  mime_type TEXT NOT NULL,
  size_bytes INT NOT NULL,
  data BYTEA NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS site_members (
  id SERIAL PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  affiliation TEXT NOT NULL DEFAULT '',
  title_role TEXT NOT NULL DEFAULT '',
  bio TEXT NOT NULL DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS member_password_resets (
  id SERIAL PRIMARY KEY,
  member_id INT NOT NULL REFERENCES site_members(id) ON DELETE CASCADE,
  token_hash TEXT UNIQUE NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
`;

export async function runSchema(): Promise<void> {
  await execRaw(SCHEMA_SQL);
}
