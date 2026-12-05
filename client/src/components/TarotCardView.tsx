import { SUIT_LABEL, type TarotCard } from "../data/cards";
import type { Lang } from "../data/i18n";
import { playFlip } from "../lib/sound";
import cardBack from "../assets/card-back.jpg";

/** Decorative suit glyph drawn in SVG (no emoji). */
export function SuitGlyph({
  suit,
  className = "h-6 w-6",
}: {
  suit: TarotCard["suit"];
  className?: string;
}) {
  const stroke = "currentColor";
  if (suit === "major") {
    // Crescent moon + four-point star — the Serenitas emblem motif.
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path
          d="M19 14.5A8.5 8.5 0 1 1 9.5 5a7 7 0 0 0 9.5 9.5Z"
          stroke={stroke}
          strokeWidth="1.4"
        />
        <path d="M17.5 2.5 18.4 5.6 21.5 6.5 18.4 7.4 17.5 10.5 16.6 7.4 13.5 6.5 16.6 5.6Z" fill={stroke} />
      </svg>
    );
  }
  if (suit === "wands") {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path d="M12 21V9" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" />
        <path d="M12 9C12 5.8 10 4 7 3.5c.4 3 2 5 5 5.5Z" stroke={stroke} strokeWidth="1.4" />
        <path d="M12 7.5c0-3 1.8-4.6 4.6-5.2-.3 2.9-1.8 4.7-4.6 5.2Z" stroke={stroke} strokeWidth="1.4" />
      </svg>
    );
  }
  if (suit === "cups") {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path d="M5 4h14c0 4.5-3 7.5-7 7.5S5 8.5 5 4Z" stroke={stroke} strokeWidth="1.5" />
        <path d="M5 6H3.2M19 6h1.8" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" />
        <path d="M12 11.5V17M8 20.5h8M12 17v3.5" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (suit === "swords") {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path d="M12 2.5 13.2 5v10.2h-2.4V5L12 2.5Z" stroke={stroke} strokeWidth="1.3" />
        <path d="M6.5 17.5h11M12 15.2v4.3M10 21.5h4" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="8.2" stroke={stroke} strokeWidth="1.4" />
      <path
        d="M12 7l1.5 3.4L17 11l-2.6 2.3.8 3.5L12 15l-3.2 1.8.8-3.5L7 11l3.5-.6L12 7Z"
        stroke={stroke}
        strokeWidth="1.1"
      />
    </svg>
  );
}

/** Small four-point star used as a corner / divider ornament on the face. */
function StarOrnament({ className = "h-2 w-2" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M12 1 L14.2 9.8 L23 12 L14.2 14.2 L12 23 L9.8 14.2 L1 12 L9.8 9.8 Z"
        fill="currentColor"
      />
    </svg>
  );
}

/**
 * The central medallion: concentric gold rings with degree ticks, echoing
 * the celestial-chart card back, with the suit emblem at its heart over a
 * soft gold glow. Majors get a ring of twelve ray ticks; minors get the
 * finer degree ring only, so the two families read differently at a glance.
 */
function Medallion({ card }: { card: TarotCard }) {
  const major = card.suit === "major";
  return (
    <div className="relative aspect-square w-[64%] max-w-[96px]">
      <div
        className="absolute inset-[16%] rounded-full"
        style={{
          background:
            "radial-gradient(circle, color-mix(in srgb, var(--accent) 28%, transparent) 0%, color-mix(in srgb, var(--accent) 7%, transparent) 55%, transparent 72%)",
        }}
        aria-hidden="true"
      />
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <circle cx="50" cy="50" r="48" fill="none" style={{ stroke: "color-mix(in srgb, var(--accent) 75%, transparent)" }} strokeWidth="1" />
        {major && (
          <circle
            cx="50"
            cy="50"
            r="44.5"
            fill="none"
            style={{ stroke: "color-mix(in srgb, var(--accent-2) 80%, transparent)" }}
            strokeWidth="4.5"
            strokeDasharray="1.1 22.19"
          />
        )}
        <circle
          cx="50"
          cy="50"
          r="41"
          fill="none"
          style={{ stroke: "color-mix(in srgb, var(--accent) 50%, transparent)" }}
          strokeWidth="3"
          strokeDasharray="0.8 3.49"
        />
        <circle cx="50" cy="50" r="35.5" fill="none" style={{ stroke: "color-mix(in srgb, var(--accent-2) 90%, transparent)" }} strokeWidth="0.9" />
        <circle cx="50" cy="50" r="33.5" fill="none" style={{ stroke: "color-mix(in srgb, var(--accent) 35%, transparent)" }} strokeWidth="0.6" />
      </svg>
      <span
        className="absolute left-[6%] top-[10%] text-[var(--accent-2)] opacity-80"
        aria-hidden="true"
      >
        <StarOrnament className="h-[7px] w-[7px]" />
      </span>
      <span
        className="absolute bottom-[12%] right-[7%] text-[var(--accent-2)] opacity-70"
        aria-hidden="true"
      >
        <StarOrnament className="h-[5px] w-[5px]" />
      </span>
      <div
        className="absolute inset-0 flex items-center justify-center"
        style={{ color: "var(--accent-2)" }}
      >
        <SuitGlyph suit={card.suit} className="h-[42%] w-[42%]" />
      </div>
    </div>
  );
}

/**
 * The face of a drawn card — redesigned (owner feedback, 2026-11-20: the old
 * face was too plain) as an ornamental celestial-chart face in the same
 * language as the locked card back: starfield night sky, a double gold
 * frame with diamond corners, the numeral in a gold cartouche, the suit
 * emblem inside a ticked medallion ring, and the name on a ruled plate.
 */
export function CardFace({
  card,
  reversed,
  lang,
}: {
  card: TarotCard;
  reversed: boolean;
  lang: Lang;
}) {
  const name = lang === "vi" ? card.nameVi : card.nameEn;
  const suitLabel = SUIT_LABEL[card.suit][lang];
  const corners = [
    "left-[5px] top-[5px]",
    "right-[5px] top-[5px]",
    "bottom-[5px] left-[5px]",
    "bottom-[5px] right-[5px]",
  ];
  return (
    <div
      className="card-face-bg relative flex h-full w-full flex-col items-center px-2.5 py-2.5 text-center"
      style={{ transform: reversed ? "rotate(180deg)" : undefined }}
    >
      {/* Double gold frame with diamond corner studs */}
      <div
        className="pointer-events-none absolute inset-[5px] rounded-[7px] border border-[color-mix(in_srgb,var(--accent)_60%,transparent)]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-[8.5px] rounded-[5px] border border-[color-mix(in_srgb,var(--accent)_28%,transparent)]"
        aria-hidden="true"
      />
      {corners.map((pos) => (
        <span
          key={pos}
          className={`pointer-events-none absolute ${pos} h-[5px] w-[5px] rotate-45 bg-[var(--accent)]`}
          aria-hidden="true"
        />
      ))}

      {/* Numeral cartouche */}
      <div className="relative z-10 mt-1 flex items-center gap-1.5" aria-hidden="true">
        <span className="h-px w-3 bg-[color-mix(in_srgb,var(--accent)_55%,transparent)]" />
        <span className="text-[var(--accent-2)]">
          <StarOrnament className="h-[5px] w-[5px]" />
        </span>
        <span className="h-px w-3 bg-[color-mix(in_srgb,var(--accent)_55%,transparent)]" />
      </div>
      <div className="font-display relative z-10 mt-1 text-[17px] font-semibold leading-none tracking-[0.14em] text-[var(--accent-2)]">
        {card.num}
      </div>

      {/* Medallion emblem */}
      <div className="relative z-10 flex w-full flex-1 items-center justify-center py-1">
        <Medallion card={card} />
      </div>

      {/* Name plate */}
      <div className="relative z-10 mb-1 w-full px-1">
        <div className="mb-1.5 flex items-center justify-center gap-1.5" aria-hidden="true">
          <span className="h-px w-6 bg-[color-mix(in_srgb,var(--accent)_55%,transparent)]" />
          <span className="text-[var(--accent)]">
            <StarOrnament className="h-[6px] w-[6px]" />
          </span>
          <span className="h-px w-6 bg-[color-mix(in_srgb,var(--accent)_55%,transparent)]" />
        </div>
        <div className="font-display text-[15px] font-semibold leading-tight text-[var(--text)]">
          {name}
        </div>
        <div className="mt-0.5 text-[9px] font-medium uppercase tracking-[0.22em] text-[var(--dim)]">
          {suitLabel}
        </div>
      </div>
    </div>
  );
}

/** A flippable tarot card. When `flipped` is false it shows the locked celestial-chart back. */
export function FlipCard({
  card,
  reversed,
  lang,
  flipped,
  onFlip,
  widthClass = "w-full",
  label,
}: {
  card: TarotCard;
  reversed: boolean;
  lang: Lang;
  flipped: boolean;
  onFlip?: () => void;
  widthClass?: string;
  label: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      data-sfx-none=""
      onClick={() => {
        if (!flipped) playFlip();
        onFlip?.();
      }}
      className={`flip-scene block aspect-[5/8] ${widthClass} select-none`}
      style={{ minHeight: 0 }}
    >
      <div className={`flip-inner ${flipped ? "flipped" : ""}`}>
        <div className="flip-face rounded-[10px]">
          <img
            src={cardBack}
            alt=""
            className="h-full w-full rounded-[10px] object-cover"
            draggable={false}
          />
        </div>
        <div className="flip-face flip-back gold-frame rounded-[10px] bg-[var(--surface)]">
          <CardFace card={card} reversed={reversed} lang={lang} />
        </div>
      </div>
    </button>
  );
}

/** Face-down card back only (deck, fan, placeholders). */
export function CardBackImg({ className = "" }: { className?: string }) {
  return (
    <img
      src={cardBack}
      alt=""
      className={`aspect-[5/8] rounded-[10px] object-cover ${className}`}
      draggable={false}
    />
  );
}
