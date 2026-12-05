// Shared Gmail SMTP thank-you mail for the Netlify Functions.
// Replaces the artifact's Hatch Gmail-CLI background task.
// Env vars (set in Netlify, never in code): GMAIL_USER, GMAIL_APP_PASSWORD.
// The banner is bundled via netlify.toml `included_files` and embedded inline
// as CID serenitas-thank-you, exactly as the artifact did.
//
// EXACT COPY — fixed 2026-11-20 from the artifact's saveReading
// (server/src/actions.ts, via inspection): subjects, plain bodies and the
// HTML derivation below are verbatim from the approved source. Do not reword.
import nodemailer from "nodemailer";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

let transporter = null;
function getTransporter() {
  if (!transporter) {
    const user = process.env.GMAIL_USER;
    // App Passwords are shown grouped with spaces ("xxxx xxxx xxxx xxxx");
    // strip all whitespace so the pasted form works with or without spaces.
    const pass = (process.env.GMAIL_APP_PASSWORD || "").replace(/\s+/g, "");
    if (!user || !pass)
      throw new Error("GMAIL_USER / GMAIL_APP_PASSWORD are not set");
    transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: { user, pass },
    });
  }
  return transporter;
}

// The banner can live in a few places at runtime depending on how Netlify
// bundles included_files; try each candidate and send without the image
// (text-only) rather than failing the whole mail if it is missing.
//
// BUG fixed 2026-11-21: the old code computed the function's own folder
// with `path.dirname(fileURLToPath(import.meta.url))`. Locally (real ESM)
// that works, but Netlify bundles the function to CJS, where
// `import.meta.url` is undefined — fileURLToPath(undefined) threw
// ERR_INVALID_ARG_TYPE and killed EVERY thank-you mail (reading 11,
// 00:45). So: never touch import.meta.url here; use __dirname (present in
// the CJS bundle) plus LAMBDA_TASK_ROOT / cwd, all guarded.
async function loadBanner() {
  const candidates = [];
  const roots = [
    // Bundled (CJS) runtime: the function's own folder.
    typeof __dirname !== "undefined" ? __dirname : null,
    process.env.LAMBDA_TASK_ROOT,
    process.cwd(),
  ].filter(Boolean);
  for (const root of roots) {
    candidates.push(path.join(root, "assets", "thank-you-banner.jpg"));
    candidates.push(path.join(root, "thank-you-banner.jpg"));
    candidates.push(
      path.join(root, "netlify", "functions", "assets", "thank-you-banner.jpg")
    );
    candidates.push(
      path.join(root, "..", "..", "assets", "thank-you-banner.jpg")
    );
  }
  for (const p of candidates) {
    try {
      const buf = await readFile(p);
      return { buffer: buf, path: p };
    } catch {
      // try next candidate
    }
  }
  console.warn("thank-you banner not found in any candidate path");
  return null;
}

export const SUBJECTS = {
  vi: "Cảm ơn bạn đã ghé Serenitas Tarot",
  en: "Thank you for visiting Serenitas Tarot",
};

// Exact plain bodies from the artifact's saveReading (template literals
// with ${name} placeholder). The HTML body is derived from these, paragraph
// for paragraph — the ONLY addition is the banner image on top.
export function thankYouPlain({ readerName, lang }) {
  const name = readerName || (lang === "vi" ? "bạn" : "friend");
  if (lang === "en") {
    return `Dear ${name},

Thank you for taking the time to visit Serenitas Tarot and listen to what the cards wanted to say today.

May those messages stay with you in the days ahead — whether through a hard decision, a lingering worry, or simply an evening in need of comfort.

Until your next reading.

Warmly,
Serenitas Tarot`;
  }
  return `Chào ${name},

Cảm ơn bạn đã dành thời gian ghé Serenitas Tarot và lắng nghe những gì các lá bài muốn nói hôm nay.

Mong rằng những lời nhắn ấy sẽ đồng hành cùng bạn trong những ngày tới — dù là một quyết định khó, một nỗi băn khoăn, hay chỉ là một buổi tối cần được an ủi.

Hẹn gặp lại bạn ở lần rút bài sau.

Thân mến,
Serenitas Tarot`;
}

export function thankYouHtml({ readerName, lang }) {
  const plainBody = thankYouPlain({ readerName, lang });
  const paragraphs = plainBody
    .split("\n\n")
    .map((p) => p.replace(/\n/g, "<br>"));
  const lastIdx = paragraphs.length - 1;
  const rows = paragraphs
    .map((p, i) => {
      const style =
        i === 0
          ? "margin:0 0 16px;font-family:Georgia,'Times New Roman',serif;font-size:19px;color:#e7ce7a;"
          : i === lastIdx
            ? "margin:22px 0 0;font-family:Georgia,'Times New Roman',serif;font-size:16px;line-height:1.65;color:#c9a227;"
            : "margin:0 0 16px;font-family:Georgia,'Times New Roman',serif;font-size:16px;line-height:1.65;color:#f6f0df;";
      return `<tr><td style="padding:0 6px;"><p style="${style}">${p}</p></td></tr>`;
    })
    .join("");
  return `<!DOCTYPE html><html><body style="margin:0;padding:0;background-color:#1e0b3d;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#1e0b3d;"><tr><td align="center" style="padding:28px 12px 36px;"><table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;"><tr><td style="padding:0 0 26px;"><img src="cid:serenitas-thank-you" alt="Thank You — Serenitas Tarot" width="600" style="display:block;width:100%;max-width:600px;height:auto;border:0;border-radius:10px;"></td></tr>${rows}</table></td></tr></table></body></html>`;
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Sends the thank-you mail. Returns true when Gmail accepted it.
export async function sendThankYou({ to, readerName, lang }) {
  const banner = await loadBanner();
  const attachments = banner
    ? [
        {
          filename: "thank-you-banner.jpg",
          content: banner.buffer,
          cid: "serenitas-thank-you",
        },
      ]
    : [];
  await getTransporter().sendMail({
    from: `"Serenitas Tarot" <${process.env.GMAIL_USER}>`,
    to,
    subject: SUBJECTS[lang] || SUBJECTS.vi,
    text: thankYouPlain({ readerName, lang }),
    html: thankYouHtml({ readerName, lang }),
    attachments,
  });
  return true;
}
