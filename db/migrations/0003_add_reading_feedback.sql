-- 0003_add_reading_feedback.sql
-- Reuse of the artifact's Drizzle migration 0003 (SQLite DDL — applies unchanged to Turso/libSQL).
-- Adds the guest-feedback columns used by the thanks page (stars 1-5 + text <= 1000).

ALTER TABLE readings ADD COLUMN feedback_stars INTEGER DEFAULT 0 NOT NULL;
ALTER TABLE readings ADD COLUMN feedback_text TEXT DEFAULT '' NOT NULL;
