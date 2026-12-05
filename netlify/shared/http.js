// Shared HTTP plumbing for the Netlify Functions.
// Each function accepts a POST whose JSON body IS the action's args object
// (the client rewrite calls /.netlify/functions/<name> with fetch).
// This replaces the artifact's createActionClient POST {action, args} to ./actions.

export function json(statusCode, data) {
  return {
    statusCode,
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(data),
  };
}

export function withJson(fn) {
  return async (event) => {
    try {
      if (event.httpMethod !== "POST") {
        return json(405, { ok: false, error: "method-not-allowed" });
      }
      let args = {};
      if (event.body) {
        try {
          args = JSON.parse(event.body);
        } catch {
          return json(400, { ok: false, error: "invalid-json" });
        }
      }
      const out = await fn(args);
      return json(200, out);
    } catch (err) {
      console.error(err);
      return json(500, { ok: false, error: "internal-error" });
    }
  };
}

// Small validators mirroring the artifact's Zod schemas (lengths/enums).
export const TOPICS = ["love", "work", "money", "self", "decisions", "daily"];
export const SPREADS = [
  "one",
  "past-present-future",
  "situation-action-outcome",
  "love",
  "celtic-cross",
];
export const LANGS = ["vi", "en"];

export function reqStr(v, max, name) {
  if (typeof v !== "string" || v.length < 1 || v.length > max)
    throw new Error(`invalid-${name}`);
  return v;
}
export function optStr(v, max, fallback = "") {
  if (v === undefined || v === null) return fallback;
  if (typeof v !== "string" || v.length > max) throw new Error("invalid-string");
  return v;
}
export function reqEnum(v, list, name) {
  if (!list.includes(v)) throw new Error(`invalid-${name}`);
  return v;
}
export function reqInt(v, min, max, name) {
  const n = Number(v);
  if (!Number.isInteger(n) || n < min || n > max) throw new Error(`invalid-${name}`);
  return n;
}
