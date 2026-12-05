import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { SafeAreaTopScrim } from "./lib/safe-area";
import { api, type ApiResponse } from "./api";
import {
ALL_CARDS,
CARD_BY_ID,
type TarotCard,
} from "./data/cards";
import {
SPREADS,
TOPICS,
ageFor,
dailySeed,
isValidDate,
t,
todayStr,
zodiacFor,
type Lang,
type SpreadId,
type Topic,
type TopicId,
} from "./data/i18n";
import {
CardBackImg,
FlipCard,
SuitGlyph,
} from "./components/TarotCardView";
import {
installButtonTapSounds,
playFlip,
playShuffle,
startBackgroundMusic,
useSoundMuted,
} from "./lib/sound";
import logo from "./assets/logo.png";
import homeBg from "./assets/home-bg.webp";
import innerBg from "./assets/inner-bg.webp";
import aboutMoon from "./assets/about-moon.webp";
import aboutChart from "./assets/about-chart.webp";
import aboutCalm from "./assets/about-calm.webp";
import tipQr from "./assets/tip-qr.png";

import { FIELDS } from "./lib/fields";

type Step =
  | "home"
  | "profile"
  | "about"
  | "topic"
  | "question"
  | "spread"
  | "draw"
  | "result"
  | "thanks"
  | "admin";

interface ProfileData {
  name: string;
  dob: string; // yyyy-mm-dd
  email: string;
  zodiacVi: string;
  zodiacEn: string;
}

interface DrawnCard {
  card: TarotCard;
  reversed: boolean;
  positionVi: string;
  positionEn: string;
}

const FLOW: Step[] = [
  "profile",
  "about",
  "topic",
  "question",
  "spread",
  "draw",
  "result",
  "thanks",
];

function drawCards(count: number): { card: TarotCard; reversed: boolean }[] {
  const order = ALL_CARDS.map((_, i) => i);
  const buf = new Uint32Array(order.length);
  crypto.getRandomValues(buf);
  for (let i = order.length - 1; i > 0; i--) {
    const j = (buf[i] ?? 0) % (i + 1);
    const tmp = order[i] ?? 0;
    order[i] = order[j] ?? 0;
    order[j] = tmp;
  }
  const rev = new Uint8Array(count);
  crypto.getRandomValues(rev);
  return order.slice(0, count).map((idx, k) => ({
    card: ALL_CARDS[idx] as TarotCard,
    reversed: (rev[k] ?? 0) % 4 === 0,
  }));
}

function cardName(card: TarotCard, lang: Lang): string {
  return lang === "vi" ? card.nameVi : card.nameEn;
}
function cardKeywords(card: TarotCard, reversed: boolean, lang: Lang): string {
  if (lang === "vi") return reversed ? card.revVi : card.upVi;
  return reversed ? card.revEn : card.upEn;
}
function cardMeaning(card: TarotCard, reversed: boolean, lang: Lang): string {
  if (lang === "vi") return reversed ? card.meanRevVi : card.meanUpVi;
  return reversed ? card.meanRevEn : card.meanUpEn;
}
function cardAdvice(card: TarotCard, lang: Lang): string {
  return lang === "vi" ? card.adviceVi : card.adviceEn;
}

function buildSynthesis(
  lang: Lang,
  topic: Topic,
  drawn: DrawnCard[],
): { synthesis: string; conclusion: string } {
  const frame = lang === "vi" ? topic.frameVi : topic.frameEn;
  const reversedCount = drawn.filter((d) => d.reversed).length;
  const majorCount = drawn.filter((d) => d.card.suit === "major").length;
  const parts: string[] = [];

  if (lang === "vi") {
    if (reversedCount === 0)
      parts.push(
        "Năng lượng chung của trải bài đang xuôi chiều — mọi lá đều xuôi, cho thấy dòng chảy hiện tại đang ủng hộ bạn.",
      );
    else if (reversedCount > drawn.length / 2)
      parts.push(
        "Nhiều lá xuất hiện ở chiều ngược — trải bài mời bạn nhìn vào bên trong, xử lý những điều đang bị chặn lại trước khi tiến lên.",
      );
    else
      parts.push(
        "Trải bài có cả lá xuôi và lá ngược — một bức tranh cân bằng giữa thuận lợi và điều cần được chăm sóc thêm.",
      );
    if (drawn.length >= 3 && majorCount >= Math.ceil(drawn.length / 2))
      parts.push(
        "Sự hiện diện mạnh mẽ của các lá Ẩn Chính cho thấy đây không phải chuyện nhỏ — một bài học lớn của cuộc đời đang diễn ra quanh câu hỏi này.",
      );
    for (const d of drawn) {
      parts.push(
        `Tại vị trí ${d.positionVi}, lá ${d.card.nameVi} ${d.reversed ? "ngược" : "xuôi"} nhấn mạnh: ${cardKeywords(d.card, d.reversed, "vi")}.`,
      );
    }
    const focus = drawn[drawn.length - 1] as DrawnCard;
    const conclusion = `${frame}, lời khuyên trọng tâm đến từ lá ${focus.card.nameVi} ở vị trí ${focus.positionVi}: ${cardAdvice(focus.card, "vi")} Hãy mang theo lời nhắn này một cách nhẹ nhàng — bài tarot chỉ đường, còn bước đi là của bạn.`;
    return { synthesis: parts.join(" "), conclusion };
  }

  if (reversedCount === 0)
    parts.push(
      "The spread's overall energy flows with you — every card is upright, a sign the current is in your favour.",
    );
  else if (reversedCount > drawn.length / 2)
    parts.push(
      "Many cards appear reversed — the spread invites you to look inward and tend to what is blocked before pushing ahead.",
    );
  else
    parts.push(
      "The spread mixes upright and reversed cards — a balanced picture of support and of things needing extra care.",
    );
  if (drawn.length >= 3 && majorCount >= Math.ceil(drawn.length / 2))
    parts.push(
      "A strong presence of Major Arcana says this is no small matter — a significant life lesson is unfolding around your question.",
    );
  for (const d of drawn) {
    parts.push(
      `In the ${d.positionEn} position, ${d.card.nameEn} ${d.reversed ? "reversed" : "upright"} emphasises: ${d.reversed ? d.card.revEn : d.card.upEn}.`,
    );
  }
  const focus = drawn[drawn.length - 1] as DrawnCard;
  const conclusion = `${frame}, the key advice comes from ${focus.card.nameEn} in the ${focus.positionEn} position: ${cardAdvice(focus.card, "en")} Carry this message lightly — the cards point the way, but the walking is yours.`;
  return { synthesis: parts.join(" "), conclusion };
}

/* ---------------------------------- chrome --------------------------------- */

function LangToggle({
  lang,
  setLang,
}: {
  lang: Lang;
  setLang: (l: Lang) => void;
}) {
  return (
    <div
      className="flex overflow-hidden rounded-full border"
      style={{ borderColor: "var(--border)" }}
      role="group"
      aria-label="Language / Ngôn ngữ"
    >
      {(["vi", "en"] as Lang[]).map((l) => (
        <button
          key={l}
          type="button"
          aria-pressed={lang === l}
          onClick={() => setLang(l)}
          className="px-3.5 text-sm font-semibold"
          style={
            lang === l
              ? { background: "var(--accent)", color: "var(--color-night)" }
              : { color: "var(--dim)" }
          }
        >
          {l === "vi" ? "VI" : "EN"}
        </button>
      ))}
    </div>
  );
}

function SoundToggle({ lang }: { lang: Lang }) {
  const [muted, toggle] = useSoundMuted();
  const label = muted ? t(lang, "unmuteLabel") : t(lang, "muteLabel");
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      aria-pressed={!muted}
      title={label}
      className="flex items-center justify-center rounded-full border px-2.5"
      style={{ borderColor: "var(--border)", color: muted ? "var(--dim)" : "var(--accent-2)", minHeight: 36 }}
    >
      {muted ? (
        <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
          <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M15.5 9.5l5 5m0-5l-5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
          <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M15.5 9.2a4.2 4.2 0 0 1 0 5.6M18 6.8a7.6 7.6 0 0 1 0 10.4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      )}
      <span className="sr-only">{muted ? t(lang, "soundOffLabel") : t(lang, "soundOnLabel")}</span>
    </button>
  );
}

function TopBar({
  lang,
  setLang,
  onHome,
  onAdmin,
}: {
  lang: Lang;
  setLang: (l: Lang) => void;
  onHome: () => void;
  onAdmin: () => void;
}) {
  return (
    <header className="mx-auto flex w-full max-w-3xl items-center justify-between px-4 pt-4">
      <button
        type="button"
        onClick={onHome}
        className="flex items-center gap-2"
        aria-label="Serenitas Tarot — home"
        style={{ minHeight: 0 }}
      >
        <img src={logo} alt="" className="h-11 w-11 object-contain" />
      </button>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onAdmin}
          className="px-2 text-sm text-[var(--dim)] underline-offset-4 hover:underline"
        >
          {t(lang, "adminLink")}
        </button>
        <SoundToggle lang={lang} />
        <LangToggle lang={lang} setLang={setLang} />
      </div>
    </header>
  );
}

function StepDots({ step }: { step: Step }) {
  const idx = FLOW.indexOf(step);
  if (idx < 0) return null;
  return (
    <div className="flex items-center justify-center gap-2 py-3" aria-hidden="true">
      {FLOW.map((s, i) => (
        <span
          key={s}
          className="h-1.5 rounded-full transition-all"
          style={{
            width: i === idx ? 26 : 10,
            background:
              i <= idx ? "var(--accent)" : "color-mix(in srgb, var(--accent) 25%, transparent)",
          }}
        />
      ))}
    </div>
  );
}

function GoldButton({
  children,
  onClick,
  disabled,
  glitter,
}: {
  children: ReactNode;
  onClick: () => void;
  disabled?: boolean;
  glitter?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`w-full rounded-full px-6 py-3 text-base font-semibold transition-opacity disabled:opacity-40${glitter ? " gold-glitter" : ""}`}
      style={{
        ...(glitter
          ? {}
          : { background: "linear-gradient(135deg, var(--accent-2), var(--accent))" }),
        color: "var(--color-night)",
        minHeight: 48,
      }}
    >
      <span>{children}</span>
    </button>
  );
}

function GhostButton({
  children,
  onClick,
}: {
  children: ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-full px-4 py-2 text-sm text-[var(--dim)] underline-offset-4 hover:underline"
    >
      {children}
    </button>
  );
}

const inputCls =
  "w-full rounded-xl border bg-transparent px-3.5 py-2.5 text-base text-[var(--text)] outline-none focus:ring-2";
const inputStyle = {
  borderColor: "var(--border)",
  background: "color-mix(in srgb, var(--surface) 70%, transparent)",
} as const;

/* --------------------------------- landing --------------------------------- */

function Landing({
  lang,
  onStart,
}: {
  lang: Lang;
  onStart: () => void;
}) {
  const [flipped, setFlipped] = useState(false);
  const daily = useMemo(() => {
    const seed = dailySeed(todayStr());
    const card = ALL_CARDS[seed % ALL_CARDS.length] as TarotCard;
    return { card, reversed: seed % 7 === 0 };
  }, []);
  return (
    <div className="fade-in mx-auto flex w-full max-w-3xl flex-col items-center px-4 pb-10">
      <img
        src={logo}
        alt="Serenitas Tarot"
        className="mt-6 h-44 w-44 object-contain sm:h-56 sm:w-56"
      />
      <h1 className="font-display mt-2 text-center text-3xl font-semibold leading-snug text-[var(--text)] sm:text-4xl">
        {t(lang, "greeting")}
      </h1>
      <p className="font-display mt-3 text-center text-xl italic text-[var(--accent-2)] sm:text-2xl">
        {t(lang, "tagline")}
      </p>

      <div className="relative mt-8 flex items-end justify-center" aria-hidden="true">
        <CardBackImg className="-mr-6 w-20 origin-bottom -rotate-[16deg] translate-y-2 opacity-85 shadow-xl sm:-mr-7 sm:w-24" />
        <CardBackImg className="z-10 w-24 shadow-2xl sm:w-28" />
        <CardBackImg className="-ml-6 w-20 origin-bottom rotate-[16deg] translate-y-2 opacity-85 shadow-xl sm:-ml-7 sm:w-24" />
      </div>

      <div className="mt-10 w-full max-w-xs">
        <GoldButton glitter onClick={onStart}>{t(lang, "start")}</GoldButton>
      </div>

      <section className="mt-12 flex w-full max-w-sm flex-col items-center">
        <h2 className="font-display text-2xl font-semibold text-[var(--accent-2)]">
          {t(lang, "cardOfDay")}
        </h2>
        <div className="mt-4 w-36 sm:w-44">
          <FlipCard
            card={daily.card}
            reversed={daily.reversed}
            lang={lang}
            flipped={flipped}
            onFlip={() => setFlipped(true)}
            label={`${t(lang, "cardOfDay")}: ${cardName(daily.card, lang)}`}
          />
        </div>
        {!flipped ? (
          <p className="mt-3 text-sm text-[var(--dim)]">{t(lang, "tapToReveal")}</p>
        ) : (
          <div className="fade-in mt-4 text-center">
            <p className="font-display text-xl font-semibold">
              {cardName(daily.card, lang)}{" "}
              <span className="text-base font-medium text-[var(--accent-2)]">
                · {daily.reversed ? t(lang, "reversed") : t(lang, "upright")}
              </span>
            </p>
            <p className="mt-1 text-sm text-[var(--dim)]">
              {cardKeywords(daily.card, daily.reversed, lang)}
            </p>
            <p className="mt-2 text-sm leading-relaxed">
              {cardMeaning(daily.card, daily.reversed, lang)}
            </p>
          </div>
        )}
      </section>
    </div>
  );
}

/* --------------------------------- profile --------------------------------- */

function ProfileStep({
  lang,
  initial,
  onDone,
  onBack,
}: {
  lang: Lang;
  initial: ProfileData | null;
  onDone: (p: ProfileData) => void;
  onBack: () => void;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [email, setEmail] = useState(initial?.email ?? "");
  const [day, setDay] = useState(initial ? initial.dob.slice(8, 10).replace(/^0/, "") : "");
  const [month, setMonth] = useState(initial ? initial.dob.slice(5, 7).replace(/^0/, "") : "");
  const [year, setYear] = useState(initial ? initial.dob.slice(0, 4) : "");
  const [error, setError] = useState("");

  const d = parseInt(day, 10);
  const m = parseInt(month, 10);
  const y = parseInt(year, 10);
  const valid = isValidDate(d, m, y);
  const zodiac = valid ? zodiacFor(d, m) : null;
  const age = valid ? ageFor(new Date(y, m - 1, d)) : null;

  function submit() {
    if (!name.trim()) return setError(t(lang, "nameRequired"));
    if (!valid) return setError(t(lang, "dobInvalid"));
    const em = email.trim();
    if (em && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em))
      return setError(t(lang, "emailInvalid"));
    setError("");
    onDone({
      name: name.trim(),
      email: em,
      dob: `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`,
      zodiacVi: zodiac?.vi ?? "",
      zodiacEn: zodiac?.en ?? "",
    });
  }

  return (
    <div className="fade-in mx-auto w-full max-w-xl px-4 pb-10">
      <h2 className="font-display text-3xl font-semibold">{t(lang, "profileTitle")}</h2>
      <p className="mt-1 text-sm text-[var(--dim)]">{t(lang, "profileSub")}</p>

      <div className="mt-6 space-y-5">
        <div>
          <label htmlFor="f-name" className="mb-1.5 block text-sm font-medium">
            {t(lang, "fullName")}
          </label>
          <input
            id="f-name"
            {...FIELDS.saveReading.readerName}
            className={inputCls}
            style={inputStyle}
            placeholder={t(lang, "namePlaceholder")}
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
          />
        </div>

        <div>
          <span className="mb-1.5 block text-sm font-medium">{t(lang, "dob")}</span>
          <div className="grid grid-cols-3 gap-3">
            <input
              aria-label={t(lang, "day")}
              className={inputCls}
              style={inputStyle}
              placeholder={t(lang, "day")}
              inputMode="numeric"
              maxLength={2}
              value={day}
              onChange={(e) => setDay(e.target.value.replace(/\D/g, ""))}
            />
            <input
              aria-label={t(lang, "month")}
              className={inputCls}
              style={inputStyle}
              placeholder={t(lang, "month")}
              inputMode="numeric"
              maxLength={2}
              value={month}
              onChange={(e) => setMonth(e.target.value.replace(/\D/g, ""))}
            />
            <input
              aria-label={t(lang, "year")}
              className={inputCls}
              style={inputStyle}
              placeholder={t(lang, "year")}
              inputMode="numeric"
              maxLength={4}
              value={year}
              onChange={(e) => setYear(e.target.value.replace(/\D/g, ""))}
            />
          </div>
          {valid && zodiac && age !== null && (
            <p className="fade-in mt-2.5 text-sm text-[var(--accent-2)]">
              {t(lang, "age")}: {age} · {t(lang, "zodiac")}:{" "}
              {lang === "vi" ? zodiac.vi : zodiac.en}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="f-email" className="mb-1.5 block text-sm font-medium">
            {t(lang, "email")}
          </label>
          <input
            id="f-email"
            {...FIELDS.saveReading.email}
            type="email"
            className={inputCls}
            style={inputStyle}
            placeholder={t(lang, "emailPlaceholder")}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />
          <p className="mt-1.5 text-xs text-[var(--dim)]">{t(lang, "emailHint")}</p>
        </div>

        {error && (
          <p role="alert" className="text-sm font-medium text-error">
            {error}
          </p>
        )}

        <div className="flex items-center gap-3 pt-2">
          <GhostButton onClick={onBack}>{t(lang, "back")}</GhostButton>
          <div className="flex-1">
            <GoldButton onClick={submit}>{t(lang, "continue")}</GoldButton>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------- about: the name & the logo ------------------------- */

function AboutStep({
  lang,
  onDone,
  onBack,
}: {
  lang: Lang;
  onDone: () => void;
  onBack: () => void;
}) {
  return (
    <div className="fade-in mx-auto w-full max-w-3xl px-4 pb-12">
      <div className="flex flex-col items-center text-center">
        <img
          src={logo}
          alt="Serenitas Tarot"
          className="h-28 w-28 object-contain sm:h-32 sm:w-32"
        />
        <h2 className="font-display mt-2 text-3xl font-semibold sm:text-4xl">
          {t(lang, "aboutTitle")}
        </h2>
        <p className="mt-2 max-w-lg text-[15px] leading-relaxed text-[var(--dim)]">
          {t(lang, "aboutSub")}
        </p>
      </div>

      <figure className="mt-8">
        <img
          src={aboutMoon}
          alt={
            lang === "vi"
              ? "Trăng lưỡi liềm vàng ôm ngôi sao bốn cánh trong vòng hoàng đạo tỏa tia sáng"
              : "A gold crescent moon cradling a four-pointed star inside a radiant zodiac circle"
          }
          className="gold-frame mx-auto w-full max-w-md rounded-3xl object-cover"
        />
      </figure>

      <section className="gold-frame mt-8 rounded-2xl bg-[var(--surface)] px-5 py-5 sm:px-6">
        <h3 className="font-display text-2xl font-semibold text-[var(--accent-2)]">
          {t(lang, "aboutNameTitle")}
        </h3>
        <p className="mt-2 text-[15px] leading-relaxed">{t(lang, "aboutNameBody")}</p>
        <p className="font-display mt-3 text-lg italic leading-relaxed text-[var(--accent-2)]">
          {t(lang, "aboutNameBody2")}
        </p>
      </section>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <section className="gold-frame rounded-2xl bg-[var(--surface)] px-5 py-5">
          <h3 className="font-display text-2xl font-semibold text-[var(--accent-2)]">
            {t(lang, "aboutMoonTitle")}
          </h3>
          <p className="mt-2 text-[15px] leading-relaxed">{t(lang, "aboutMoonBody")}</p>
        </section>
        <section className="gold-frame rounded-2xl bg-[var(--surface)] px-5 py-5">
          <h3 className="font-display text-2xl font-semibold text-[var(--accent-2)]">
            {t(lang, "aboutStarTitle")}
          </h3>
          <p className="mt-2 text-[15px] leading-relaxed">{t(lang, "aboutStarBody")}</p>
        </section>
      </div>

      <section className="mt-4 grid items-center gap-5 rounded-2xl sm:grid-cols-2">
        <figure>
          <img
            src={aboutChart}
            alt={
              lang === "vi"
                ? "Bản đồ thiên văn: các vòng tròn vàng khắc vạch độ và chòm sao trên nền trời tím"
                : "A celestial chart: gold degree-marked rings and constellations on a purple sky"
            }
            className="gold-frame w-full rounded-3xl object-cover"
          />
        </figure>
        <div className="gold-frame rounded-2xl bg-[var(--surface)] px-5 py-5">
          <h3 className="font-display text-2xl font-semibold text-[var(--accent-2)]">
            {t(lang, "aboutCircleTitle")}
          </h3>
          <p className="mt-2 text-[15px] leading-relaxed">{t(lang, "aboutCircleBody")}</p>
        </div>
      </section>

      <figure className="mt-8">
        <img
          src={aboutCalm}
          alt={
            lang === "vi"
              ? "Ba lá bài thiên văn vàng đặt bên ngọn nến dưới vầng trăng lưỡi liềm"
                : "Three gold celestial tarot cards beside a candle beneath a crescent moon"
          }
          className="gold-frame w-full rounded-3xl object-cover"
        />
      </figure>
      <section className="gold-frame mt-4 rounded-2xl bg-[var(--surface)] px-5 py-5 sm:px-6">
        <h3 className="font-display text-2xl font-semibold text-[var(--accent-2)]">
          {t(lang, "aboutColorsTitle")}
        </h3>
        <p className="mt-2 text-[15px] leading-relaxed">{t(lang, "aboutColorsBody")}</p>
      </section>

      <div className="mx-auto mt-8 flex max-w-md items-center gap-3">
        <GhostButton onClick={onBack}>{t(lang, "back")}</GhostButton>
        <div className="flex-1">
          <GoldButton onClick={onDone}>{t(lang, "continue")}</GoldButton>
        </div>
      </div>

      <footer className="mt-12 text-center">
        <p aria-hidden="true" className="text-lg text-[var(--accent)]">
          ✦
        </p>
        <p className="font-display mt-3 text-lg font-semibold tracking-[0.18em] text-[var(--accent-2)] sm:text-xl">
          {t(lang, "aboutCredit")}
        </p>
      </footer>
    </div>
  );
}

/* ------------------------------- topic / question / spread ------------------------------ */

function TopicStep({
  lang,
  onPick,
  onBack,
}: {
  lang: Lang;
  onPick: (id: TopicId) => void;
  onBack: () => void;
}) {
  return (
    <div className="fade-in mx-auto w-full max-w-xl px-4 pb-10">
      <h2 className="font-display text-3xl font-semibold">{t(lang, "topicTitle")}</h2>
      <div className="mt-6 grid grid-cols-2 gap-3">
        {TOPICS.map((topic) => (
          <button
            key={topic.id}
            type="button"
            onClick={() => onPick(topic.id)}
            className="gold-frame rounded-2xl bg-[var(--surface)] px-4 py-5 text-left"
            style={{ minHeight: 96 }}
          >
            <span className="font-display block text-xl font-semibold">
              {lang === "vi" ? topic.vi : topic.en}
            </span>
            <span className="mt-1 block text-xs leading-relaxed text-[var(--dim)]">
              {lang === "vi" ? topic.hintVi : topic.hintEn}
            </span>
          </button>
        ))}
      </div>
      <div className="mt-4">
        <GhostButton onClick={onBack}>{t(lang, "back")}</GhostButton>
      </div>
    </div>
  );
}

function QuestionStep({
  lang,
  topic,
  onDone,
  onBack,
}: {
  lang: Lang;
  topic: Topic;
  onDone: (question: string, partner: string) => void;
  onBack: () => void;
}) {
  const [question, setQuestion] = useState("");
  const [partner, setPartner] = useState("");
  const isLove = topic.id === "love";
  return (
    <div className="fade-in mx-auto w-full max-w-xl px-4 pb-10">
      <h2 className="font-display text-3xl font-semibold">{t(lang, "questionTitle")}</h2>
      <p className="mt-1 text-sm text-[var(--dim)]">{t(lang, "questionSub")}</p>
      <div className="mt-6 space-y-5">
        <textarea
          aria-label={t(lang, "questionTitle")}
          {...FIELDS.saveReading.question}
          rows={4}
          className={`${inputCls} resize-none`}
          style={inputStyle}
          placeholder={t(lang, "questionPlaceholder")}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
        />
        {isLove && (
          <div>
            <label htmlFor="f-partner" className="mb-1.5 block text-sm font-medium">
              {t(lang, "partnerName")}
            </label>
            <input
              id="f-partner"
              {...FIELDS.saveReading.partnerName}
              className={inputCls}
              style={inputStyle}
              placeholder={t(lang, "partnerPlaceholder")}
              value={partner}
              onChange={(e) => setPartner(e.target.value)}
            />
          </div>
        )}
        <p className="text-xs text-[var(--dim)]">{t(lang, "questionOptional")}</p>
        <div className="flex items-center gap-3">
          <GhostButton onClick={onBack}>{t(lang, "back")}</GhostButton>
          <div className="flex-1">
            <GoldButton onClick={() => onDone(question.trim(), partner.trim())}>
              {t(lang, "continue")}
            </GoldButton>
          </div>
        </div>
      </div>
    </div>
  );
}

function SpreadStep({
  lang,
  onPick,
  onBack,
}: {
  lang: Lang;
  onPick: (id: SpreadId) => void;
  onBack: () => void;
}) {
  return (
    <div className="fade-in mx-auto w-full max-w-xl px-4 pb-10">
      <h2 className="font-display text-3xl font-semibold">{t(lang, "spreadTitle")}</h2>
      <div className="mt-6 space-y-3">
        {SPREADS.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => onPick(s.id)}
            className="gold-frame block w-full rounded-2xl bg-[var(--surface)] px-4 py-4 text-left"
          >
            <span className="flex items-baseline justify-between gap-3">
              <span className="font-display text-xl font-semibold">
                {lang === "vi" ? s.vi : s.en}
              </span>
              <span className="shrink-0 text-sm font-semibold text-[var(--accent-2)]">
                {s.positions.length} {t(lang, "cards")}
              </span>
            </span>
            <span className="mt-1 block text-sm text-[var(--dim)]">
              {lang === "vi" ? s.descVi : s.descEn}
            </span>
          </button>
        ))}
      </div>
      <div className="mt-4">
        <GhostButton onClick={onBack}>{t(lang, "back")}</GhostButton>
      </div>
    </div>
  );
}

/* ----------------------------------- draw ----------------------------------- */

function DrawStep({
  lang,
  spreadId,
  readerName,
  onDrawn,
  onBack,
}: {
  lang: Lang;
  spreadId: SpreadId;
  readerName: string;
  onDrawn: (drawn: DrawnCard[]) => void;
  onBack: () => void;
}) {
  const spread = SPREADS.find((s) => s.id === spreadId) as (typeof SPREADS)[number];
  const [phase, setPhase] = useState<"ready" | "shuffling" | "dealt">("ready");
  const [drawn, setDrawn] = useState<DrawnCard[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  function shuffle() {
    playShuffle();
    setPhase("shuffling");
    timer.current = setTimeout(() => {
      const picks = drawCards(spread.positions.length);
      setDrawn(
        picks.map((p, i) => ({
          card: p.card,
          reversed: p.reversed,
          positionVi: spread.positions[i]?.vi ?? "",
          positionEn: spread.positions[i]?.en ?? "",
        })),
      );
      setPhase("dealt");
    }, 1500);
  }

  return (
    <div className="fade-in mx-auto w-full max-w-3xl px-4 pb-10">
      <h2 className="font-display text-center text-3xl font-semibold">
        {t(lang, "drawTitle")}
      </h2>
      <p className="mx-auto mt-2 max-w-md text-center text-sm text-[var(--dim)]">
        {t(lang, "drawingFor")} {readerName} · {lang === "vi" ? spread.vi : spread.en}
      </p>

      {phase !== "dealt" ? (
        <div className="mt-10 flex flex-col items-center">
          <button
            type="button"
            onClick={shuffle}
            disabled={phase === "shuffling"}
            data-sfx-none=""
            aria-label={t(lang, "tapDeck")}
            className="relative block w-44 sm:w-52"
            style={{ minHeight: 0 }}
          >
            <span className={phase === "shuffling" ? "deck-sway block" : "block"}>
              <CardBackImg className="w-full shadow-2xl" />
            </span>
            <span
              className="absolute inset-0 -z-10 translate-x-2 translate-y-2 rotate-2 opacity-60"
              aria-hidden="true"
            >
              <CardBackImg className="w-full" />
            </span>
          </button>
          <p className="mt-6 text-center text-sm text-[var(--dim)]">
            {phase === "shuffling" ? t(lang, "shuffling") : t(lang, "drawSub")}
          </p>
          {phase === "ready" && (
            <p className="mt-1 text-sm font-medium text-[var(--accent-2)]">
              {t(lang, "tapDeck")}
            </p>
          )}
        </div>
      ) : (
        <div className="fade-in mt-8">
          <div className="flex flex-wrap items-start justify-center gap-3 sm:gap-4">
            {drawn.map((d, i) => (
              <div key={i} className="flex w-24 flex-col items-center gap-1.5 sm:w-28">
                <CardBackImg className="w-full shadow-lg" />
                <span className="text-center text-[11px] font-medium leading-tight text-[var(--dim)]">
                  {i + 1}. {lang === "vi" ? d.positionVi : d.positionEn}
                </span>
              </div>
            ))}
          </div>
          <div className="mx-auto mt-8 flex max-w-md items-center gap-3">
            <GhostButton onClick={() => setPhase("ready")}>
              {t(lang, "shuffleAgain")}
            </GhostButton>
            <div className="flex-1">
              <GoldButton onClick={() => onDrawn(drawn)}>
                {t(lang, "continue")}
              </GoldButton>
            </div>
          </div>
        </div>
      )}

      {phase !== "dealt" && (
        <div className="mt-6 text-center">
          <GhostButton onClick={onBack}>{t(lang, "back")}</GhostButton>
        </div>
      )}
    </div>
  );
}

/* ---------------------------------- result ---------------------------------- */

type ReadingRow = ApiResponse<typeof api, "listReadings">["readings"][number];

function ResultStep({
  lang,
  profile,
  topic,
  question,
  partner,
  spreadId,
  drawn,
  onRestart,
  onContinue,
  savedReadingId = null,
}: {
  lang: Lang;
  profile: ProfileData;
  topic: Topic;
  question: string;
  partner: string;
  spreadId: SpreadId;
  drawn: DrawnCard[];
  onRestart: () => void;
  onContinue: (readingId: number | null) => void;
  savedReadingId?: number | null;
}) {
  const spread = SPREADS.find((s) => s.id === spreadId) as (typeof SPREADS)[number];
  const [flipped, setFlipped] = useState<boolean[]>(() =>
    drawn.map(() => false),
  );
  const [shareOpen, setShareOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const allFlipped = flipped.every(Boolean);
  const savedRef = useRef(false);
  const deepRef = useRef(false);

  const save = useMutation({
    mutationFn: async () =>
      await api.saveReading({
        readerName: profile.name,
        dob: profile.dob,
        email: profile.email,
        zodiacVi: profile.zodiacVi,
        zodiacEn: profile.zodiacEn,
        topic: topic.id,
        question,
        partnerName: partner,
        spread: spreadId,
        lang,
        cards: drawn.map((d) => ({
          cardId: d.card.id,
          positionVi: d.positionVi,
          positionEn: d.positionEn,
          reversed: d.reversed,
        })),
      }),
  });

  // The deep reading: written per reader by the server once every card is
  // face-up — a heartfelt paragraph and longer, concrete advice per card,
  // plus a woven synthesis and conclusion. Owner order (2026-11-20): the
  // reading is shown ONLY once the writing is finished — while it is being
  // written the screen shows just a "writing" state, never the short local
  // text first. The locally composed reading is kept solely as the fallback
  // shown whole if generation ever fails.
  const deep = useMutation({
    mutationFn: async () =>
      await api.generateReading({
        readerName: profile.name,
        topicLabel: lang === "vi" ? topic.vi : topic.en,
        question,
        partnerName: partner,
        lang,
        cards: drawn.map((d) => ({
          cardName: cardName(d.card, lang),
          position: lang === "vi" ? d.positionVi : d.positionEn,
          reversed: d.reversed,
          keywords: cardKeywords(d.card, d.reversed, lang),
          meaning: cardMeaning(d.card, d.reversed, lang),
        })),
      }),
  });

  useEffect(() => {
    if (allFlipped && !savedRef.current) {
      savedRef.current = true;
      save.mutate();
    }
    if (allFlipped && !deepRef.current) {
      deepRef.current = true;
      deep.mutate();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allFlipped]);

  const local = useMemo(
    () => buildSynthesis(lang, topic, drawn),
    [lang, topic, drawn],
  );
  const deepData = deep.data ?? undefined;
  // Nothing of the reading renders until the deep writing has resolved:
  // success reveals the deep reading in full; failure reveals the local
  // fallback in full. Either way the text appears once, complete.
  const readingReady = deep.isSuccess || deep.isError;
  const synthesis =
    deepData && deepData.synthesis.trim() ? deepData.synthesis : local.synthesis;
  const conclusion =
    deepData && deepData.conclusion.trim() ? deepData.conclusion : local.conclusion;

  function flip(i: number) {
    setFlipped((prev) => prev.map((f, k) => (k === i ? true : f)));
  }

  // The share text lives in one place so the button, the system share
  // sheet and the in-page panel all share the exact same content.
  const shareText = useMemo(() => {
    const lines = [
      "Serenitas Tarot",
      `${t(lang, "forReader")} ${profile.name} — ${lang === "vi" ? topic.vi : topic.en} · ${lang === "vi" ? spread.vi : spread.en}`,
      ...drawn.map(
        (d) =>
          `${lang === "vi" ? d.positionVi : d.positionEn}: ${cardName(d.card, lang)} (${d.reversed ? t(lang, "reversed") : t(lang, "upright")})`,
      ),
      "",
      conclusion,
    ];
    return lines.join("\n");
  }, [lang, profile.name, topic, spread, drawn, conclusion]);

  const canSystemShare =
    typeof navigator !== "undefined" && typeof navigator.share === "function";

  // Copy with every fallback a webview allows: the async Clipboard API
  // first, then a temporary selected textarea + execCommand("copy"),
  // which still works in embedded webviews where the Clipboard API is
  // permission-blocked.
  async function copyShareText(): Promise<boolean> {
    try {
      await navigator.clipboard.writeText(shareText);
      return true;
    } catch {
      /* fall through to the legacy path */
    }
    try {
      const ta = document.createElement("textarea");
      ta.value = shareText;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, ta.value.length);
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  }

  async function markCopied() {
    if (await copyShareText()) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  }

  // The button ALWAYS opens the in-page share panel: inside the app's
  // sandboxed webview the system share sheet and the Clipboard API are
  // both blocked, so the old handler failed silently and the tap looked
  // dead. The panel shows the text (selectable by hand as a last resort)
  // plus working Copy and — where the platform allows it — system-share
  // buttons, so a tap always produces a visible result.
  function share() {
    setShareOpen(true);
  }

  async function systemShare() {
    try {
      await navigator.share({ title: "Serenitas Tarot", text: shareText });
      setShareOpen(false);
    } catch (err) {
      // The reader dismissed the sheet themselves — leave the panel open.
      if (err instanceof DOMException && err.name === "AbortError") return;
      // The platform refused the sheet: fall back to copying so the tap
      // still does something visible.
      await markCopied();
    }
  }

  return (
    <div className="fade-in mx-auto w-full max-w-3xl px-4 pb-12">
      <h2 className="font-display text-center text-3xl font-semibold">
        {t(lang, "resultTitle")}
      </h2>
      <p className="mt-2 text-center text-sm text-[var(--dim)]">
        {t(lang, "forReader")} {profile.name} · {lang === "vi" ? topic.vi : topic.en} ·{" "}
        {lang === "vi" ? spread.vi : spread.en}
        {partner
          ? ` · ${t(lang, "withPartner")} ${partner}`
          : ""}
      </p>
      {question && (
        <p className="mx-auto mt-2 max-w-lg text-center text-sm italic text-[var(--dim)]">
          “{question}”
        </p>
      )}
      {!allFlipped && (
        <p className="mt-3 text-center text-sm text-[var(--accent-2)]">
          {t(lang, "flipHint")}
        </p>
      )}

      <div className="mt-6 flex flex-wrap items-start justify-center gap-3 sm:gap-4">
        {drawn.map((d, i) => (
          <div key={i} className="flex w-28 flex-col items-center gap-1.5 sm:w-32">
            <FlipCard
              card={d.card}
              reversed={d.reversed}
              lang={lang}
              flipped={flipped[i] ?? false}
              onFlip={() => flip(i)}
              label={`${lang === "vi" ? d.positionVi : d.positionEn}: ${cardName(d.card, lang)}`}
            />
            <span className="text-center text-[11px] font-medium leading-tight text-[var(--dim)]">
              {i + 1}. {lang === "vi" ? d.positionVi : d.positionEn}
            </span>
          </div>
        ))}
      </div>

      {!allFlipped && (
        <div className="mx-auto mt-6 max-w-xs" data-sfx-none="">
          <GoldButton
            onClick={() => {
              playFlip();
              setFlipped(drawn.map(() => true));
            }}
          >
            {t(lang, "flipAll")}
          </GoldButton>
        </div>
      )}

      {readingReady && (
      <div className="mt-8 space-y-4">
        {drawn.map((d, i) =>
          flipped[i] ? (
            <article
              key={i}
              className="fade-in gold-frame rounded-2xl bg-[var(--surface)] px-4 py-4 sm:px-5"
            >
              <div className="flex items-center gap-2 text-[var(--accent)]">
                <SuitGlyph suit={d.card.suit} className="h-5 w-5" />
                <h3 className="font-display text-xl font-semibold text-[var(--text)]">
                  {i + 1}. {lang === "vi" ? d.positionVi : d.positionEn} —{" "}
                  {cardName(d.card, lang)}
                  <span className="ml-2 text-base font-medium text-[var(--accent-2)]">
                    {d.reversed ? t(lang, "reversed") : t(lang, "upright")}
                  </span>
                </h3>
              </div>
              <p className="mt-2 text-sm">
                <span className="font-semibold text-[var(--accent-2)]">
                  {t(lang, "keywords")}:{" "}
                </span>
                {cardKeywords(d.card, d.reversed, lang)}
              </p>
              <p className="mt-1.5 text-sm leading-relaxed">
                {cardMeaning(d.card, d.reversed, lang)}
              </p>
              {(() => {
                const heart = deepData?.perCard[i]?.heart.trim();
                const deepAdvice = deepData?.perCard[i]?.advice.trim();
                return (
                  <>
                    {heart ? (
                      <p className="fade-in mt-2.5 text-[15px] leading-relaxed">
                        <span className="font-semibold text-[var(--accent-2)]">
                          {t(lang, "heartLabel")}:{" "}
                        </span>
                        {heart}
                      </p>
                    ) : null}
                    <p className="mt-2 text-[15px] leading-relaxed">
                      <span className="font-semibold text-[var(--accent-2)]">
                        {t(lang, "advice")}:{" "}
                      </span>
                      {deepAdvice ? deepAdvice : cardAdvice(d.card, lang)}
                    </p>
                  </>
                );
              })()}
            </article>
          ) : null,
        )}
      </div>
      )}

      {allFlipped && !readingReady && (
        <div
          className="fade-in gold-frame mx-auto mt-8 max-w-md rounded-2xl bg-[var(--surface)] px-5 py-6 text-center"
          role="status"
          aria-live="polite"
        >
          <p aria-hidden="true" className="animate-pulse text-xl text-[var(--accent)]">
            ✦
          </p>
          <p className="mt-2 text-[15px] italic leading-relaxed text-[var(--accent-2)]">
            {t(lang, "deepening")}
          </p>
          <p className="mt-3 text-base font-semibold leading-relaxed text-[var(--text)]">
            {t(lang, "pleaseWait")}
          </p>
        </div>
      )}

      {readingReady && (
        <div className="fade-in mt-6 space-y-4">
          <section className="gold-frame rounded-2xl bg-[var(--surface)] px-4 py-4 sm:px-5">
            <h3 className="font-display text-2xl font-semibold text-[var(--accent-2)]">
              {t(lang, "synthesisTitle")}
            </h3>
            <p className="mt-2 text-[15px] leading-relaxed">{synthesis}</p>
          </section>
          <section className="gold-frame rounded-2xl bg-[var(--surface)] px-4 py-4 sm:px-5">
            <h3 className="font-display text-2xl font-semibold text-[var(--accent-2)]">
              {t(lang, "conclusionTitle")}
            </h3>
            <p className="mt-2 text-[15px] leading-relaxed">{conclusion}</p>
          </section>
          <div className="flex flex-col gap-3 pt-2 sm:flex-row">
            <div className="flex-1">
              <GoldButton onClick={share}>
                {t(lang, "share")}
              </GoldButton>
            </div>
            <button
              type="button"
              onClick={onRestart}
              className="rounded-full border px-6 py-3 text-base font-semibold"
              style={{ borderColor: "var(--accent)", color: "var(--accent-2)", minHeight: 48 }}
            >
              {t(lang, "newReading")}
            </button>
          </div>
          <div className="pt-1">
            <GoldButton
              onClick={() => onContinue(save.data?.id ?? savedReadingId)}
            >
              {t(lang, "toFeedback")}
            </GoldButton>
          </div>
        </div>
      )}

      {shareOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center"
          style={{ background: "color-mix(in srgb, var(--color-void) 72%, transparent)" }}
          onClick={() => setShareOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={t(lang, "share")}
            className="fade-in gold-frame w-full max-w-lg rounded-2xl bg-[var(--surface)] px-5 py-5"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-display text-2xl font-semibold text-[var(--accent-2)]">
              {t(lang, "share")}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--dim)]">
              {t(lang, "shareHint")}
            </p>
            <label className="sr-only" htmlFor="share-text">
              {t(lang, "shareTextLabel")}
            </label>
            <textarea
              id="share-text"
              readOnly
              value={shareText}
              rows={8}
              onFocus={(e) => e.target.select()}
              className="mt-3 w-full rounded-xl border px-3.5 py-2.5 text-sm leading-relaxed text-[var(--text)] outline-none"
              style={inputStyle}
            />
            <div className="mt-4 flex flex-col gap-2.5">
              <GoldButton onClick={markCopied}>
                {copied ? t(lang, "copiedText") : t(lang, "copyText")}
              </GoldButton>
              {canSystemShare && (
                <button
                  type="button"
                  onClick={systemShare}
                  className="rounded-full border px-6 py-3 text-base font-semibold"
                  style={{ borderColor: "var(--accent)", color: "var(--accent-2)", minHeight: 48 }}
                >
                  {t(lang, "shareViaSystem")}
                </button>
              )}
              <button
                type="button"
                onClick={() => setShareOpen(false)}
                className="rounded-full px-6 py-2 text-sm text-[var(--dim)] underline-offset-4 hover:underline"
              >
                {t(lang, "close")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* --------------------- final page: thank-you & feedback --------------------- */

function StarGlyph({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="h-9 w-9" aria-hidden="true">
      <path
        d="M12 2.6l2.9 6.1 6.7.8-4.9 4.6 1.3 6.6L12 17.5l-6 3.2 1.3-6.6L2.4 9.5l6.7-.8L12 2.6Z"
        fill={filled ? "var(--accent)" : "none"}
        stroke="var(--accent)"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ThanksStep({
  lang,
  readingId,
}: {
  lang: Lang;
  readingId: number | null;
}) {
  const [stars, setStars] = useState(0);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [skipped, setSkipped] = useState(false);

  const send = useMutation({
    mutationFn: async () =>
      await api.saveFeedback({
        readingId: readingId ?? 0,
        stars,
        text: text.trim(),
      }),
    onSuccess: () => {
      setSent(true);
      setError("");
    },
    onError: () => setError(t(lang, "feedbackError")),
  });

  function submit() {
    if (stars === 0) {
      setError(t(lang, "feedbackNeedStars"));
      return;
    }
    setError("");
    send.mutate();
  }

  return (
    <div className="fade-in mx-auto w-full max-w-xl px-4 pb-12">
      <div className="flex flex-col items-center text-center">
        <img
          src={logo}
          alt="Serenitas Tarot"
          className="h-24 w-24 object-contain sm:h-28 sm:w-28"
        />
        <h2 className="font-display mt-2 text-3xl font-semibold sm:text-4xl">
          {t(lang, "thanksTitle")}
        </h2>
        <p className="mt-3 max-w-md text-[15px] leading-relaxed text-[var(--dim)]">
          {t(lang, "thanksSub")}
        </p>
      </div>

      {readingId !== null && !sent && !skipped && (
        <section className="gold-frame mt-8 rounded-2xl bg-[var(--surface)] px-5 py-5">
          <p className="text-center text-[15px] leading-relaxed">
            {t(lang, "feedbackPrompt")}
          </p>
          <div
            className="mt-4 flex items-center justify-center gap-1.5"
            role="radiogroup"
            aria-label={t(lang, "feedbackStarsLabel")}
          >
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                role="radio"
                aria-checked={stars === n}
                aria-label={`${n} ${t(lang, "feedbackStarAria")}`}
                onClick={() => setStars(n)}
                className="rounded-full p-1 transition-transform hover:scale-110"
                style={{ minHeight: 44, minWidth: 44 }}
              >
                <StarGlyph filled={n <= stars} />
              </button>
            ))}
          </div>
          <div className="mt-4">
            <label htmlFor="fb-text" className="mb-1.5 block text-sm font-medium">
              {t(lang, "feedbackTextLabel")}
            </label>
            <textarea
              id="fb-text"
              {...FIELDS.saveFeedback.text}
              rows={4}
              className={`${inputCls} resize-none`}
              style={inputStyle}
              placeholder={t(lang, "feedbackPlaceholder")}
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
          </div>
          {error && (
            <p role="alert" className="mt-3 text-sm font-medium text-error">
              {error}
            </p>
          )}
          <div className="mt-5">
            <GoldButton onClick={submit} disabled={send.isPending}>
              {send.isPending ? t(lang, "feedbackSending") : t(lang, "feedbackSend")}
            </GoldButton>
          </div>
        </section>
      )}

      {sent && (
        <p className="fade-in gold-frame mx-auto mt-8 max-w-md rounded-2xl bg-[var(--surface)] px-5 py-4 text-center text-[15px] leading-relaxed text-[var(--accent-2)]">
          {t(lang, "feedbackSent")}
        </p>
      )}

      {/* Voluntary tip — bank QR (owner order, 2026-11-20): shown on the
          thanks page in every state, below the feedback form and above
          the navigation buttons. */}
      <section className="gold-frame mx-auto mt-8 max-w-md rounded-2xl bg-[var(--surface)] px-5 py-5 text-center">
        <h3 className="font-display text-xl font-semibold text-[var(--accent-2)]">
          {t(lang, "tipTitle")}
        </h3>
        <p className="mt-2 text-[15px] leading-relaxed text-[var(--dim)]">
          {t(lang, "tipText")}
        </p>
        <img
          src={tipQr}
          alt={t(lang, "tipQrAlt")}
          className="mx-auto mt-4 h-52 w-52 rounded-xl bg-white object-contain p-2"
        />
        <p className="mt-3 text-sm font-semibold tracking-wide">
          NGUYEN THANH PHONG
        </p>
        <p className="text-sm text-[var(--dim)]">0365647204</p>
      </section>

      {/* Thanks page is the end of the reading (owner order, 2026-11-20):
          one-time viewing — no way back home, no re-read, no new reading
          from here. Only the skip button stays, to dismiss the feedback
          form while it is open. */}
      {readingId !== null && !sent && !skipped && (
        <div className="mx-auto mt-8 flex w-full max-w-md justify-center">
          <GhostButton onClick={() => setSkipped(true)}>
            {t(lang, "feedbackSkip")}
          </GhostButton>
        </div>
      )}
    </div>
  );
}

/* ----------------------------------- admin ----------------------------------- */

function AdminStep({ lang, onHome }: { lang: Lang; onHome: () => void }) {
  const status = useQuery({
    queryKey: ["admin-status"],
    queryFn: () => api.adminStatus({}),
  });
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [creds, setCreds] = useState<{ email: string; code: string } | null>(null);
  const [error, setError] = useState("");
  const [resendingId, setResendingId] = useState<number | null>(null);
  const [resendError, setResendError] = useState("");

  const readings = useQuery({
    queryKey: ["admin-readings", creds?.email ?? ""],
    queryFn: () =>
      api.listReadings({ email: creds?.email ?? "", code: creds?.code ?? "", limit: 100 }),
    enabled: creds !== null,
  });

  const setup = useMutation({
    mutationFn: async () => await api.adminSetup({ email: email.trim(), code }),
    onSuccess: (res) => {
      if (res.ok) {
        setCreds({ email: email.trim(), code });
        setError("");
      } else {
        setError(t(lang, "setupError"));
      }
    },
    onError: () => setError(t(lang, "setupError")),
  });

  const login = useMutation({
    mutationFn: async () => await api.adminVerify({ email: email.trim(), code }),
    onSuccess: (res) => {
      if (res.ok) {
        setCreds({ email: email.trim(), code });
        setError("");
      } else {
        setError(t(lang, "adminError"));
      }
    },
    onError: () => setError(t(lang, "adminError")),
  });

  const configured = status.data?.configured ?? false;

  function thanksLabel(s: string): string {
    if (s === "sent") return t(lang, "thanksSent");
    if (s === "pending") return t(lang, "thanksPending");
    if (s === "failed") return t(lang, "thanksFailed");
    return t(lang, "thanksNone");
  }

  // NEW (standalone only — no counterpart in the artifact's client):
  // resend the thank-you mail for one reading. Only offered for readings
  // stuck at 'pending'/'failed'; 'sent' readings get no button, so a
  // thank-you mail is never duplicated by accident.
  async function resend(id: number) {
    setResendError("");
    setResendingId(id);
    try {
      await api.resendThankYou({ email: creds?.email ?? "", code: creds?.code ?? "", readingId: id });
      await readings.refetch();
    } catch {
      setResendError(t(lang, "adminError"));
    } finally {
      setResendingId(null);
    }
  }

  return (
    <div className="fade-in mx-auto w-full max-w-3xl px-4 pb-12">
      <h2 className="font-display text-3xl font-semibold">{t(lang, "adminTitle")}</h2>
      <p className="mt-1 text-sm text-[var(--dim)]">{t(lang, "adminSub")}</p>

      {!creds ? (
        <div className="gold-frame mt-6 max-w-md rounded-2xl bg-[var(--surface)] px-5 py-5">
          <h3 className="font-display text-xl font-semibold">
            {configured ? t(lang, "adminLoginTitle") : t(lang, "adminSetupTitle")}
          </h3>
          {!configured && (
            <p className="mt-1 text-sm text-[var(--dim)]">{t(lang, "adminSetupSub")}</p>
          )}
          <div className="mt-4 space-y-4">
            <div>
              <label htmlFor="a-email" className="mb-1.5 block text-sm font-medium">
                {t(lang, "ownerEmail")}
              </label>
              <input
                id="a-email"
                {...FIELDS.adminVerify.email}
                type="email"
                className={inputCls}
                style={inputStyle}
                placeholder="email@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />
            </div>
            <div>
              <label htmlFor="a-code" className="mb-1.5 block text-sm font-medium">
                {configured ? t(lang, "adminCode") : t(lang, "adminCodeNew")}
              </label>
              <input
                id="a-code"
                {...FIELDS.adminVerify.code}
                type="password"
                className={inputCls}
                style={inputStyle}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                autoComplete={configured ? "current-password" : "new-password"}
              />
            </div>
            {error && (
              <p role="alert" className="text-sm font-medium text-error">
                {error}
              </p>
            )}
            <GoldButton
              onClick={() => (configured ? login.mutate() : setup.mutate())}
              disabled={setup.isPending || login.isPending}
            >
              {configured ? t(lang, "login") : t(lang, "setup")}
            </GoldButton>
          </div>
        </div>
      ) : (
        <div className="mt-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-display text-2xl font-semibold">
              {t(lang, "historyTitle")}
            </h3>
            <GhostButton onClick={() => setCreds(null)}>{t(lang, "logout")}</GhostButton>
          </div>
          {resendError && (
            <p role="alert" className="mt-3 text-sm font-medium text-error">
              {resendError}
            </p>
          )}
          {readings.isPending ? (
            <p className="mt-4 text-sm text-[var(--dim)]">…</p>
          ) : readings.data && readings.data.readings.length === 0 ? (
            <p className="mt-4 text-sm text-[var(--dim)]">{t(lang, "historyEmpty")}</p>
          ) : (
            <div className="mt-4 space-y-3">
              {(readings.data?.readings ?? []).map((r: ReadingRow) => {
                const topic = TOPICS.find((x) => x.id === r.topic);
                const spread = SPREADS.find((x) => x.id === r.spread);
                return (
                  <article
                    key={r.id}
                    className="gold-frame rounded-2xl bg-[var(--surface)] px-4 py-4"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="font-display text-lg font-semibold">
                        {r.readerName}
                        {r.partnerName ? ` & ${r.partnerName}` : ""}
                      </p>
                      <p className="text-xs text-[var(--dim)]">
                        {new Date(r.createdAt).toLocaleString(
                          lang === "vi" ? "vi-VN" : "en-GB",
                        )}
                      </p>
                    </div>
                    <p className="mt-1 text-sm text-[var(--dim)]">
                      {r.dob}
                      {r.zodiacVi || r.zodiacEn
                        ? ` · ${lang === "vi" ? r.zodiacVi : r.zodiacEn}`
                        : ""}
                      {r.email ? ` · ${r.email}` : ""} ·{" "}
                      {t(lang, "colThanks")}: {thanksLabel(r.thankYouStatus)}
                    </p>
                    <p className="mt-1 text-sm">
                      {topic ? (lang === "vi" ? topic.vi : topic.en) : r.topic} ·{" "}
                      {spread ? (lang === "vi" ? spread.vi : spread.en) : r.spread}
                    </p>
                    {r.question && (
                      <p className="mt-1 text-sm italic text-[var(--dim)]">
                        “{r.question}”
                      </p>
                    )}
                    <ul className="mt-2 space-y-0.5 text-sm">
                      {r.cards.map((c, i) => {
                        const def = CARD_BY_ID[c.cardId];
                        return (
                          <li key={i}>
                            <span className="text-[var(--dim)]">
                              {lang === "vi" ? c.positionVi : c.positionEn}:
                            </span>{" "}
                            {def ? cardName(def, lang) : c.cardId}{" "}
                            <span className="text-[var(--accent-2)]">
                              ({c.reversed ? t(lang, "reversed") : t(lang, "upright")})
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                    {(r.thankYouStatus === "pending" || r.thankYouStatus === "failed") && (
                      <div className="mt-3">
                        <GhostButton onClick={() => resend(r.id)}>
                          {resendingId === r.id
                            ? "…"
                            : lang === "vi"
                              ? "Gửi lại thư cảm ơn"
                              : "Resend thank-you email"}
                        </GhostButton>
                      </div>
                    )}
                    {r.feedbackStars > 0 && (
                      <div className="mt-3 border-t pt-2.5" style={{ borderColor: "var(--border)" }}>
                        <p className="text-sm">
                          <span className="font-medium text-[var(--dim)]">
                            {t(lang, "colFeedback")}:{" "}
                          </span>
                          <span
                            className="text-base tracking-wider text-[var(--accent)]"
                            aria-label={`${r.feedbackStars}/5`}
                          >
                            {"★".repeat(r.feedbackStars)}
                            <span className="text-[var(--dim)]">
                              {"★".repeat(5 - r.feedbackStars)}
                            </span>
                          </span>
                        </p>
                        {r.feedbackText && (
                          <p className="mt-1 text-sm italic leading-relaxed">
                            “{r.feedbackText}”
                          </p>
                        )}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      <div className="mt-8">
        <GhostButton onClick={onHome}>{t(lang, "home")}</GhostButton>
      </div>
    </div>
  );
}

/* ------------------------------ ambient sky ------------------------------ */

// Ambient sky overlay (owner request, 2026-11-20): nebula clouds drifting
// very slowly and gold star motes falling gently, over the locked
// background artwork on every screen and under all content. Positions and
// timings come from a fixed seeded stream so the sky is identical on
// every render and never reshuffles mid-visit.
function AmbientSky() {
  const { clouds, stars } = useMemo(() => {
    let seed = 20261120;
    const rand = () => {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      return seed / 2147483648;
    };
    const clouds = Array.from({ length: 6 }, (_, i) => ({
      left: `${-12 + rand() * 78}%`,
      top: `${rand() * 78}%`,
      width: `${34 + rand() * 30}vw`,
      height: `${15 + rand() * 12}vh`,
      duration: `${85 + rand() * 70}s`,
      delay: `${-rand() * 90}s`,
      gold: i % 2 === 0,
    }));
    const stars = Array.from({ length: 26 }, () => {
      const size = 3 + rand() * 4.5;
      return {
        left: `${rand() * 99}%`,
        size: `${size}px`,
        duration: `${11 + rand() * 13}s`,
        delay: `${-rand() * 24}s`,
        sway: `${Math.round((rand() - 0.5) * 72)}px`,
        opacity: 0.45 + rand() * 0.5,
      };
    });
    return { clouds, stars };
  }, []);
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1] overflow-hidden"
    >
      {clouds.map((c, i) => (
        <div
          key={`cloud-${i}`}
          className={`ambient-cloud ${c.gold ? "ambient-cloud-gold" : "ambient-cloud-violet"}`}
          style={{
            left: c.left,
            top: c.top,
            width: c.width,
            height: c.height,
            animationDuration: c.duration,
            animationDelay: c.delay,
          }}
        />
      ))}
      {stars.map((s, i) => (
        <div
          key={`star-${i}`}
          className="ambient-star"
          style={
            {
              left: s.left,
              width: s.size,
              height: s.size,
              animationDuration: s.duration,
              animationDelay: s.delay,
              "--sway": s.sway,
              "--star-opacity": s.opacity,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

/* ------------------------------------ app ------------------------------------ */

export function App() {
  const [lang, setLangState] = useState<Lang>(() => {
    try {
      return localStorage.getItem("serenitas-lang") === "en" ? "en" : "vi";
    } catch {
      return "vi";
    }
  });
  const [step, setStep] = useState<Step>("home");
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [topicId, setTopicId] = useState<TopicId>("daily");
  const [question, setQuestion] = useState("");
  const [partner, setPartner] = useState("");
  const [spreadId, setSpreadId] = useState<SpreadId>("one");
  const [drawn, setDrawn] = useState<DrawnCard[]>([]);
  const [lastReadingId, setLastReadingId] = useState<number | null>(null);

  function setLang(l: Lang) {
    setLangState(l);
    try {
      localStorage.setItem("serenitas-lang", l);
    } catch {
      /* storage unavailable */
    }
  }

  const topic = TOPICS.find((x) => x.id === topicId) as Topic;

  // Background music can only start after a user gesture (autoplay
  // policy): the first tap or key press anywhere starts the ambient
  // music, unless the reader has muted sound. startBackgroundMusic is
  // idempotent, so keeping the listeners for the whole visit is safe —
  // they also restart the music if it was muted at first interaction
  // and un-muted later via the toggle (which starts it directly too).
  useEffect(() => {
    const kick = () => startBackgroundMusic();
    window.addEventListener("pointerdown", kick);
    window.addEventListener("keydown", kick);
    return () => {
      window.removeEventListener("pointerdown", kick);
      window.removeEventListener("keydown", kick);
    };
  }, []);

  // Every button press answers with the soft tap sound (owner request:
  // buttons must have a sound effect too, like the shuffle). One
  // document-level listener in the sound engine covers every button;
  // the deck, the flippable cards and "flip all" opt out via
  // data-sfx-none because they already play the shuffle / flip sound.
  useEffect(() => installButtonTapSounds(), []);

  function restart() {
    setDrawn([]);
    setQuestion("");
    setPartner("");
    setStep("topic");
  }

  return (
    <div className="relative min-h-screen text-[var(--text)]">
      <SafeAreaTopScrim backgroundColor="var(--color-night-2)" />
      {step === "home" && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0"
          style={{
            backgroundImage: `url(${homeBg})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
      )}
      {step !== "home" && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0"
          style={{
            backgroundImage: `url(${innerBg})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
      )}
      <AmbientSky />
      <div className="relative z-10">
      <TopBar
        lang={lang}
        setLang={setLang}
        onHome={() => setStep("home")}
        onAdmin={() => setStep("admin")}
      />
      <StepDots step={step} />
      <main>
        {step === "home" && (
          <Landing lang={lang} onStart={() => setStep("profile")} />
        )}
        {step === "profile" && (
          <ProfileStep
            lang={lang}
            initial={profile}
            onBack={() => setStep("home")}
            onDone={(p) => {
              setProfile(p);
              setStep("about");
            }}
          />
        )}
        {step === "about" && (
          <AboutStep
            lang={lang}
            onBack={() => setStep("profile")}
            onDone={() => setStep("topic")}
          />
        )}
        {step === "topic" && (
          <TopicStep
            lang={lang}
            onBack={() => setStep("about")}
            onPick={(id) => {
              setTopicId(id);
              setStep("question");
            }}
          />
        )}
        {step === "question" && (
          <QuestionStep
            lang={lang}
            topic={topic}
            onBack={() => setStep("topic")}
            onDone={(q, p) => {
              setQuestion(q);
              setPartner(p);
              setStep("spread");
            }}
          />
        )}
        {step === "spread" && (
          <SpreadStep
            lang={lang}
            onBack={() => setStep("question")}
            onPick={(id) => {
              setSpreadId(id);
              setStep("draw");
            }}
          />
        )}
        {step === "draw" && profile && (
          <DrawStep
            lang={lang}
            spreadId={spreadId}
            readerName={profile.name}
            onBack={() => setStep("spread")}
            onDrawn={(d) => {
              setDrawn(d);
              setStep("result");
            }}
          />
        )}
        {step === "result" && profile && (
          <ResultStep
            lang={lang}
            profile={profile}
            topic={topic}
            question={question}
            partner={partner}
            spreadId={spreadId}
            drawn={drawn}
            onRestart={restart}
            savedReadingId={lastReadingId}
            onContinue={(id) => {
              setLastReadingId(id);
              setStep("thanks");
            }}
          />
        )}
        {step === "thanks" && (
          <ThanksStep lang={lang} readingId={lastReadingId} />
        )}
        {step === "admin" && (
          <AdminStep lang={lang} onHome={() => setStep("home")} />
        )}
      </main>
      </div>
    </div>
  );
}
