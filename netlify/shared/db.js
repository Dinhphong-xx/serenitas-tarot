// Shared Turso (libSQL) access for the Netlify Functions.
// Env vars (set in Netlify, never in code): TURSO_DATABASE_URL, TURSO_AUTH_TOKEN.
import { createClient } from "@libsql/client";
import { createHash } from "node:crypto";

let client = null;

export function getDb() {
  if (!client) {
    const url = process.env.TURSO_DATABASE_URL;
    const authToken = process.env.TURSO_AUTH_TOKEN;
    if (!url) throw new Error("TURSO_DATABASE_URL is not set");
    client = createClient({ url, authToken });
  }
  return client;
}

export function hashCode(code) {
  return createHash("sha256").update(String(code)).digest("hex");
}

// Mirrors the artifact's isAdmin(): owner email (lowercased) + SHA-256(code) match
// against the single admin_config row (id = 1). The code itself is never stored.
export async function isAdmin(email, code) {
  const db = getDb();
  const res = await db.execute(
    "SELECT owner_email, code_hash FROM admin_config WHERE id = 1"
  );
  if (res.rows.length === 0) return false;
  const row = res.rows[0];
  return (
    String(row.owner_email) === String(email).toLowerCase() &&
    String(row.code_hash) === hashCode(code)
  );
}

export function parseCardsJson(cardsJson) {
  try {
    const v = JSON.parse(cardsJson);
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

export function isoFromMs(ms) {
  return new Date(Number(ms)).toISOString();
}
