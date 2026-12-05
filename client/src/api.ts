// Standalone fetch client — replaces the artifact's Hatch SDK action proxy
// (`createActionClient<typeof Actions>()`, which POSTed {action, args} to
// `./actions`). Each method now POSTs its args as JSON to the matching
// Netlify Function at `/.netlify/functions/<name>` and returns the parsed
// JSON response. Method names and arg/return shapes match the artifact's
// actions exactly, so client call sites are unchanged — except
// generateReading, which the artifact served in one 240s call: here it
// fans out to the split functions (one generatecard call per drawn card,
// in parallel, then one generatesynthesis call) and returns the same
// combined shape {perCard, synthesis, conclusion}, so the reading still
// appears all at once. Per-card failures reject the whole call, and the
// caller falls back to the local reading text — as the artifact did when
// its deep reading failed.
import type { Lang, SpreadId, TopicId } from "./data/i18n";

async function callFn<T>(name: string, args: unknown): Promise<T> {
  const res = await fetch(`/.netlify/functions/${name}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(args ?? {}),
  });
  if (!res.ok) throw new Error(`request failed: ${name} (${res.status})`);
  return (await res.json()) as T;
}

export interface DrawnCardInput {
  cardId: string;
  positionVi: string;
  positionEn: string;
  reversed: boolean;
}

export interface SaveReadingRequest {
  readerName: string;
  dob: string;
  email?: string;
  zodiacVi?: string;
  zodiacEn?: string;
  topic: TopicId;
  question?: string;
  partnerName?: string;
  spread: SpreadId;
  lang?: Lang;
  cards: DrawnCardInput[];
}

export interface SaveReadingResponse {
  id: number;
  thankYouQueued: boolean;
}

export interface GenerateCardInput {
  cardName: string;
  position: string;
  reversed: boolean;
  keywords?: string;
  meaning?: string;
}

export interface GenerateReadingRequest {
  readerName: string;
  topicLabel: string;
  question?: string;
  partnerName?: string;
  lang?: Lang;
  cards: GenerateCardInput[];
}

export interface DeepCardText {
  heart: string;
  advice: string;
}

export interface GenerateReadingResponse {
  perCard: DeepCardText[];
  synthesis: string;
  conclusion: string;
}

export interface ReadingRow {
  id: number;
  readerName: string;
  dob: string;
  email: string;
  zodiacVi: string;
  zodiacEn: string;
  topic: string;
  question: string;
  partnerName: string;
  spread: string;
  lang: string;
  cards: DrawnCardInput[];
  thankYouStatus: string;
  feedbackStars: number;
  feedbackText: string;
  createdAt: string;
}

async function generateReading(
  args: GenerateReadingRequest
): Promise<GenerateReadingResponse> {
  const { readerName, topicLabel, question, partnerName, lang, cards } = args;
  const perCard = await Promise.all(
    cards.map((card) =>
      callFn<DeepCardText>("generatecard", {
        readerName,
        topicLabel,
        question,
        partnerName,
        lang,
        card,
      })
    )
  );
  const { synthesis, conclusion } = await callFn<{
    synthesis: string;
    conclusion: string;
  }>("generatesynthesis", {
    readerName,
    topicLabel,
    question,
    partnerName,
    lang,
    perCard: cards.map((card, i) => ({
      cardName: card.cardName,
      position: card.position,
      reversed: card.reversed,
      heart: perCard[i]?.heart ?? "",
      advice: perCard[i]?.advice ?? "",
    })),
  });
  return { perCard, synthesis, conclusion };
}

export const api = {
  saveReading: (args: SaveReadingRequest) =>
    callFn<SaveReadingResponse>("savereading", args),
  generateReading,
  saveFeedback: (args: { readingId: number; stars: number; text?: string }) =>
    callFn<{ ok: boolean }>("savefeedback", args),
  listReadings: (args: { email: string; code: string; limit?: number }) =>
    callFn<{ ok: boolean; readings: ReadingRow[] }>("listreadings", args),
  adminSetup: (args: { email: string; code: string }) =>
    callFn<{ ok: boolean; error?: string }>("adminsetup", args),
  adminVerify: (args: { email: string; code: string }) =>
    callFn<{ ok: boolean }>("adminverify", args),
  // Takes an (empty) args object like every other method, because the
  // artifact's SDK client called api.adminStatus({}); the arg is ignored.
  adminStatus: (_args?: object) =>
    callFn<{ configured: boolean }>("adminstatus", {}),
  markThankYouSent: (args: {
    readingId: number;
    status: "sent" | "failed";
  }) => callFn<{ ok: boolean }>("markthankyousent", args),
  // NEW admin action (no counterpart in the artifact's client): resend the
  // thank-you mail for a reading stuck at 'pending'/'failed'. The AdminStep
  // in App.tsx has no button for it yet — wire one up when App.tsx is copied.
  resendThankYou: (args: { email: string; code: string; readingId: number }) =>
    callFn<{ ok: boolean; status?: string; error?: string }>(
      "resendthankyou",
      args
    ),
};

// Type helpers mirroring the SDK's ApiRequest/ApiResponse re-exports that
// App.tsx imports from "./api" (e.g. ApiResponse<typeof api, "listReadings">
// is the awaited return type of that method; ApiRequest<...> is its arg type).
export type ApiResponse<_TApi, TAction extends keyof typeof api> = Awaited<
  ReturnType<(typeof api)[TAction]>
>;
export type ApiRequest<_TApi, TAction extends keyof typeof api> = Parameters<
  (typeof api)[TAction]
>[0];
