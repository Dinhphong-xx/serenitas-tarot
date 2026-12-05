// saveReading — Netlify Function version of the artifact's saveReading.
// Inserts the reading into Turso, then sends the thank-you mail inline over
// Gmail SMTP (~1-3s, inside the 10s free Function limit). If the mail fails,
// the row stays 'pending' so the admin resend action can retry it.
// Returns {id, thankYouQueued}. The client must NOT blindly retry this call
// on a timeout: the row is inserted before the mail is sent, so a retry
// would create a duplicate reading.
import { getDb } from "../shared/db.js";
import {
  withJson,
  reqStr,
  optStr,
  reqEnum,
  reqInt,
  TOPICS,
  SPREADS,
  LANGS,
} from "../shared/http.js";
import { sendThankYou } from "../shared/email.js";

export const handler = withJson(async (args) => {
  const readerName = reqStr(
    typeof args.readerName === "string" ? args.readerName.trim() : args.readerName,
    120,
    "readerName"
  );
  const dob = reqStr(args.dob, 10, "dob");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dob)) throw new Error("invalid-dob");
  const email = optStr(
    typeof args.email === "string" ? args.email.trim() : args.email,
    200,
    ""
  );
  const zodiacVi = optStr(args.zodiacVi, 60, "");
  const zodiacEn = optStr(args.zodiacEn, 60, "");
  const topic = reqEnum(args.topic, TOPICS, "topic");
  const question = optStr(args.question, 1000, "");
  const partnerName = optStr(args.partnerName, 120, "");
  const spread = reqEnum(args.spread, SPREADS, "spread");
  const lang = args.lang === undefined ? "vi" : reqEnum(args.lang, LANGS, "lang");
  const cards = args.cards;
  if (!Array.isArray(cards) || cards.length < 1 || cards.length > 10)
    throw new Error("invalid-cards");
  for (const c of cards) {
    // EXACT source (server/src/actions.ts): cardId is a STRING of length
    // 1-64 — `cardId: z.string().min(1).max(64)` — no numeric range, no
    // 1-78 deck check. The 78-card deck size is enforced only by the
    // client's draw logic, not by this validator. Do NOT "fix" this to
    // a numeric 1-78 range without a separately approved change.
    if (
      typeof c.cardId !== "string" ||
      c.cardId.length < 1 ||
      c.cardId.length > 64
    )
      throw new Error("invalid-cardId");
    reqStr(c.positionVi, 120, "positionVi");
    reqStr(c.positionEn, 120, "positionEn");
    if (typeof c.reversed !== "boolean") throw new Error("invalid-reversed");
  }

  const db = getDb();
  const createdAt = Date.now();
  const thankYouStatus = email ? "pending" : "none";
  const res = await db.execute({
    sql: `INSERT INTO readings
      (reader_name, dob, email, zodiac_vi, zodiac_en, topic, question,
       partner_name, spread, lang, cards_json, thank_you_status, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [
      readerName, dob, email, zodiacVi, zodiacEn, topic, question,
      partnerName, spread, lang, JSON.stringify(cards), thankYouStatus, createdAt,
    ],
  });
  const id = Number(res.lastInsertRowid);

  let thankYouQueued = false;
  if (email) {
    thankYouQueued = true;
    try {
      await sendThankYou({ to: email, readerName, lang });
      await db.execute({
        sql: "UPDATE readings SET thank_you_status = 'sent' WHERE id = ?",
        args: [id],
      });
    } catch (err) {
      console.error("thank-you send failed for reading", id, err);
      // Row stays 'pending' — the admin resend action covers it.
    }
  }
  return { id, thankYouQueued };
});
