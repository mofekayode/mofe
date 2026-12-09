"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cx } from "@/lib/cx";

/**
 * A daily mate puzzle you can play. The positions come from real games in the Lichess
 * puzzle database (CC0), picked for busy boards. Each was re-checked with python-chess:
 * White's first move is the only one that forces mate in two, and after Black's best
 * reply only one move mates. Positions with Black to move are mirrored so White plays.
 * Solving it keeps a streak in localStorage.
 */

type Puzzle = { name: string; fen: string; line: string[]; san: string[] };
const PUZZLES: Puzzle[] = [
  { name: "The weak f7 square", fen: "r2qk3/pp1np1br/2p1pn1p/3pN2p/3P2P1/3Q4/PPP2P2/RNB1K2R", line: ["d3g6", "e8f8", "g6f7"], san: ["Qg6+", "Kf8", "Qf7#"] },
  { name: "Opera mate", fen: "r4k1r/ppp2ppp/3b2q1/1B1p1nB1/3P4/P1P2b1P/2P1QPP1/R3R1K1", line: ["e2e8", "a8e8", "e1e8"], san: ["Qe8+", "Rxe8", "Rxe8#"] },
  { name: "Sacrifice", fen: "r1b2rk1/3pbppp/pqp1p3/7Q/4N3/P1nBP3/1PP2PPP/R4RK1", line: ["e4f6", "g7f6", "h5h7"], san: ["Nf6+", "gxf6", "Qxh7#"] },
  { name: "Deflection", fen: "r2qrbk1/pppb1p2/2n2n1Q/3p2N1/8/3BP3/PPP2PPP/RN2K2R", line: ["d3h7", "g8h8", "g5f7"], san: ["Bh7+", "Kh8", "Nxf7#"] },
  { name: "Double check", fen: "3qr1k1/bp6/p3p1Np/3p1p2/N3nPQ1/1P2P3/PBrP2PP/1R4K1", line: ["g6e7", "g8f7", "g4g7"], san: ["Ne7+", "Kf7", "Qg7#"] },
  { name: "Knight finish", fen: "r1b2r1k/ppq5/2nb2Qp/4p3/2BpPp1N/2P4P/P4PP1/R4RK1", line: ["g6h6", "c7h7", "h4g6"], san: ["Qxh6+", "Qh7", "Ng6#"] },
  { name: "Anastasia’s mate", fen: "r1b2rk1/pppn1pp1/3p4/3PpN2/P1B1P1Pp/8/1PP2P2/R3K2R", line: ["f5e7", "g8h7", "h1h4"], san: ["Ne7+", "Kh7", "Rxh4#"] },
  { name: "Queenside attack", fen: "2kr2r1/pppbqp1p/3p1p2/3Q1P2/1n2N3/2P5/P3PRBP/R5K1", line: ["e4d6", "c7d6", "d5b7"], san: ["Nxd6+", "cxd6", "Qxb7#"] },
  { name: "Queen on the seventh", fen: "r3k2r/pR3ppp/2n5/2b1p3/4P3/q1N2b2/P1PQ1PPP/4K2R", line: ["d2d7", "e8f8", "d7f7"], san: ["Qd7+", "Kf8", "Qxf7#"] },
  { name: "Attraction", fen: "6rk/3b1p1p/1q2pPpQ/p2p4/Pp6/1P1P1R2/6PP/r3B2K", line: ["h6h7", "h8h7", "f3h3"], san: ["Qxh7+", "Kxh7", "Rh3#"] },
  { name: "Rook and queen", fen: "1r3rk1/p1p2p1R/2p1b3/2b1P2Q/7p/2Pq4/PP4PP/RN5K", line: ["h7h8", "g8g7", "h5h6"], san: ["Rh8+", "Kg7", "Qh6#"] },
  { name: "Discovered attack", fen: "8/pp1b1r1k/2nP2p1/3pp3/2qP1rPB/2P1R2Q/5P1P/5RK1", line: ["h4f6", "h7g8", "h3h8"], san: ["Bf6+", "Kg8", "Qh8#"] },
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

  // Plays line[from], then Black's reply if there is one.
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
  } else if (pz && busy) note = "Black replies…";
  else if (pz && misses >= 2) note = "Hint: start with the highlighted piece.";
  else if (pz && misses === 1) note = "Not that one. Try again.";
  else if (pz) note = `Puzzle of the day · White mates in ${mateIn}${ply ? ", your move" : ""}.`;

  return (
    <div className="card card--pad card--small">
      <div>
        <p className="eyebrow">Chess</p>
        <h3>1700 in bullet.</h3>
        <p>1400 in rapid. Both on Chess.com.</p>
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
