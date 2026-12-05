// resendThankYou — NEW admin action (did not exist in the artifact).
// Lets the owner re-send the thank-you mail for a reading stuck at 'pending'
// (or 'failed') — e.g. reading id 6 — from the Admin page. Admin-only.
// On success the row becomes 'sent'; on failure it becomes 'failed'
// (a further resend can still be tried). Never touches a row with no email.
import { getDb, isAdmin } from "../shared/db.js";
import { withJson, reqStr, reqInt } from "../shared/http.js";
import { sendThankYou } from "../shared/email.js";

export const handler = withJson(async (args) => {
  const email = reqStr(args.email, 200, "email");
  const code = reqStr(args.code, 100, "code");
  const readingId = reqInt(args.readingId, 1, Number.MAX_SAFE_INTEGER, "readingId");
  if (!(await isAdmin(email, code))) return { ok: false, error: "not-admin" };

  const db = getDb();
  const res = await db.execute({
    sql: "SELECT * FROM readings WHERE id = ?",
    args: [readingId],
  });
  if (res.rows.length === 0) return { ok: false, error: "not-found" };
  const row = res.rows[0];
  if (!row.email || row.thank_you_status === "none")
    return { ok: false, error: "no-email" };

  try {
    await sendThankYou({
      to: row.email,
      readerName: row.reader_name,
      lang: row.lang || "vi",
    });
    await db.execute({
      sql: "UPDATE readings SET thank_you_status = 'sent' WHERE id = ?",
      args: [readingId],
    });
    return { ok: true, status: "sent" };
  } catch (err) {
    console.error("resend thank-you failed for reading", readingId, err);
    await db.execute({
      sql: "UPDATE readings SET thank_you_status = 'failed' WHERE id = ?",
      args: [readingId],
    });
    return { ok: false, error: "send-failed", status: "failed" };
  }
});
