-- 0002_readings_and_admin_config.sql
-- Reuse of the artifact's Drizzle migration 0002 (SQLite DDL — applies unchanged to Turso/libSQL).
-- The legacy 0001 scaffold table (entries) is NOT recreated: it was dropped by 0002 itself.
-- Run once against a fresh Turso database, then 0003, then import the readings backup.
-- NOTE: do NOT re-run these against data that already has the feedback columns.

DROP TABLE IF EXISTS entries;

CREATE TABLE readings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  reader_name TEXT NOT NULL,
  dob TEXT NOT NULL,
  email TEXT NOT NULL DEFAULT '',
  zodiac_vi TEXT NOT NULL DEFAULT '',
  zodiac_en TEXT NOT NULL DEFAULT '',
  topic TEXT NOT NULL,
  question TEXT NOT NULL DEFAULT '',
  partner_name TEXT NOT NULL DEFAULT '',
  spread TEXT NOT NULL,
  lang TEXT DEFAULT 'vi',
  cards_json TEXT NOT NULL,
  thank_you_status TEXT DEFAULT 'none',
  created_at INTEGER NOT NULL
);

CREATE TABLE admin_config (
  id INTEGER PRIMARY KEY,
  owner_email TEXT NOT NULL,
  code_hash TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
