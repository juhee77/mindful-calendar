export const SQLITE_DB_NAME = "maumgyeol.db";

export const SQLITE_SCHEMA_SQL = `
PRAGMA journal_mode = WAL;

CREATE TABLE IF NOT EXISTS mood_entries (
  date_key TEXT PRIMARY KEY NOT NULL,
  mood TEXT NOT NULL,
  tags_json TEXT NOT NULL,
  good_thing TEXT NOT NULL DEFAULT '',
  memo TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS comfort_items (
  id TEXT PRIMARY KEY NOT NULL,
  type TEXT NOT NULL,
  text TEXT NOT NULL,
  date_key TEXT NOT NULL DEFAULT '',
  favorite INTEGER NOT NULL DEFAULT 0,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS period_starts (
  date_key TEXT PRIMARY KEY NOT NULL
);

CREATE TABLE IF NOT EXISTS app_meta (
  meta_key TEXT PRIMARY KEY NOT NULL,
  value_json TEXT NOT NULL
);
`;
