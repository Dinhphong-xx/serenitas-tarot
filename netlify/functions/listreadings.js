// listReadings — owner-only list of recorded readings, newest first.
// Returns the same row shape the artifact's admin page uses: all fields,
// cards parsed from cards_json, createdAt as an ISO string.
import { getDb, isAdmin, parseCardsJson, isoFromMs } from "../shared/db.js";
import { withJson, reqStr, reqInt } from "../shared/http.js";

export const handler = withJson(async (args) => {
  const email = reqStr(args.email, 200, "email");
  const code = reqStr(args.code, 100, "code");
  const limit =
    args.limit === undefined
      ? 100
      : reqInt(args.limit, 1, 200, "limit");
  if (!(await isAdmin(email, code))) return { ok: false, readings: [] };

  const db = getDb();
  const res = await db.execute({
    sql: "SELECT * FROM readings ORDER BY id DESC LIMIT ?",
    args: [limit],
  });
  return {
    ok: true,
    readings: res.rows.map((r) => ({
      id: r.id,
      readerName: r.reader_name,
      dob: r.dob,
      email: r.email,
      zodiacVi: r.zodiac_vi,
      zodiacEn: r.zodiac_en,
      topic: r.topic,
      question: r.question,
      partnerName: r.partner_name,
      spread: r.spread,
      lang: r.lang,
      cards: parseCardsJson(r.cards_json),
      thankYouStatus: r.thank_you_status,
      feedbackStars: r.feedback_stars ?? 0,
      feedbackText: r.feedback_text ?? "",
      createdAt: isoFromMs(r.created_at),
    })),
  };
});
