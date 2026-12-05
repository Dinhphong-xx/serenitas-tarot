// markThankYouSent — records the thank-you mail outcome for a reading.
// Kept for parity with the artifact (its background mail task called this).
// No auth check in the original; same here. The Netlify mail senders
// (savereading / resendthankyou) update the status directly instead.
import { getDb } from "../shared/db.js";
import { withJson, reqInt, reqEnum } from "../shared/http.js";

export const handler = withJson(async (args) => {
  const readingId = reqInt(args.readingId, 1, Number.MAX_SAFE_INTEGER, "readingId");
  const status = reqEnum(args.status, ["sent", "failed"], "status");
  const db = getDb();
  await db.execute({
    sql: "UPDATE readings SET thank_you_status = ? WHERE id = ?",
    args: [status, readingId],
  });
  return { ok: true };
});
