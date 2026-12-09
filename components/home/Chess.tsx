"use client";

import { useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cx } from "@/lib/cx";

const GLYPH: Record<string, string> = { K: "♚", Q: "♛", R: "♜", B: "♝", N: "♞", P: "♟" };
const at = (sq: string) => ({ x: sq.charCodeAt(0) - 97, y: 8 - Number(sq[1]) });

type Piece = { id: string; g: string; x: number; y: number; side: "w" | "b" };
const setup = (side: "w" | "b", list: string): Piece[] =>
  list.split(" ").map((t) => ({
    id: side + t,
    g: GLYPH[t.length === 3 ? t[0] : "P"] + "︎",
    ...at(t.slice(-2)),
    side,
  }));

// A real position: Ng5 takes f7 (covered by Bc4, so the king can't recapture) and forks queen and rook.
const PIECES = [
  ...setup("b", "Ra8 Bc8 Qd8 Ke8 Bf8 Rh8 Nc6 Nf6 a7 b7 c7 d6 e5 f7 g7 h7"),
  ...setup("w", "Ra1 Bc1 Qd1 Rf1 Kg1 Nc3 Bc4 Ng5 a2 b2 c2 d3 e4 f2 g2 h2"),
];
const FROM = at("g5");
const TO = at("f7");
const HIT = [at("d8"), at("h8")];
const same = (a: { x: number; y: number }, x: number, y: number) => a.x === x && a.y === y;

export function Chess() {
  const [on, setOn] = useState(false);
  const pointer = useRef("");
  const reduce = useReducedMotion();

  return (
    <div
      className="card card--pad card--small"
      onPointerEnter={(e) => e.pointerType === "mouse" && setOn(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setOn(false)}
      onPointerDown={(e) => (pointer.current = e.pointerType)}
    >
      <div>
        <p className="eyebrow">Chess</p>
        <h3>1700 Elo in bullet.</h3>
        <p>1400 Elo on Chess.com.</p>
      </div>
      <div className="beyond-visual chess">
        <button
          type="button"
          className="chess-btn"
          aria-pressed={on}
          aria-label="Chess position. White plays knight takes f7, forking the queen and rook."
          onClick={(e) => {
            if (e.detail === 0 || pointer.current !== "mouse") setOn((v) => !v);
          }}
        >
          <span className="chess-board" aria-hidden>
            {Array.from({ length: 64 }, (_, i) => {
              const x = i % 8;
              const y = Math.floor(i / 8);
              return (
                <i
                  key={i}
                  className={cx(
                    (x + y) % 2 === 1 && "dk",
                    on && (same(FROM, x, y) || same(TO, x, y)) && "hl",
                    on && HIT.some((h) => same(h, x, y)) && "hit",
                  )}
                />
              );
            })}
            {PIECES.map((p) => {
              const knight = p.id === "wNg5";
              const taken = p.id === "bf7";
              const pos = knight && on ? TO : p;
              return (
                <motion.span
                  key={p.id}
                  className={cx("chess-pc", p.side)}
                  initial={false}
                  animate={{
                    left: `${pos.x * 12.5}%`,
                    top: `${pos.y * 12.5}%`,
                    opacity: taken && on ? 0 : 1,
                    scale: knight && on ? [1, 1.35, 1] : taken && on ? 0.6 : 1,
                  }}
                  transition={{
                    duration: reduce ? 0 : knight ? 0.42 : 0.25,
                    delay: taken && on && !reduce ? 0.3 : 0,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  style={{ zIndex: knight ? 2 : 1 }}
                >
                  {p.g}
                </motion.span>
              );
            })}
          </span>
        </button>
        <p className="chess-note" aria-live="polite">
          {on ? (
            "Nxf7 forks the queen and rook."
          ) : (
            <>
              <span className="when-hover">White to move. Hover to play it.</span>
              <span className="when-touch">White to move. Tap to play it.</span>
            </>
          )}
        </p>
      </div>
    </div>
  );
}
