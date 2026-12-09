"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { Segmented } from "@/components/motion/Segmented";
import { cx } from "@/lib/cx";
import { CheckIcon, ChevronIcon, LockIcon, PauseIcon, PlayIcon, PrinterIcon, ReplayIcon, SearchIcon } from "@/components/site/Icons";

/*
 * A working miniature of the retrieval path, run in the browser on a synthetic corpus.
 * Real steps, small stand-ins: BM25 for full text, a concept map instead of an embedding
 * model, reciprocal rank fusion, and a scoring formula in place of a reranker.
 */

type Role = "supervisor" | "contractor";
type Rev = "4" | "5";
type Kind = "pdf" | "scan" | "video" | "sheet" | "slides" | "chat";
type Status = "ok" | "locked" | "superseded" | "archived" | "draft";
type Lane = "exact" | "keyword" | "meaning";

type Unit = {
  id: string;
  src: string;
  short: string;
  kind: Kind;
  loc: string;
  text: (rev: Rev) => string;
  excerpt: (rev: Rev) => string;
  access: "all" | "media" | "manager";
  state: (rev: Rev) => "active" | "superseded" | "archived" | "unpublished";
  authority: number;
  concepts: string[];
  claimKind?: string;
  claim?: (rev: Rev) => string;
  span?: string;
};

const dest = (rev: Rev) => (rev === "4" ? "Site Support" : "Operations Desk");

const UNITS: Unit[] = [
  {
    id: "proc-r4",
    src: "West Reprint Procedure",
    short: "Reprint procedure · rev 4",
    kind: "pdf",
    loc: "rev 4 · p. 3 · Routing",
    text: () => "West reprint procedure rev 4 routing. Label reprint requests for West-region sites are routed to Site Support. Submit the request in the site portal.",
    excerpt: () => "Label reprint requests for West-region sites are routed to Site Support.",
    access: "all",
    state: (r) => (r === "4" ? "active" : "superseded"),
    authority: 1,
    concepts: ["label_reprint", "label", "region_west", "routing", "site"],
    claimKind: "routing",
    claim: () => "For West sites, submit the request to Site Support.",
    span: "p. 3",
  },
  {
    id: "proc-r5",
    src: "West Reprint Procedure",
    short: "Reprint procedure · rev 5",
    kind: "pdf",
    loc: "rev 5 · p. 3 · Routing",
    text: () => "West reprint procedure rev 5 routing. Label reprint requests for West-region sites are routed to Operations Desk. Submit the request in the site portal.",
    excerpt: () => "Label reprint requests for West-region sites are routed to Operations Desk.",
    access: "all",
    state: (r) => (r === "5" ? "active" : "unpublished"),
    authority: 1,
    concepts: ["label_reprint", "label", "region_west", "routing", "site"],
    claimKind: "routing",
    claim: () => "For West sites, submit the request to Operations Desk.",
    span: "p. 3",
  },
  {
    id: "walkthrough",
    src: "Reprint Walkthrough",
    short: "Reprint walkthrough",
    kind: "video",
    loc: "02:14 · keyframe + OCR",
    text: () => "Reprint walkthrough video. Keyframe OCR: Labels, Reprint tile, blue printer icon. Transcript: tap the Reprint tile under Labels, then send it to site support.",
    excerpt: () => "Labels → Reprint · blue printer icon",
    access: "media",
    state: () => "active",
    authority: 0.8,
    concepts: ["label_reprint", "label", "ui", "routing"],
    claimKind: "ui",
    claim: () => "In the portal, choose Labels → Reprint, the tile with the blue printer icon.",
    span: "frame 02:14",
  },
  {
    id: "form",
    src: "Reprint Request Form",
    short: "Reprint request form",
    kind: "scan",
    loc: "Scanned · p. 1 · OCR",
    text: () => "Scanned reprint request form, OCR. West sites. Label reprint request. Label number required. Reason for reprint required. Supervisor initials.",
    excerpt: () => "Label no. (required) · Reason for reprint (required)",
    access: "all",
    state: () => "active",
    authority: 0.9,
    concepts: ["label_reprint", "label", "form", "region_west"],
    claimKind: "form",
    claim: () => "The request form needs the label number and the reason for the reprint.",
    span: "p. 1",
  },
  {
    id: "sites",
    src: "Site list",
    short: "Site list",
    kind: "sheet",
    loc: "Sites · row 17",
    text: () => "Site list. W17 Westgate, region West, supervisor on call. W18 Westfield, region West.",
    excerpt: () => "W17 · Westgate · region West",
    access: "all",
    state: () => "active",
    authority: 0.4,
    concepts: ["region_west", "site"],
    claimKind: "site",
    claim: () => "Site W17 (Westgate) is in the West region, so the West procedure applies.",
    span: "row 17",
  },
  {
    id: "deck",
    src: "Q2 Ops Training",
    short: "Q2 training deck",
    kind: "slides",
    loc: "Slide 12",
    text: () => "Q2 ops training. Label reprints: email the Print Room with the label number.",
    excerpt: () => "Label reprints: email the Print Room.",
    access: "all",
    state: () => "archived",
    authority: 0.3,
    concepts: ["label_reprint", "label", "routing"],
  },
  {
    id: "chat",
    src: "#west-ops",
    short: "#west-ops chat",
    kind: "chat",
    loc: "Message · 2 Dec",
    text: () => "anyone know where label reprints go now for west sites? pretty sure it's still site support",
    excerpt: () => "“pretty sure it’s still site support”",
    access: "all",
    state: () => "active",
    authority: 0.1,
    concepts: ["label_reprint", "label", "routing", "region_west", "site"],
  },
  {
    id: "jam",
    src: "Printer Jam Guide",
    short: "Printer jam guide",
    kind: "pdf",
    loc: "p. 2 · Clearing a jam",
    text: () => "Printer jam guide. If the label printer jams, open the side cover, remove the stuck labels, close the cover and print one test label before reprinting.",
    excerpt: () => "Open the side cover, remove the stuck labels, close it, print one test label.",
    access: "all",
    state: () => "active",
    authority: 1,
    concepts: ["printer_jam", "printer", "label", "cover"],
    claimKind: "jam",
    claim: () => "Open the side cover, remove the stuck labels, close it, and print one test label before reprinting.",
    span: "p. 2",
  },
  {
    id: "basics",
    src: "Printer Basics",
    short: "Printer basics video",
    kind: "video",
    loc: "00:48 · keyframe + OCR",
    text: () => "Printer basics video. Keyframe OCR: green latch, side cover. Transcript: press the green latch to open the side cover of the printer.",
    excerpt: () => "Green latch · side cover",
    access: "media",
    state: () => "active",
    authority: 0.8,
    concepts: ["printer_jam", "printer", "cover", "ui"],
    claimKind: "jam_ui",
    claim: () => "The side cover opens with the green latch.",
    span: "frame 00:48",
  },
  {
    id: "rates",
    src: "Contractor Rate Card",
    short: "Contractor rate card",
    kind: "sheet",
    loc: "Rates · rows 2–8",
    text: () => "Contractor rate card. Weekend contractor shift rates by site.",
    excerpt: () => "Weekend rates by site",
    access: "manager",
    state: () => "active",
    authority: 1,
    concepts: ["pay_rate", "contractor", "weekend", "shift"],
    claimKind: "rates",
    claim: () => "Weekend rates are listed by site in the rate card.",
    span: "rows 2–8",
  },
  {
    id: "holiday",
    src: "Holiday Coverage Policy",
    short: "Holiday coverage policy",
    kind: "pdf",
    loc: "p. 1 · Swaps",
    text: () => "Holiday coverage policy. Holiday shift swaps need supervisor sign-off 48 hours ahead.",
    excerpt: () => "Holiday shift swaps need supervisor sign-off 48 hours ahead.",
    access: "all",
    state: () => "active",
    authority: 1,
    concepts: ["holiday", "shift", "swap"],
    claimKind: "holiday",
    claim: () => "Holiday shift swaps need supervisor sign-off 48 hours ahead.",
    span: "p. 1",
  },
];

const KIND: Record<Kind, string> = { pdf: "PDF", scan: "Scan", video: "Video", sheet: "Sheet", slides: "Slides", chat: "Chat" };
const STATUS: Record<Status, string> = {
  ok: "Searchable",
  locked: "Restricted for this role",
  superseded: "Superseded by rev 5",
  archived: "Archived",
  draft: "Draft · not published",
};

const ALIAS: Record<string, string> = {
  reprint: "label_reprint", reprints: "label_reprint", reprinting: "label_reprint", reprinted: "label_reprint",
  label: "label", labels: "label",
  west: "region_west", westgate: "region_west", w17: "region_west",
  where: "routing", send: "routing", route: "routing", routed: "routing", submit: "routing", go: "routing", goes: "routing", queue: "routing",
  tile: "ui", button: "ui", tap: "ui", icon: "ui", screen: "ui", portal: "ui", click: "ui",
  jam: "printer_jam", jammed: "printer_jam", jams: "printer_jam", stuck: "printer_jam", clear: "printer_jam",
  printer: "printer", cover: "cover", latch: "cover",
  rate: "pay_rate", rates: "pay_rate", pay: "pay_rate", paid: "pay_rate", wage: "pay_rate",
  contractor: "contractor", contractors: "contractor",
  weekend: "weekend", saturday: "weekend", sunday: "weekend",
  holiday: "holiday", holidays: "holiday", shift: "shift", shifts: "shift", swap: "swap", swaps: "swap",
  site: "site", sites: "site", store: "site", location: "site",
  form: "form", forms: "form", fill: "form", required: "form", include: "form", paperwork: "form",
};
const TOPIC = new Set(["label_reprint", "printer_jam", "pay_rate", "holiday"]);
const STOP = new Set(
  "i im i'm a an the to do does did of in on at for and or is it its my me we our you your what whats what's which where when how who now use can should with this that be are there any get got need needs it's still please".split(" "),
);

const SAMPLES = [
  "Where do I send a label reprint at a West site, and which tile do I use?",
  "Site W17 needs a label reprint. Where does it go?",
  "The label printer jammed. How do I clear it?",
  "What's the weekend rate for contractors?",
  "When does the cafeteria close?",
];

const LANES: Array<{ k: Lane; label: string; sub: string; color: string; empty: string }> = [
  { k: "exact", label: "Exact", sub: "IDs and codes", color: "var(--viz-yellow)", empty: "No IDs or codes in the question." },
  { k: "keyword", label: "Keywords", sub: "BM25 full text", color: "var(--accent)", empty: "No shared words." },
  { k: "meaning", label: "Meaning", sub: "Concept vectors", color: "var(--viz-green)", empty: "Nothing close in meaning." },
];

const STAGES = [
  { t: "Read the session", d: "Role comes from the verified session, never from the prompt. Access and freshness filters run before anything is searched." },
  { t: "Understand the question", d: "Words map to the company’s own terms, so “print again” and “reprint” land on the same procedure." },
  { t: "Search three ways", d: "Exact IDs, keywords and meaning run in parallel over every format: PDF paragraphs, scanned pages and video keyframes read with OCR, spreadsheet rows, chat." },
  { t: "Fuse the rankings", d: "Reciprocal rank fusion: each channel votes 1 / (60 + rank). Agreement across channels beats one loud score." },
  { t: "Rerank and pick evidence", d: "Relevance × source authority. A procedure outranks a slide, and chat can point to a source but never be one." },
  { t: "Write the answer", d: "Each sentence comes from one piece of evidence and carries its citation." },
  { t: "Verify every citation", d: "Before anything is shown: retrieved in this request, still allowed, still current, and the page, row or frame exists." },
];

const THRESHOLD = 0.38;
const PACE = [4200, 4200, 5600, 4800, 5600, 4800, 4600];
const RRF_K = 60;
const MAX_RRF = 3 / (RRF_K + 1);
const ORDER = ["site", "routing", "ui", "form", "jam", "jam_ui", "holiday", "rates"];

const stem = (w: string) => {
  let s = w;
  if (s.length > 5 && s.endsWith("ing")) s = s.slice(0, -3);
  else if (s.length > 4 && s.endsWith("ed")) s = s.slice(0, -2);
  else if (s.length > 3 && s.endsWith("s") && !s.endsWith("ss")) s = s.slice(0, -1);
  if (s.length > 3 && s[s.length - 1] === s[s.length - 2]) s = s.slice(0, -1);
  return s;
};
const words = (s: string) => s.toLowerCase().replace(/[’']/g, "").match(/[a-z0-9-]+/g) ?? [];
const terms = (s: string) => words(s).filter((w) => !STOP.has(w)).map(stem);

type Hit = { unit: Unit; score: number; norm: number };
type Fused = { unit: Unit; rrf: number; parts: Partial<Record<Lane, number>>; meaning: number; keyword: number; exact: number };
type Ranked = Fused & { final: number; keep: boolean; reason: string };
type Claim = { n: number; unit: Unit; text: string; note?: string };

function runPipeline(question: string, role: Role, rev: Rev) {
  // 1. Session: access and freshness filters, before search.
  const corpus = UNITS.map((u) => {
    const st = u.state(rev);
    const allowed = u.access === "all" || (u.access === "media" && role === "supervisor");
    const status: Status = !allowed ? "locked" : st === "superseded" ? "superseded" : st === "archived" ? "archived" : st === "unpublished" ? "draft" : "ok";
    return { unit: u, status };
  });
  const searchable = corpus.filter((c) => c.status === "ok").map((c) => c.unit);

  // 2. Understand: tokens, aliases, concepts.
  const raw = question.match(/[A-Za-z0-9’'-]+/g) ?? [];
  const norm = raw.map((w) => w.toLowerCase().replace(/[’']/g, ""));
  // Phrases the company says differently: "print it again" is a reprint.
  const phrase = new Map<number, string>();
  norm.forEach((w, i) => {
    if (!/^print(ed|ing|s)?$/.test(w)) return;
    const j = norm.slice(i + 1, i + 5).indexOf("again");
    if (j >= 0) {
      phrase.set(i, "label_reprint");
      phrase.set(i + 1 + j, "label_reprint");
    }
  });
  const tokens = raw.map((w, i) => {
    const n = norm[i];
    const concept = (phrase.get(i) ?? ALIAS[n]) as string | undefined;
    return { raw: w, stop: STOP.has(n) && !concept, concept };
  });
  const concepts = [...new Set(tokens.map((t) => t.concept).filter(Boolean) as string[])];
  const ids = [...new Set((question.match(/\b(w\d{2,}|rev\s?\d|[a-z]{2}-\d+)\b/gi) ?? []).map((x) => x.toLowerCase().replace(/\s/g, " ")))];

  // 3. Search three ways, only over what this session may see.
  const qTerms = [...new Set(terms(question))];
  const docs = UNITS.map((u) => ({ u, t: terms(u.text(rev)) }));
  const avg = docs.reduce((a, d) => a + d.t.length, 0) / docs.length;
  const df = (term: string) => docs.filter((d) => d.t.includes(term)).length;
  const bm25 = (u: Unit) => {
    const t = docs.find((d) => d.u === u)!.t;
    return qTerms.reduce((s, term) => {
      const tf = t.filter((x) => x === term).length;
      if (!tf) return s;
      return s + (idf(term) * tf * 2.2) / (tf + 1.2 * (0.25 + (0.75 * t.length) / avg));
    }, 0);
  };
  const idf = (term: string) => Math.log(1 + (docs.length - df(term) + 0.5) / (df(term) + 0.5));
  const qIdf = qTerms.reduce((a, t) => a + idf(t), 0);
  const coverage = (u: Unit) => {
    if (!qIdf) return 0;
    const t = docs.find((d) => d.u === u)!.t;
    return qTerms.filter((x) => t.includes(x)).reduce((a, x) => a + idf(x), 0) / qIdf;
  };
  const w = (c: string) => (TOPIC.has(c) ? 3 : 1);
  const qW = concepts.reduce((a, c) => a + w(c), 0);
  const meaning = (u: Unit) => {
    if (!qW) return 0;
    const uW = u.concepts.reduce((a, c) => a + w(c), 0);
    const inter = u.concepts.filter((c) => concepts.includes(c)).reduce((a, c) => a + w(c), 0);
    return inter / Math.sqrt(qW * uW);
  };
  const exact = (u: Unit) => ids.filter((id) => u.text(rev).toLowerCase().includes(id)).length;

  const lane = (f: (u: Unit) => number): Hit[] => {
    const hits = searchable.map((u) => ({ unit: u, score: f(u) })).filter((h) => h.score > 0.001).sort((a, b) => b.score - a.score).slice(0, 5);
    const max = hits[0]?.score || 1;
    return hits.map((h) => ({ ...h, norm: h.score / max }));
  };
  const lanes: Record<Lane, Hit[]> = { exact: lane(exact), keyword: lane(bm25), meaning: lane(meaning) };

  // 4. Fuse with reciprocal rank fusion.
  const map = new Map<string, Fused>();
  (Object.keys(lanes) as Lane[]).forEach((k) =>
    lanes[k].forEach((h, i) => {
      const f = map.get(h.unit.id) ?? { unit: h.unit, rrf: 0, parts: {}, meaning: meaning(h.unit), keyword: coverage(h.unit), exact: exact(h.unit) };
      const v = 1 / (RRF_K + i + 1);
      f.parts[k] = v;
      f.rrf += v;
      map.set(h.unit.id, f);
    }),
  );
  const fused = [...map.values()].sort((a, b) => b.rrf - a.rrf).slice(0, 6);

  // 5. Rerank: relevance × authority, then keep the best evidence per fact.
  const qTopics = concepts.filter((c) => TOPIC.has(c));
  const seen = new Set<string>();
  const ranked: Ranked[] = fused
    .map((f) => {
      const rel = 0.6 * f.meaning + 0.4 * Math.sqrt(f.keyword) + (f.exact ? 0.15 : 0);
      // A source about a different task (a jam guide for a routing question) is marked down.
      const uTopics = f.unit.concepts.filter((c) => TOPIC.has(c));
      const offTopic = qTopics.length > 0 && uTopics.length > 0 && !uTopics.some((c) => qTopics.includes(c));
      return { ...f, final: Math.min(1, rel * (0.55 + 0.45 * f.unit.authority) * (offTopic ? 0.6 : 1)), keep: false, reason: "" };
    })
    .sort((a, b) => b.final - a.final)
    .map((r) => {
      if (r.final < THRESHOLD) return { ...r, reason: "Below threshold" };
      if (!r.unit.claim) return { ...r, reason: r.unit.kind === "chat" ? "Chat can’t be cited" : "Not citable" };
      if (seen.has(r.unit.claimKind!)) return { ...r, reason: "Duplicate fact" };
      if (seen.size >= 4) return { ...r, reason: "Context budget" };
      seen.add(r.unit.claimKind!);
      return { ...r, keep: true, reason: "Kept" };
    });

  // 6. Compose: one sentence per kept piece of evidence, in a sensible order.
  const kept = ranked.filter((r) => r.keep).sort((a, b) => ORDER.indexOf(a.unit.claimKind!) - ORDER.indexOf(b.unit.claimKind!));
  const claims: Claim[] = kept.map((r, i) => ({
    n: i + 1,
    unit: r.unit,
    text: r.unit.claim!(rev),
    note:
      r.unit.id === "walkthrough" && rev === "5"
        ? "Its narration still says “site support”. The frame is cited for the tile only, so it can’t override the procedure."
        : undefined,
  }));
  const wantsUi = concepts.includes("ui");
  const hasUi = kept.some((r) => r.unit.claimKind === "ui" || r.unit.claimKind === "jam_ui");
  const partial = claims.length > 0 && wantsUi && !hasUi && role === "contractor";
  const abstain = claims.length === 0;

  return { corpus, searchable, tokens, concepts, ids, lanes, fused, ranked, claims, partial, abstain };
}

type Result = ReturnType<typeof runPipeline>;

const Kind = ({ k }: { k: Kind }) => <span className={`rl-kind k-${k}`}>{KIND[k]}</span>;

function StageView({ i, res, role }: { i: number; res: Result; role: Role }) {
  if (i === 0)
    return (
      <div className="rl-s0">
        <div className="rl-who">
          <span className="rl-av">{role === "supervisor" ? "WS" : "TC"}</span>
          <div>
            <b>{role === "supervisor" ? "West supervisor" : "Temporary contractor"}</b>
            <small>Site W17 · access: procedures{role === "supervisor" ? ", training media" : ""}</small>
          </div>
          <span className="rl-count">
            {res.searchable.length} of {UNITS.length} searchable
          </span>
        </div>
        <ul className="rl-corpus">
          {res.corpus.map((c, n) => (
            <motion.li key={c.unit.id} className={cx("rl-doc", `is-${c.status}`)} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: n * 0.04 }}>
              <Kind k={c.unit.kind} />
              <b>{c.unit.short}</b>
              <small>{c.unit.loc}</small>
              <motion.em initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.45 + n * 0.05 }}>
                {c.status === "locked" && <LockIcon />}
                {STATUS[c.status]}
              </motion.em>
            </motion.li>
          ))}
        </ul>
      </div>
    );

  if (i === 1)
    return (
      <div className="rl-s1">
        <div className="rl-tokens">
          {res.tokens.map((t, n) => (
            <motion.span key={n} className={cx("rl-tok", t.stop && "is-stop", t.concept && "is-concept")} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: n * 0.035 }}>
              {t.raw}
              {t.concept && (
                <motion.i initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 + n * 0.035 }}>
                  {t.concept}
                </motion.i>
              )}
            </motion.span>
          ))}
        </div>
        <p className="rl-concepts">
          {res.concepts.length ? (
            <>
              Searching for <b>{res.concepts.length}</b> company terms{res.ids.length ? <> and <b>{res.ids.length}</b> exact ID</> : null}.
            </>
          ) : (
            "No company terms recognized. Keyword search still runs."
          )}
        </p>
      </div>
    );

  if (i === 2)
    return (
      <div className="rl-lanes">
        {LANES.map((l, li) => (
          <div key={l.k} className="rl-lane" style={{ "--lc": l.color } as React.CSSProperties}>
            <header>
              <b>{l.label}</b>
              <small>{l.sub}</small>
            </header>
            {res.lanes[l.k].length ? (
              <ol>
                {res.lanes[l.k].map((h, n) => (
                  <motion.li key={h.unit.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: li * 0.12 + n * 0.07 }}>
                    <Kind k={h.unit.kind} />
                    <span className="rl-t">{h.unit.short}</span>
                    <span className="rl-bar">
                      <motion.i initial={{ width: 0 }} animate={{ width: `${h.norm * 100}%` }} transition={{ duration: 0.6, delay: 0.15 + li * 0.12 + n * 0.07 }} />
                    </span>
                  </motion.li>
                ))}
              </ol>
            ) : (
              <p className="rl-empty">{l.empty}</p>
            )}
          </div>
        ))}
      </div>
    );

  if (i === 3)
    return res.fused.length ? (
      <div className="rl-s3">
        <ol className="rl-rows">
          {res.fused.map((f, n) => (
            <motion.li key={f.unit.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: n * 0.06 }}>
              <span className="rl-rank">{n + 1}</span>
              <Kind k={f.unit.kind} />
              <span className="rl-t">{f.unit.short}</span>
              <span className="rl-stack">
                {LANES.map((l) =>
                  f.parts[l.k] ? (
                    <motion.i
                      key={l.k}
                      style={{ background: l.color }}
                      initial={{ width: 0 }}
                      animate={{ width: `${(f.parts[l.k]! / MAX_RRF) * 100}%` }}
                      transition={{ duration: 0.55, delay: 0.2 + n * 0.06 }}
                    />
                  ) : null,
                )}
              </span>
              <span className="rl-sc num">{f.rrf.toFixed(3)}</span>
            </motion.li>
          ))}
        </ol>
        <div className="rl-legend">
          {LANES.map((l) => (
            <span key={l.k}>
              <i style={{ background: l.color }} />
              {l.label}
            </span>
          ))}
        </div>
      </div>
    ) : (
      <p className="rl-empty rl-empty--big">No candidates to fuse.</p>
    );

  if (i === 4)
    return res.ranked.length ? (
      <ol className="rl-rows rl-rerank">
        {res.ranked.map((r, n) => (
          <motion.li key={r.unit.id} className={r.keep ? "is-keep" : "is-drop"} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: n * 0.07 }}>
            <Kind k={r.unit.kind} />
            <span className="rl-t">
              {r.unit.short}
              <small>authority ×{(0.55 + 0.45 * r.unit.authority).toFixed(2)}</small>
            </span>
            <span className="rl-bar rl-bar--thr">
              <motion.i initial={{ width: 0 }} animate={{ width: `${r.final * 100}%` }} transition={{ duration: 0.6, delay: 0.15 + n * 0.07 }} />
              <b style={{ left: `${THRESHOLD * 100}%` }} />
            </span>
            <motion.span className="rl-verdict" initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.7 + n * 0.07 }}>
              {r.reason}
            </motion.span>
          </motion.li>
        ))}
      </ol>
    ) : (
      <p className="rl-empty rl-empty--big">Nothing to rerank.</p>
    );

  if (i === 5)
    return res.abstain ? (
      <div className="rl-compose">
        <p className="rl-abstain">No kept evidence, so no answer is written. The system says so instead of guessing.</p>
      </div>
    ) : (
      <ul className="rl-compose">
        {res.claims.map((c, n) => (
          <motion.li key={c.unit.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: n * 0.35 }}>
            <p>
              {c.text}
              <sup>{c.n}</sup>
            </p>
            <span className="rl-from">
              <i>{c.n}</i>
              <Kind k={c.unit.kind} />
              {c.unit.src} · {c.unit.loc}
            </span>
          </motion.li>
        ))}
      </ul>
    );

  return res.abstain ? (
    <p className="rl-empty rl-empty--big">Nothing to cite. The answer abstains.</p>
  ) : (
    <ul className="rl-verify">
      {res.claims.map((c, n) => (
        <li key={c.unit.id}>
          <b>
            <i>{c.n}</i>
            {c.unit.short}
          </b>
          <div className="rl-checks">
            {["Retrieved this request", `Allowed for ${role === "supervisor" ? "supervisor" : "contractor"}`, "Current revision", `${c.unit.span} exists`].map((k, m) => (
              <motion.span key={k} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: n * 0.35 + m * 0.14, type: "spring", stiffness: 420, damping: 24 }}>
                <CheckIcon />
                {k}
              </motion.span>
            ))}
          </div>
          {c.note && <p>{c.note}</p>}
        </li>
      ))}
    </ul>
  );
}

function Evidence({ c, rev }: { c: Claim; rev: Rev }) {
  const u = c.unit;
  return (
    <article className="rl-ev">
      <header>
        <i>{c.n}</i>
        <div>
          <b>{u.src}</b>
          <small>{u.loc}</small>
        </div>
        <Kind k={u.kind} />
      </header>
      {u.kind === "pdf" && (
        <div className="rl-ev-page">
          <span className="rl-ln" />
          <span className="rl-ln s" />
          <p>{u.excerpt(rev)}</p>
          <span className="rl-ln" />
        </div>
      )}
      {u.kind === "video" && (
        <div className="rl-ev-frame">
          <div className="rl-ev-tiles">
            <span>
              <PrinterIcon />
              Print
            </span>
            <span className="is-target">
              <PrinterIcon />
              {u.id === "walkthrough" ? "Reprint" : "Latch"}
            </span>
            <span>Void</span>
          </div>
          <small>{u.loc.split(" · ")[0]} · OCR: {u.excerpt(rev)}</small>
        </div>
      )}
      {u.kind === "scan" && (
        <div className="rl-ev-scan">
          <span className="rl-scan-h">REPRINT REQUEST · WEST SITES</span>
          <span className="rl-scan-f is-hl">
            Label no. <i />
          </span>
          <span className="rl-scan-f is-hl">
            Reason for reprint <i />
          </span>
          <span className="rl-scan-f">
            Supervisor initials <i />
          </span>
          <small>OCR · 2 required fields</small>
        </div>
      )}
      {u.kind === "sheet" && (
        <div className="rl-ev-sheet">
          <span>W16 · Weston · region West</span>
          <span className="is-hl">{u.excerpt(rev)}</span>
          <span>W18 · Westfield · region West</span>
        </div>
      )}
    </article>
  );
}

export function RetrievalLab() {
  const [role, setRole] = useState<Role>("supervisor");
  const [rev, setRev] = useState<Rev>("4");
  const [draft, setDraft] = useState(SAMPLES[0]);
  const [asked, setAsked] = useState(SAMPLES[0]);
  const [run, setRun] = useState(0);
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [finished, setFinished] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLOListElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.25 });
  const visible = useInView(ref, { amount: 0.15 });
  const reduce = useReducedMotion();
  const res = useMemo(() => runPipeline(asked, role, rev), [asked, role, rev]);
  const last = STAGES.length - 1;

  // A new question, role or revision starts the walkthrough again from step 1.
  useEffect(() => {
    setAt(reduce ? last : 0);
    setFinished(!!reduce);
    setPlaying(!reduce);
  }, [res, run, reduce, last]);

  // Autoplay: one step at a time, only while the lab is on screen and not paused.
  const live = seen && visible && playing;
  useEffect(() => {
    if (!live) return;
    const t = window.setTimeout(() => {
      if (at < last) setAt(at + 1);
      else {
        setPlaying(false);
        setFinished(true);
      }
    }, PACE[at]);
    return () => window.clearTimeout(t);
  }, [live, at, last]);

  const go = (n: number) => {
    const v = Math.max(0, Math.min(last, n));
    setPlaying(false);
    setAt(v);
    if (v === last) setFinished(true);
  };
  const toggle = () => {
    if (playing) return setPlaying(false);
    if (finished && at === last) {
      setFinished(false);
      setAt(0);
    }
    setPlaying(true);
  };

  const ask = (q: string) => {
    const v = q.trim();
    if (!v) return;
    setDraft(v);
    setAsked(v);
    setRun((r) => r + 1);
  };
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    ask(draft);
  };

  const shown = at;
  const done = finished;
  const started = seen;

  // On narrow screens the rail scrolls sideways: keep the current step in view without moving the page.
  useEffect(() => {
    const rail = railRef.current;
    if (!rail || rail.scrollWidth <= rail.clientWidth) return;
    const el = rail.querySelector<HTMLElement>(".is-shown");
    if (el) rail.scrollTo({ left: el.offsetLeft - 12, behavior: reduce ? "auto" : "smooth" });
  }, [shown, reduce]);

  return (
    <div className="demo rl" ref={ref} data-spot="">
      <div className="demo-bar">
        <div className="demo-ctrl">
          <span className="demo-ctrl-k">Ask as</span>
          <Segmented id="rl-role" label="Ask as" size="sm" value={role} onChange={setRole} options={[{ value: "supervisor", label: "West supervisor" }, { value: "contractor", label: "Contractor · no media" }]} />
        </div>
        <div className="demo-ctrl">
          <span className="demo-ctrl-k">Procedure</span>
          <Segmented id="rl-rev" label="Procedure" size="sm" value={rev} onChange={setRev} options={[{ value: "4", label: "Revision 4" }, { value: "5", label: "Publish revision 5" }]} />
        </div>
        <button type="button" className="demo-btn" onClick={() => setRun((r) => r + 1)}>
          <ReplayIcon />
          Replay
        </button>
      </div>

      <div className="rl-ask">
        <form onSubmit={onSubmit} className="rl-form">
          <SearchIcon />
          <label htmlFor="rl-q" className="sr-only">
            Ask a question
          </label>
          <input id="rl-q" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Ask about reprints, printer jams, shifts…" autoComplete="off" maxLength={160} />
          <button type="submit" className="rl-go" disabled={!draft.trim()}>
            Ask
          </button>
        </form>
        <div className="rl-samples" aria-label="Sample questions">
          {SAMPLES.map((s) => (
            <button key={s} type="button" className={cx("rl-sample", asked === s && "is-on")} onClick={() => ask(s)}>
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="rl-main">
        <ol className="rl-rail" ref={railRef} aria-label="Pipeline stages">
          {STAGES.map((s, n) => (
            <li key={s.t}>
              <button
                type="button"
                className={cx("rl-step", (n < at || (done && n === at)) && "is-done", n === at && !done && "is-on", shown === n && "is-shown")}
                onClick={() => go(n)}
                aria-current={shown === n ? "step" : undefined}
              >
                <span className="rl-step-n">{n < at || (done && n === at) ? <CheckIcon /> : n + 1}</span>
                <span className="rl-step-t">{s.t}</span>
                {n === at && live && <span key={`${at}-${run}-${asked}-${role}-${rev}`} className="rl-step-prog" style={{ animationDuration: `${PACE[at]}ms` }} />}
              </button>
            </li>
          ))}
        </ol>
        <div className="rl-canvas">
          <div className="rl-player" role="group" aria-label="Walkthrough controls">
            <button type="button" className="rl-pbtn" onClick={() => go(at - 1)} disabled={at === 0} aria-label="Previous step">
              <ChevronIcon style={{ transform: "scaleX(-1)" }} />
            </button>
            <button type="button" className="rl-pbtn rl-pbtn--main" onClick={toggle} aria-label={playing ? "Pause" : "Play"}>
              {playing ? <PauseIcon /> : <PlayIcon />}
              <span>{playing ? "Pause" : finished && at === last ? "Play again" : "Play"}</span>
            </button>
            <button type="button" className="rl-pbtn" onClick={() => go(at + 1)} disabled={at === last} aria-label="Next step">
              <ChevronIcon />
            </button>
          </div>
          <div aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={`${shown}-${run}-${asked}-${role}-${rev}`}
              initial={{ opacity: 0, y: 10, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -8, filter: "blur(4px)", transition: { duration: 0.15 } }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="rl-canvas-h">
                <span>Step {shown + 1} of {STAGES.length}</span>
                <b>{STAGES[shown].t}</b>
                <p>{STAGES[shown].d}</p>
              </div>
              {started && <StageView i={shown} res={res} role={role} />}
            </motion.div>
          </AnimatePresence>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {done && (
          <motion.div className="rl-result" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}>
            <div className="rl-final">
              <span className="rl-final-k">What the {role === "supervisor" ? "supervisor" : "contractor"} sees</span>
              {res.abstain ? (
                <p>I couldn’t find an approved source for that in what you can access. I’d rather not guess.</p>
              ) : (
                <p>
                  {res.claims.map((c) => (
                    <span key={c.unit.id}>
                      {c.text}
                      <sup>{c.n}</sup>{" "}
                    </span>
                  ))}
                  {res.partial && <span className="rl-partial">I can’t verify the screen in your view.</span>}
                </p>
              )}
            </div>
            {!res.abstain && (
              <div className="rl-evs">
                {res.claims.map((c) => (
                  <Evidence key={c.unit.id} c={c} rev={rev} />
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <p className="demo-foot">
        Runs in your browser on a synthetic corpus of {UNITS.length} sources. Small stand-ins keep it honest: BM25 for full text, a concept map instead of an embedding model, and a scoring formula instead of a reranker.
      </p>
    </div>
  );
}
