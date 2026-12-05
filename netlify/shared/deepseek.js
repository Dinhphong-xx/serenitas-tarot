// Shared DeepSeek client for the Netlify Functions.
// Model verified 2026-11-20 on the official DeepSeek docs: `deepseek-flash`
// (DeepSeek-V4.1-Flash-1017) is current; peak $0.30 in / $1.20 out per 1M
// tokens, off-peak half. Env var (set in Netlify, never in code): DEEPSEEK_API_KEY.
//
// The free Netlify Function limit is 10 seconds, so every call is kept small
// (one card, or one synthesis) and aborts at 9s. The client calls the
// per-card function for each drawn card, then the synthesis function once,
// and shows the complete deep reading all at once — as the site does today.
const API_URL = "https://api.deepseek.com/chat/completions";

export async function deepseekJson({ system, user, maxTokens = 800 }) {
  const key = process.env.DEEPSEEK_API_KEY;
  if (!key) throw new Error("DEEPSEEK_API_KEY is not set");
  const started = Date.now();
  let lastErr = new Error("DeepSeek call failed");
  for (let attempt = 1; attempt <= 2; attempt++) {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model: "deepseek-flash",
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
        response_format: { type: "json_object" },
        temperature: 0.8,
        max_tokens: maxTokens,
        // deepseek-flash defaults to THINKING mode; in thinking mode the
        // model's thinking text is not JSON, so with response_format
        // json_object the API replaces it with spaces and the content comes
        // back empty (DeepSeek docs, Chat Completions API, response_format).
        // The reading needs direct JSON output, so thinking is disabled.
        thinking: { type: "disabled" },
      }),
      // Stay inside the 10s free Function limit.
      signal: AbortSignal.timeout(9000),
    });
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      lastErr = new Error(`DeepSeek ${res.status}: ${text.slice(0, 300)}`);
      // 4xx errors will not heal on retry; 5xx/429 might.
      if (res.status < 500 && res.status !== 429) throw lastErr;
    } else {
      const data = await res.json();
      const content = (data?.choices?.[0]?.message?.content ?? "").trim();
      if (content) {
        try {
          return JSON.parse(content);
        } catch (e) {
          lastErr = e;
          console.error("DeepSeek unparseable content:", content.slice(0, 300));
        }
      } else {
        lastErr = new Error("DeepSeek returned empty content");
        console.error(
          "DeepSeek empty content, finish_reason:",
          data?.choices?.[0]?.finish_reason
        );
      }
    }
    // One retry for transient/empty failures, only if time remains inside
    // the 10s free Function limit.
    if (attempt === 1 && Date.now() - started < 5000) continue;
    break;
  }
  throw lastErr;
}
