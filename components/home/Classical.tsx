"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { cx } from "@/lib/cx";

/* Recordings, both free to use:
   - Bach, Prelude in C major, BWV 846. Kimiko Ishizaka, Open Well-Tempered Clavier (CC0).
   - Debussy, Clair de lune. Laurens Goedhart, 2011 (public domain on Wikimedia Commons), first 2:30. */
type PieceId = "bach" | "debussy";
const PIECES: Record<PieceId, { src: string; work: string; by: string }> = {
  bach: { src: "/audio/bach-prelude-c.m4a", work: "Prelude in C major, BWV 846", by: "Kimiko Ishizaka" },
  debussy: { src: "/audio/debussy-clair-de-lune.m4a", work: "Clair de lune", by: "Laurens Goedhart" },
};

/* ------------------------------------------------------------------ Audio */

type Engine = { ctx: AudioContext; out: GainNode; analyser: AnalyserNode };
let engine: Engine | null = null;
const raw: Partial<Record<PieceId, Promise<ArrayBuffer>>> = {};
const decoded: Partial<Record<PieceId, Promise<AudioBuffer>>> = {};
const position: Record<PieceId, number> = { bach: 0, debussy: 0 };

function getEngine(): Engine | null {
  if (engine) return engine;
  try {
    const ctx = new AudioContext();
    const out = ctx.createGain();
    out.gain.value = 0.9;
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 512;
    analyser.smoothingTimeConstant = 0.8;
    out.connect(analyser).connect(ctx.destination);
    engine = { ctx, out, analyser };
    return engine;
  } catch {
    return null;
  }
}

const prefetch = (id: PieceId) =>
  (raw[id] ??= fetch(PIECES[id].src).then((r) => {
    if (!r.ok) throw new Error(`audio ${r.status}`);
    return r.arrayBuffer();
  }));

const load = (ctx: AudioContext, id: PieceId) =>
  (decoded[id] ??= prefetch(id).then((b) => ctx.decodeAudioData(b.slice(0))));

/* ------------------------------------------------------------- Component */

const BARS = [0.45, 0.8, 0.6, 1, 0.7, 0.4, 0.9, 0.55, 0.75, 0.35, 0.85, 0.5, 0.65, 0.95];
type Session = { id: PieceId; src: AudioBufferSourceNode; gain: GainNode; startedAt: number; dur: number };

export function Classical() {
  const [playing, setPlaying] = useState<PieceId | null>(null);
  const [loading, setLoading] = useState<PieceId | null>(null);
  const [locked, setLocked] = useState(false);
  const session = useRef<Session | null>(null);
  const wanted = useRef<PieceId | null>(null);
  const bars = useRef<Array<HTMLElement | null>>([]);
  const root = useRef<HTMLDivElement>(null);
  // Hovering the card itself alternates between the two pieces.
  const nextId = useRef<PieceId>("bach");
  const pick = () => {
    const id = nextId.current;
    nextId.current = id === "bach" ? "debussy" : "bach";
    return id;
  };

  const stop = (fade = 0.7) => {
    wanted.current = null;
    setLoading(null);
    const s = session.current;
    session.current = null;
    setPlaying(null);
    if (!s || !engine) return;
    const now = engine.ctx.currentTime;
    position[s.id] = (now - s.startedAt) % s.dur; // pick up from here next time
    s.gain.gain.cancelScheduledValues(now);
    s.gain.gain.setValueAtTime(s.gain.gain.value, now);
    s.gain.gain.linearRampToValueAtTime(0, now + fade);
    s.src.stop(now + fade + 0.05);
  };

  const start = async (id: PieceId, from: "hover" | "tap") => {
    // Browsers only allow sound after the visitor has clicked or typed on the page once.
    const activated = navigator.userActivation?.hasBeenActive ?? true;
    if (from === "hover" && !activated) {
      setLocked(true);
      return;
    }
    const eng = getEngine();
    if (!eng) return;
    if (eng.ctx.state === "suspended") void eng.ctx.resume();
    setLocked(false);
    if (session.current?.id === id || wanted.current === id) return;
    stop(0.4);
    wanted.current = id;
    setLoading(id);
    let buf: AudioBuffer;
    try {
      buf = await load(eng.ctx, id);
    } catch {
      setLoading(null);
      return;
    }
    if (wanted.current !== id) return; // moved on while it loaded
    setLoading(null);
    const { ctx } = eng;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(1, ctx.currentTime + 0.6);
    gain.connect(eng.out);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    src.connect(gain);
    const offset = position[id] % buf.duration;
    src.start(ctx.currentTime, offset);
    session.current = { id, src, gain, startedAt: ctx.currentTime - offset, dur: buf.duration };
    setPlaying(id);
  };

  // Bars follow the recording while it plays.
  useEffect(() => {
    if (!playing || !engine) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const an = engine.analyser;
    const data = new Uint8Array(an.frequencyBinCount);
    let raf = 0;
    const frame = () => {
      an.getByteFrequencyData(data);
      bars.current.forEach((el, k) => {
        if (!el) return;
        const bin = Math.round(2 * Math.pow(18, k / (BARS.length - 1)));
        const v = Math.min(1, (data[bin] / 255) * 1.15);
        el.style.transform = `scaleY(${(0.14 + (v * 0.86) / BARS[k]).toFixed(3)})`;
      });
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      bars.current.forEach((el) => el && (el.style.transform = ""));
    };
  }, [playing]);

  // Fetch the files as the card approaches; stop when it scrolls away, the tab hides, or the page changes.
  useEffect(() => {
    const el = root.current;
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        (Object.keys(PIECES) as PieceId[]).forEach((id) => void prefetch(id).catch(() => {}));
        near.disconnect();
      },
      { rootMargin: "600px 0px" },
    );
    const away = new IntersectionObserver(([e]) => !e.isIntersecting && (session.current || wanted.current) && stop());
    if (el) {
      near.observe(el);
      away.observe(el);
    }
    const vis = () => document.hidden && session.current && stop(0.1);
    document.addEventListener("visibilitychange", vis);
    return () => {
      near.disconnect();
      away.disconnect();
      document.removeEventListener("visibilitychange", vis);
      if (session.current) stop(0.1);
    };
  }, []);

  const name = (id: PieceId, label: string) => (
    <button
      type="button"
      className={cx("composer", playing === id && "is-on", playing && playing !== id && "is-off")}
      aria-pressed={playing === id}
      aria-label={`${label}: play ${PIECES[id].work}, performed by ${PIECES[id].by}`}
      onPointerEnter={(e) => e.pointerType === "mouse" && playing !== id && start(id, "hover")}
      onClick={(e) => {
        e.stopPropagation();
        if (playing === id) stop();
        else start(id, "tap");
      }}
    >
      {label}
    </button>
  );

  const hint = playing
    ? `${PIECES[playing].work}. ${PIECES[playing].by}, piano.`
    : loading
      ? "Loading…"
      : locked
        ? "Click anywhere here to turn on sound."
        : null;

  return (
    <div
      className={cx("card card--pad card--small classical", playing && "is-playing")}
      ref={root}
      onPointerEnter={(e) => e.pointerType === "mouse" && !session.current && !wanted.current && start(pick(), "hover")}
      onPointerLeave={(e) => {
        if (e.pointerType !== "mouse") return;
        setLocked(false);
        if (session.current || wanted.current) stop();
      }}
      onClick={() => start(playing ? (playing === "bach" ? "debussy" : "bach") : pick(), "tap")}
    >
      <div>
        <p className="eyebrow">Classical</p>
        <h3>
          {name("bach", "Bach")} and {name("debussy", "Debussy")}.
        </h3>
        <p className="classical-hint" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={hint ?? "idle"}
              initial={{ opacity: 0, y: 4, filter: "blur(3px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -4, filter: "blur(3px)" }}
              transition={{ duration: 0.22 }}
            >
              {hint ?? (
                <>
                  <span className="when-hover">Hover to listen. Each name plays its own piece.</span>
                  <span className="when-touch">Tap to listen.</span>
                </>
              )}
            </motion.span>
          </AnimatePresence>
        </p>
      </div>
      <div className="beyond-visual">
        <div className={cx("eq", playing && "is-live")} aria-hidden>
          {BARS.map((h, i) => (
            <i
              key={i}
              ref={(el) => {
                bars.current[i] = el;
              }}
              style={{ "--h": h, "--d": `${(i % 5) * -0.21}s` } as React.CSSProperties}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
