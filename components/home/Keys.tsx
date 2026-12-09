"use client";

import { useRef, useState } from "react";
import { cx } from "@/lib/cx";

const WHITE = [
  { n: "C", f: 261.63, k: "a" },
  { n: "D", f: 293.66, k: "s" },
  { n: "E", f: 329.63, k: "d" },
  { n: "F", f: 349.23, k: "f" },
  { n: "G", f: 392.0, k: "g" },
  { n: "A", f: 440.0, k: "h" },
  { n: "B", f: 493.88, k: "j" },
  { n: "C", f: 523.25, k: "k" },
];
const BLACK = [
  { x: 1, n: "C sharp", f: 277.18, k: "w" },
  { x: 2, n: "D sharp", f: 311.13, k: "e" },
  { x: 4, n: "F sharp", f: 369.99, k: "t" },
  { x: 5, n: "G sharp", f: 415.3, k: "y" },
  { x: 6, n: "A sharp", f: 466.16, k: "u" },
];

/** One playable octave. Idles with a little self-playing riff until touched. */
export function Keys() {
  const ctxRef = useRef<AudioContext | null>(null);
  const [played, setPlayed] = useState(false);
  const [down, setDown] = useState<string | null>(null);

  const play = (f: number, id: string) => {
    setPlayed(true);
    setDown(id);
    window.setTimeout(() => setDown((d) => (d === id ? null : d)), 180);
    try {
      const ctx = (ctxRef.current ??= new AudioContext());
      if (ctx.state === "suspended") void ctx.resume();
      const t = ctx.currentTime;
      const out = ctx.createGain();
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 2600;
      out.gain.setValueAtTime(0.0001, t);
      out.gain.exponentialRampToValueAtTime(0.22, t + 0.008);
      out.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
      const a = ctx.createOscillator();
      a.type = "sine";
      a.frequency.value = f;
      const b = ctx.createOscillator();
      b.type = "triangle";
      b.frequency.value = f * 2;
      const bg = ctx.createGain();
      bg.gain.value = 0.12;
      a.connect(out);
      b.connect(bg).connect(out);
      out.connect(lp).connect(ctx.destination);
      a.start(t);
      b.start(t);
      a.stop(t + 1.7);
      b.stop(t + 1.7);
    } catch {
      /* audio unavailable: the visual press still happens */
    }
  };

  return (
    <div
      className={cx("keys", played && "is-played")}
      role="group"
      aria-label="Playable piano, one octave. Keys A to K play white notes."
      onKeyDown={(e) => {
        if (e.repeat || e.metaKey || e.ctrlKey) return;
        const k = e.key.toLowerCase();
        const wi = WHITE.findIndex((w) => w.k === k);
        if (wi >= 0) return play(WHITE[wi].f, `w${wi}`);
        const bi = BLACK.findIndex((b) => b.k === k);
        if (bi >= 0) play(BLACK[bi].f, `b${bi}`);
      }}
    >
      {WHITE.map((w, i) => (
        <button
          key={`w${i}`}
          type="button"
          className={cx("kw", down === `w${i}` && "is-down")}
          style={{ "--d": `${[0, 0.4, 0.8, 1.6, 2, 2.4, 1.2, 2.8][i]}s` } as React.CSSProperties}
          aria-label={`${w.n}${i === 7 ? " (high)" : ""}`}
          onPointerDown={() => play(w.f, `w${i}`)}
          onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), play(w.f, `w${i}`))}
        />
      ))}
      {BLACK.map((b, i) => (
        <button
          key={`b${i}`}
          type="button"
          className={cx("kb", down === `b${i}` && "is-down")}
          style={{ "--x": b.x } as React.CSSProperties}
          aria-label={b.n}
          onPointerDown={() => play(b.f, `b${i}`)}
          onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), play(b.f, `b${i}`))}
        />
      ))}
    </div>
  );
}
