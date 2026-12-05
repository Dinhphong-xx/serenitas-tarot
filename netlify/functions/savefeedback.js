// saveFeedback — guest feedback from the thanks page (stars 1-5 + text).
// No auth check (same as the artifact). Attaches to the reading id returned
// by saveReading.
import { getDb } from "../shared/db.js";
import { withJson, reqInt, optStr } from "../shared/http.js";

export const handler = withJson(async (args) => {
  const readingId = reqInt(args.readingId, 1, Number.MAX_SAFE_INTEGER, "readingId");
  const stars = reqInt(args.stars, 1, 5, "stars");
  const text = optStr(args.text, 1000, "").trim();
  const db = getDb();
  await db.execute({
    sql: "UPDATE readings SET feedback_stars = ?, feedback_text = ? WHERE id = ?",
    args: [stars, text, readingId],
  });
  return { ok: true };
});
