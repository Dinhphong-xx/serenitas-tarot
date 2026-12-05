// generateSynthesis — the woven synthesis + personal conclusion of the deep
// reading (split design for the 10s free Function limit). The client calls
// generateCard once per drawn card, then this once, and shows the complete
// reading all at once.
// Input: {readerName, topicLabel, question, partnerName, lang,
//   perCard: [{cardName, position, reversed, heart, advice}]}
// Output: {synthesis, conclusion} — synthesis 5-7 sentences weaving the
// cards (Elemental Dignities + repetition patterns where visible),
// conclusion 4-6 sentences, personal, addressing the reader by name.
//
// EXACT PROMPT — fixed 2026-11-20 from the artifact's generateReading
// (server/src/actions.ts, via inspection). The source has NO separate system
// prompt: it builds ONE single prompt string (lines joined with "\n").
// The lines below reproduce that template verbatim for the synthesis part
// (opener, reader/topic/question/partner, cards with their heart/advice,
// language line, "Then write:" synthesis/conclusion instructions, tone
// rules). The ONLY non-source addition is the JSON-only instruction in
// `system`, which is a transport necessity (the artifact passed a
// structured-output schema instead); it carries the verbatim
// response-schema .describe() strings as field guidance.
import { withJson, reqStr, optStr, reqEnum, LANGS } from "../shared/http.js";
import { deepseekJson } from "../shared/deepseek.js";

export const handler = withJson(async (args) => {
  const readerName = reqStr(args.readerName, 120, "readerName");
  const topicLabel = reqStr(args.topicLabel, 120, "topicLabel");
  const question = optStr(args.question, 1000, "");
  const partnerName = optStr(args.partnerName, 120, "");
  const lang = reqEnum(args.lang, LANGS, "lang");
  const perCard = args.perCard;
  if (!Array.isArray(perCard) || perCard.length < 1 || perCard.length > 10)
    throw new Error("invalid-perCard");
  const vi = lang === "vi";

  const system = [
    'Return JSON only, exactly: {"synthesis": string, "conclusion": string}.',
    "synthesis: 5-7 sentences opening with ONE bold headline sentence that answers the reader's question directly and specifically (a concrete timeframe and the key person or condition the cards point to), then weaving all the cards into one honest story about the reader's situation.",
    "conclusion: 4-6 sentences: an honest, kind conclusion with one or two concrete next steps and a gentle closing line.",
  ].join(" ");

  // Verbatim template from generateReading, for the synthesis part.
  // Each card is listed with the heart/advice already written for it.
  const cardLines = perCard
    .map(
      (c, i) =>
        `${i + 1}. Position: ${String(c.position ?? "")} — Card: ${String(c.cardName ?? "")} (${c.reversed ? "reversed" : "upright"})\n` +
        `   heart: ${String(c.heart ?? "")}\n` +
        `   advice: ${String(c.advice ?? "")}`
    )
    .join("\n");
  const user = [
    `You are the reader of Serenitas Tarot — a warm, perceptive tarot reader known for readings that feel personally true, never generic.`,
    ``,
    `Reader's name: ${readerName}`,
    `Topic: ${topicLabel}`,
    question.trim()
      ? `Their question, in their own words: "${question.trim()}"`
      : `They left no written question — read what the cards themselves raise for this topic.`,
    partnerName.trim() ? `The person on their mind: ${partnerName.trim()}` : ``,
    ``,
    `Cards drawn, in order:`,
    cardLines,
    ``,
    `Write the whole reading in ${vi ? "Vietnamese" : "English"}, addressing the reader directly${vi ? ' as "bạn"' : ""} and using their name once or twice, naturally.`,
    ``,
    `Then write:`,
    `- synthesis: 5-7 sentences. Open with ONE bold headline sentence that answers their question directly and specifically — name something concrete: a number of years or months AND the key person, event or condition the cards point to (for example: "in 8 years, through marrying someone your age"). Do not hedge the headline into vagueness. Then weave all the cards into one honest story — where this person has been, where they stand now, and what is quietly shifting. Connect the cards to each other; do not just repeat the per-card texts.`,
    `- conclusion: 4-6 sentences closing the reading: the truest thing the spread says, one or two concrete next steps, and a gentle, memorable final line.`,
    ``,
    `Tone rules: warm and truthful, like a wise friend who knows them well. Answer the question directly — never dodge it with general encouragement. State the opening headline plainly and specifically, as what the cards say; the rest of the reading keeps the "cards suggest" voice and never promises a guaranteed outcome. No horoscope filler, no repeated clichés, no empty mysticism. Every sentence must earn its place by being about THIS reader, THIS question, THESE cards.`,
  ].join("\n");

  const out = await deepseekJson({ system, user, maxTokens: 1200 });
  return {
    synthesis: typeof out?.synthesis === "string" ? out.synthesis : "",
    conclusion: typeof out?.conclusion === "string" ? out.conclusion : "",
  };
});
