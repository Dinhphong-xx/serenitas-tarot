# Serenitas Tarot

Vietnamese + English online tarot reading web app — "Huyền nguyệt khai tâm, bài khai vận mệnh."

Live: https://serenitas-tarot.netlify.app

## Structure

- `client/` — React + TypeScript + Vite frontend
- `netlify/functions/` — Netlify serverless functions (card reading, synthesis, save reading, feedback)
- `netlify/shared/` — shared helpers
- `db/migrations/` — Turso (libSQL) migrations
- `extracted/` — source text extracted during development

## Deploy

Deploys to Netlify from this folder (`netlify.toml`). Secrets (DeepSeek API key, Turso credentials) are set as Netlify environment variables and are never committed to this repository.

## Notes

- Binary media assets (images, music, fonts) and build output (`dist/`, `node_modules/`, `.netlify/`) are not stored in this repository.
