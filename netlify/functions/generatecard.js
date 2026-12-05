// generateCard — ONE card of the deep reading (split design for the 10s free
// Function limit). The artifact's generateReading called the platform AI once
// with a 240s timeout; here the client calls this once per drawn card, then
// generateSynthesis once, and shows the complete reading all at once.
// Input: {readerName, topicLabel, question, partnerName, lang, card:
//   {cardName, position, reversed, keywords, meaning}}
// Output: {heart, advice} — heart 3-5 sentences, advice 3-4 sentences.
//
// EXACT PROMPT — fixed 2026-11-20 from the artifact's generateReading
// (server/src/actions.ts, via inspection). The source has NO separate system
// prompt and NO DeepSeek-specific call: it builds ONE single prompt string
// (lines joined with "\n") and passes it to the platform inference call.
// The lines below reproduce that template verbatim for this one card
// (opener, reader/topic/question/partner, card line, language line,
// heart/advice instructions, tone rules). The ONLY non-source addition is
// the JSON-only instruction in `system`, which is a transport necessity
// (the artifact passed a structured-output schema instead); it carries the
// verbatim response-schema .describe() strings as field guidance.
import { withJson, reqStr, optStr, reqEnum, LANGS } from "../shared/http.js";
import { deepseekJson } from "../shared/deepseek.js";

export const handler = withJson(async (args) => {
  const readerName = reqStr(args.readerName, 120, "readerName");
  const topicLabel = reqStr(args.topicLabel, 120, "topicLabel");
  const question = optStr(args.question, 1000, "");
  const partnerName = optStr(args.partnerName, 120, "");
  const lang = reqEnum(args.lang, LANGS, "lang");
  const card = args.card || {};
  const cardName = reqStr(card.cardName, 120, "cardName");
  const position = reqStr(card.position, 120, "position");
  const reversed = card.reversed === true;
  const keywords = optStr(card.keywords, 400, "");
  const meaning = optStr(card.meaning, 1500, "");
  const vi = lang === "vi";

  const system = [
    'Return JSON only, exactly: {"heart": string, "advice": string}.',
    "heart: A heartfelt paragraph (3-5 sentences) answering what this card says about the reader's question, grounded in this card and its position.",
    "advice: Warm, concrete, doable advice (3-4 sentences) drawn from this card and tied to the reader's question — specific steps, not generic encouragement.",
  ].join(" ");

  // Verbatim template from generateReading, for this one card.
  const cardLine =
    `1. Position: ${position} — Card: ${cardName} (${reversed ? "reversed" : "upright"})\n` +
    `   Keywords: ${keywords}\n` +
    `   Established meaning: ${meaning}`;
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
    cardLine,
    ``,
    `Write the whole reading in ${vi ? "Vietnamese" : "English"}, addressing the reader directly${vi ? ' as "bạn"' : ""} and using their name once or twice, naturally.`,
    ``,
    `For EACH card, in the same order, write two things:`,
    `- heart: a heartfelt paragraph of 3-5 sentences that answers what this card says about THEIR QUESTION — the specific situation, person, obstacle or opportunity it points to. If the question asks WHEN something will happen, say what timing or conditions this card points to (as a possibility, not a promise). Make them feel seen, not flattered.`,
    `- advice: 3-4 sentences of longer, honest, concrete advice from this card, tied to their question: what to do, what to stop doing, what to say or decide, in small doable steps for the coming days. Name real actions. No vague comfort like "everything will be fine".`,
    ``,
    `Tone rules: warm and truthful, like a wise friend who knows them well. Answer the question directly — never dodge it with general encouragement. You may give conditional timing ("the cards point to the next few months IF…") but never promise a certain date or outcome. No horoscope filler, no repeated clichés, no empty mysticism. Every sentence must earn its place by being about THIS reader, THIS question, THESE cards.`,
  ].join("\n");

  const out = await deepseekJson({ system, user, maxTokens: 900 });
  return {
    heart: typeof out?.heart === "string" ? out.heart : "",
    advice: typeof out?.advice === "string" ? out.advice : "",
  };
});
