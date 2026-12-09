"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cx } from "@/lib/cx";

/**
 * A daily mate puzzle you can play. Every position was checked with python-chess:
 * White's first move is the only one that forces mate, and in the mate-in-twos
 * Black's reply is forced. Solving it keeps a streak in localStorage.
 */

type Puzzle = { name: string; fen: string; line: string[]; san: string[] };
const PUZZLES: Puzzle[] = [
  { name: "Back rank", fen: "6k1/5ppp/8/8/8/8/5PPP/3R2K1", line: ["d1d8"], san: ["Rd8#"] },
  { name: "Smothered mate", fen: "6rk/6pp/8/6N1/8/8/8/6K1", line: ["g5f7"], san: ["Nf7#"] },
  { name: "Scholar's mate", fen: "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR", line: ["h5f7"], san: ["Qxf7#"] },
  { name: "Légal's mate", fen: "rn1q1bnr/ppp1kB1p/3p2p1/4N3/4P3/2N5/PPPP1PPP/R1BbK2R", line: ["c3d5"], san: ["Nd5#"] },
  { name: "Arabian mate", fen: "7k/7p/5N2/8/8/8/8/6RK", line: ["g1g8"], san: ["Rg8#"] },
  { name: "Anastasia's mate", fen: "5r2/4Nppk/8/8/8/R7/8/6K1", line: ["a3h3"], san: ["Rh3#"] },
  { name: "Opera mate", fen: "4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4", line: ["b3b8", "d7b8", "d1d8"], san: ["Qb8+", "Nxb8", "Rd8#"] },
  { name: "Epaulette mate", fen: "3rkr2/8/8/8/8/8/Q7/6K1", line: ["a2e6"], san: ["Qe6#"] },
  { name: "Damiano's mate", fen: "5rk1/6p1/6P1/7Q/8/8/8/6K1", line: ["h5h7"], san: ["Qh7#"] },
  { name: "Ladder mate", fen: "6k1/R7/8/8/8/8/8/1R4K1", line: ["b1b8"], san: ["Rb8#"] },
  { name: "Fool's mate, reversed", fen: "rnbqkbnr/ppppp2p/5p2/6p1/4P3/8/PPPP1PPP/RNBQKBNR", line: ["d1h5"], san: ["Qh5#"] },
  { name: "Lolli's mate", fen: "6k1/5p1p/5PpQ/8/8/8/8/6K1", line: ["h6g7"], san: ["Qg7#"] },
  { name: "Philidor's legacy", fen: "5r1k/6pp/7N/8/8/1Q6/8/6K1", line: ["b3g8", "f8g8", "h6f7"], san: ["Qg8+", "Rxg8", "Nf7#"] },
];

const GLYPH: Record<string, string> = { k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" };
type Sq = { x: number; y: number };
type Piece = Sq & { id: string; t: string; side: "w" | "b"; dead?: boolean };

const toSq = (s: string): Sq => ({ x: s.charCodeAt(0) - 97, y: 8 - Number(s[1]) });
const toName = ({ x, y }: Sq) => String.fromCharCode(97 + x) + (8 - y);
const same = (a: Sq | null | undefined, x: number, y: number) => !!a && a.x === x && a.y === y;

function parse(fen: string): Piece[] {
  const out: Piece[] = [];
  fen.split("/").forEach((row, y) => {
    let x = 0;
    for (const ch of row) {
      if (/[1-8]/.test(ch)) {
        x += Number(ch);
        continue;
      }
      const side = ch === ch.toUpperCase() ? "w" : "b";
      out.push({ id: `${side}${ch}${x}${y}`, t: ch.toLowerCase(), side, x, y });
      x++;
    }
  });
  return out;
}

function play(pieces: Piece[], uci: string): Piece[] {
  const f = toSq(uci.slice(0, 2));
  const t = toSq(uci.slice(2, 4));
  return pieces.map((p) => (p.dead ? p : same(t, p.x, p.y) ? { ...p, dead: true } : same(f, p.x, p.y) ? { ...p, x: t.x, y: t.y } : p));
}

const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
const today = () => new Date();
const puzzleOfTheDay = () => {
  const d = today();
  return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000) % PUZZLES.length;
};

export function Chess() {
  const reduce = useReducedMotion();
  const [idx, setIdx] = useState<number | null>(null);
  const [pieces, setPieces] = useState<Piece[]>([]);
  const [ply, setPly] = useState(0);
  const [sel, setSel] = useState<Sq | null>(null);
  const [last, setLast] = useState<string | null>(null);
  const [misses, setMisses] = useState(0);
  const [shake, setShake] = useState<{ id: string; n: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [shown, setShown] = useState(false);
  const [streak, setStreak] = useState(0);
  const timers = useRef<number[]>([]);

  const pz = idx === null ? null : PUZZLES[idx];
  const solved = !!pz && ply >= pz.line.length;
  const mateIn = pz ? Math.ceil(pz.line.length / 2) : 1;
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, reduce ? 0 : ms));

  const start = (i: number) => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setPieces(parse(PUZZLES[i].fen));
    setPly(0);
    setSel(null);
    setLast(null);
    setMisses(0);
    setBusy(false);
    setShown(false);
  };

  // The puzzle depends on the visitor's date, so it is picked after mount.
  useEffect(() => {
    const i = puzzleOfTheDay();
    setIdx(i);
    start(i);
    try {
      const s = JSON.parse(localStorage.getItem("chess-streak") ?? "null");
      const y = today();
      y.setDate(y.getDate() - 1);
      if (s && (s.last === dayKey(today()) || s.last === dayKey(y))) setStreak(s.n);
    } catch {}
    const t = timers.current;
    return () => t.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const record = () => {
    try {
      const k = dayKey(today());
      const y = today();
      y.setDate(y.getDate() - 1);
      const s = JSON.parse(localStorage.getItem("chess-streak") ?? "null");
      const n = s?.last === k ? s.n : s?.last === dayKey(y) ? s.n + 1 : 1;
      localStorage.setItem("chess-streak", JSON.stringify({ last: k, n }));
      setStreak(n);
    } catch {}
  };

  // Plays line[from], then Black's forced reply if there is one.
  const advance = (board: Piece[], from: number, byUser: boolean) => {
    if (!pz) return;
    const mine = play(board, pz.line[from]);
    setPieces(mine);
    setLast(pz.line[from]);
    setSel(null);
    const reply = pz.line[from + 1];
    if (!reply) {
      setPly(from + 1);
      if (byUser) record();
      return;
    }
    setBusy(true);
    later(() => {
      const theirs = play(mine, reply);
      setPieces(theirs);
      setLast(reply);
      setPly(from + 2);
      setBusy(false);
      if (!byUser) later(() => advance(theirs, from + 2, false), 700);
    }, 650);
  };

  const onBoard = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!pz || solved || busy) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(7, Math.floor(((e.clientX - r.left) / r.width) * 8)));
    const y = Math.max(0, Math.min(7, Math.floor(((e.clientY - r.top) / r.height) * 8)));
    const here = pieces.find((p) => !p.dead && p.x === x && p.y === y);
    if (here?.side === "w") {
      setSel(same(sel, x, y) ? null : { x, y });
      return;
    }
    if (!sel) return;
    const uci = toName(sel) + toName({ x, y });
    if (uci === pz.line[ply]) return advance(pieces, ply, true);
    const mover = pieces.find((p) => !p.dead && same(sel, p.x, p.y));
    if (mover) setShake({ id: mover.id, n: Date.now() });
    setMisses((m) => m + 1);
    setSel(null);
  };

  const reveal = () => {
    if (!pz || busy) return;
    setShown(true);
    advance(pieces, ply, false);
  };

  const lastFrom = last ? toSq(last.slice(0, 2)) : null;
  const lastTo = last ? toSq(last.slice(2, 4)) : null;
  const hint = pz && !solved && misses >= 2 ? toSq(pz.line[ply].slice(0, 2)) : null;
  const mated = solved ? pieces.find((p) => !p.dead && p.side === "b" && p.t === "k") : null;

  let note: React.ReactNode = "Puzzle of the day";
  if (pz && solved) {
    note = (
      <>
        <b>{pz.san.join(" ")}</b> · {pz.name}.{" "}
        {shown ? "New puzzle tomorrow." : streak > 1 ? `Solved. ${streak} days in a row.` : "Solved. New puzzle tomorrow."}
      </>
    );
  } else if (pz && busy) note = "Black has one reply…";
  else if (pz && misses >= 2) note = "Hint: start with the highlighted piece.";
  else if (pz && misses === 1) note = "Not that one. Try again.";
  else if (pz) note = `Puzzle of the day · White mates in ${mateIn}${ply ? ", your move" : ""}.`;

  return (
    <div className="card card--pad card--small">
      <div>
        <p className="eyebrow">Chess</p>
        <h3>1700 Elo in bullet.</h3>
        <p>1400 Elo on Chess.com.</p>
      </div>
      <div className="beyond-visual chess">
        <div
          className={cx("chess-board", !solved && !busy && "is-live")}
          onClick={onBoard}
          role="img"
          aria-label={pz ? `Puzzle of the day: White to move and mate in ${mateIn}. Tap a white piece, then its square.` : "Chess puzzle"}
        >
          {Array.from({ length: 64 }, (_, i) => {
            const x = i % 8;
            const y = Math.floor(i / 8);
            return (
              <i
                key={i}
                className={cx(
                  (x + y) % 2 === 1 && "dk",
                  (same(lastFrom, x, y) || same(lastTo, x, y)) && "hl",
                  same(sel, x, y) && "sel",
                  same(hint, x, y) && "hint",
                  same(mated, x, y) && "hit",
                )}
              />
            );
          })}
          {pieces.map((p) => (
            <motion.span
              key={p.id + (shake?.id === p.id ? shake.n : "")}
              className={cx("chess-pc", p.side, shake?.id === p.id && "is-shake")}
              initial={false}
              animate={{ left: `${p.x * 12.5}%`, top: `${p.y * 12.5}%`, opacity: p.dead ? 0 : 1, scale: p.dead ? 0.6 : 1 }}
              transition={{ duration: reduce ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] }}
              style={{ zIndex: same(lastTo, p.x, p.y) && !p.dead ? 2 : 1 }}
            >
              {GLYPH[p.t]}
              {"\ufe0e"}
            </motion.span>
          ))}
        </div>
        <p className="chess-note" aria-live="polite">
          {note}
        </p>
        <button type="button" className="chess-act" onClick={solved ? () => idx !== null && start(idx) : reveal} disabled={!pz || busy}>
          {solved ? "Play it again" : "Show the solution"}
        </button>
      </div>
    </div>
  );
}
