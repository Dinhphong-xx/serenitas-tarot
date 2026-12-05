// Serenitas sound engine.
//
// Two layers:
//  1. Background music: the real track "Ethereal Nightfall", chosen
//     by the owner (2026-11-20) after listening to a 35-second sample,
//     code-synthesised generative music he found harsh on the ears.
//     The full MP3 (2 minutes) ships with the artifact as
//     `client/src/assets/background-music.mp3` and loops at a low
//     default volume (0.25). It plays through a plain <audio> element,
//     not the Web Audio graph, so the track sounds exactly as recorded.
//  2. Card & UI sounds, still synthesised live with the Web Audio API
//     (no audio files needed): a shuffle (filtered noise sweep + a run
//     of short card flicks), a flip (short whoosh + soft tap), and a
//     button tap (owner request, 2026-11-20: every button press should
//     have a sound effect too) played for every button in the app via a
//     single document-level listener (`installButtonTapSounds`).
//     Controls that already carry their own sound — the deck
//     (shuffle), the flippable cards and "flip all" (flip) — opt out
//     with a `data-sfx-none` attribute so the two sounds never stack.
//
// Browsers block audio before the first user gesture, so the music
// only starts from `startBackgroundMusic()`, which App calls on the
// first pointer/key interaction and again whenever sound is un-muted.
// The mute preference persists in localStorage ("serenitas-sound-muted").

import { useEffect, useState } from "react";
import bgMusicUrl from "../assets/background-music.mp3";

const STORAGE_KEY = "serenitas-sound-muted";

/* ------------------------------ mute state ------------------------------ */

let mutedCache: boolean | null = null;
const listeners = new Set<() => void>();

export function isSoundMuted(): boolean {
  if (mutedCache !== null) return mutedCache;
  try {
    mutedCache = localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    mutedCache = false;
  }
  return mutedCache;
}

function notifyMuted() {
  for (const fn of listeners) fn();
}

export function setSoundMuted(next: boolean) {
  mutedCache = next;
  try {
    localStorage.setItem(STORAGE_KEY, next ? "1" : "0");
  } catch {
    /* storage unavailable — the in-memory value still applies */
  }
  if (masterGain && audioCtx) {
    const now = audioCtx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setValueAtTime(masterGain.gain.value, now);
    masterGain.gain.linearRampToValueAtTime(next ? 0 : 1, now + 0.25);
  }
  if (next) {
    stopBackgroundMusic();
  } else {
    // Un-muting is itself a user gesture, so starting the music here
    // satisfies the autoplay policy.
    startBackgroundMusic();
  }
  notifyMuted();
}

/** React hook: [muted, toggle] kept in sync across every component. */
export function useSoundMuted(): [boolean, () => void] {
  const [muted, setMuted] = useState<boolean>(() => isSoundMuted());
  useEffect(() => {
    const fn = () => setMuted(isSoundMuted());
    listeners.add(fn);
    fn();
    return () => {
      listeners.delete(fn);
    };
  }, []);
  return [muted, () => setSoundMuted(!isSoundMuted())];
}

/* ----------------------------- audio graph ------------------------------ */

let audioCtx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let noiseBuffer: AudioBuffer | null = null;

function ensureContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const AC =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();

    masterGain = audioCtx.createGain();
    masterGain.gain.value = isSoundMuted() ? 0 : 1;
    masterGain.connect(audioCtx.destination);
  }
  if (audioCtx.state === "suspended") {
    void audioCtx.resume().catch(() => undefined);
  }
  return audioCtx;
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) {
    return noiseBuffer;
  }
  const len = Math.floor(ctx.sampleRate * 1.2);
  noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = noiseBuffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  return noiseBuffer;
}

/* --------------------------- background music --------------------------- */

// The owner's chosen track, "Ethereal Nightfall" (2-minute MP3, bundled
// as a build-time asset). One <audio> element, created lazily on the
// first start, looping forever at a low default volume so it stays
// underneath the reading. Muting pauses it; un-muting resumes it.
const MUSIC_VOLUME = 0.25;

let musicAudio: HTMLAudioElement | null = null;
let musicStarted = false;

function ensureMusicAudio(): HTMLAudioElement | null {
  if (typeof window === "undefined") return null;
  if (!musicAudio) {
    musicAudio = new Audio(bgMusicUrl);
    musicAudio.loop = true;
    musicAudio.volume = MUSIC_VOLUME;
    musicAudio.preload = "auto";
  }
  return musicAudio;
}

function stopBackgroundMusic() {
  musicStarted = false;
  if (musicAudio && !musicAudio.paused) musicAudio.pause();
}

/**
 * Starts the background track if sound is on. Safe to call on every
 * user interaction — it only ever starts once (until muted).
 */
export function startBackgroundMusic() {
  if (isSoundMuted() || musicStarted) return;
  const audio = ensureMusicAudio();
  if (!audio) return;
  musicStarted = true;
  // play() can still reject if the call did not come from a real user
  // gesture; reset the flag so the next interaction retries.
  void audio.play().catch(() => {
    musicStarted = false;
  });
}

/* ------------------------------ card sounds ----------------------------- */

function noiseBurst(opts: {
  at: number;
  duration: number;
  from: number;
  to: number;
  peak: number;
  type?: BiquadFilterType;
}) {
  const ctx = audioCtx;
  if (!ctx || !masterGain) return;
  const src = ctx.createBufferSource();
  src.buffer = getNoiseBuffer(ctx);
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = opts.type ?? "bandpass";
  filter.Q.value = 0.9;
  filter.frequency.setValueAtTime(opts.from, opts.at);
  filter.frequency.exponentialRampToValueAtTime(
    Math.max(40, opts.to),
    opts.at + opts.duration,
  );
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, opts.at);
  g.gain.linearRampToValueAtTime(opts.peak, opts.at + opts.duration * 0.3);
  g.gain.linearRampToValueAtTime(0, opts.at + opts.duration);
  src.connect(filter);
  filter.connect(g);
  g.connect(masterGain);
  src.start(opts.at, Math.random() * 0.5);
  src.stop(opts.at + opts.duration + 0.05);
}

/** The shuffle: one long riffle sweep plus a run of quick card flicks. */
export function playShuffle() {
  if (isSoundMuted()) return;
  const ctx = ensureContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  noiseBurst({ at: now, duration: 0.85, from: 500, to: 2100, peak: 0.16 });
  for (let i = 0; i < 6; i++) {
    noiseBurst({
      at: now + 0.55 + i * 0.085,
      duration: 0.07,
      from: 1600 + i * 180,
      to: 900,
      peak: 0.1,
      type: "highpass",
    });
  }
}

/**
 * The button tap: one very short, quiet paper tick — a fingertip on a
 * card — so every press in the app answers with a sound. Kept far
 * softer and shorter than the card sounds; it fires dozens of times in
 * a session and must never draw attention to itself.
 */
export function playTap() {
  if (isSoundMuted()) return;
  const ctx = ensureContext();
  if (!ctx || !masterGain) return;
  const now = ctx.currentTime;
  noiseBurst({ at: now, duration: 0.05, from: 1500, to: 750, peak: 0.055 });
  // A faint warm body under the tick so it reads as a touch, not a click.
  const osc = ctx.createOscillator();
  osc.type = "sine";
  osc.frequency.setValueAtTime(196, now);
  osc.frequency.exponentialRampToValueAtTime(140, now + 0.07);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, now);
  g.gain.linearRampToValueAtTime(0.032, now + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0008, now + 0.08);
  osc.connect(g);
  g.connect(masterGain);
  osc.start(now);
  osc.stop(now + 0.1);
}

/**
 * Plays the tap for every button press in the app. One capture-phase
 * listener on the document covers all current and future buttons
 * (including keyboard activation, which also dispatches click).
 * Skips disabled buttons and anything inside a `data-sfx-none` subtree
 * — those controls play their own sound (shuffle / flip). Returns the
 * uninstaller.
 */
export function installButtonTapSounds(): () => void {
  if (typeof document === "undefined") return () => undefined;
  const onClick = (e: MouseEvent) => {
    const target = e.target;
    if (!(target instanceof Element)) return;
    const btn = target.closest("button, [role='button']");
    if (!btn) return;
    if (btn.closest("[data-sfx-none]")) return;
    if (btn instanceof HTMLButtonElement && btn.disabled) return;
    if (btn.getAttribute("aria-disabled") === "true") return;
    playTap();
  };
  document.addEventListener("click", onClick, true);
  return () => document.removeEventListener("click", onClick, true);
}

/** The flip: a short paper whoosh ending in a soft tap. */
export function playFlip() {
  if (isSoundMuted()) return;
  const ctx = ensureContext();
  if (!ctx || !masterGain) return;
  const now = ctx.currentTime;
  noiseBurst({ at: now, duration: 0.26, from: 800, to: 2600, peak: 0.14 });
  // Soft tap as the card lands face-up.
  const osc = ctx.createOscillator();
  osc.type = "sine";
  osc.frequency.setValueAtTime(210, now + 0.16);
  osc.frequency.exponentialRampToValueAtTime(120, now + 0.3);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, now + 0.16);
  g.gain.linearRampToValueAtTime(0.07, now + 0.19);
  g.gain.exponentialRampToValueAtTime(0.0008, now + 0.32);
  osc.connect(g);
  g.connect(masterGain);
  osc.start(now + 0.16);
  osc.stop(now + 0.35);
}
