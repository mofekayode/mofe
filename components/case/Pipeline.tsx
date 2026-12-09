"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { Segmented } from "@/components/motion/Segmented";
import { cx } from "@/lib/cx";

type Stage = { t: string; d: string };
type Path = "indexing" | "answering";

const PATHS: Record<Path, { intro: string; stages: Stage[] }> = {
  indexing: {
    intro: "Runs when a source changes. Throughput and correctness matter more than latency.",
    stages: [
      { t: "Source change", d: "A document, recording or permission changes in the source system." },
      { t: "Authenticated connector", d: "Verify the webhook where supported, and reconcile with periodic polling so a dropped notification is still caught." },
      { t: "Durable event", d: "Record the source event and an outbox item atomically. Duplicates converge on the same source revision." },
      { t: "Fetch version and access rules", d: "Fetch from the trusted connector with its ACL version. A delayed older event can never reactivate superseded content." },
      { t: "Parse into evidence", d: "Split by structure: headings and steps for PDFs, row groups for tables, timestamps for audio, keyframes with OCR for video." },
      { t: "Normalize entities", d: "Resolve aliases to stable IDs: “print again” → label_reprint, site W17 → region WEST. Ambiguous merges go to a steward." },
      { t: "Embed changed units", d: "Hash the exact indexed representation. Reuse identical vectors in the same space; re-embed only what changed." },
      { t: "Validate", d: "Counts, usable evidence spans, scope, ACLs and targeted regression queries before anything goes live." },
      { t: "Publish versioned index", d: "Activate the new version and retire the old one in one transaction, then invalidate caches by document, ontology and index epoch." },
    ],
  },
  answering: {
    intro: "Runs on every question. Permission comes first, and the answer must point at its evidence.",
    stages: [
      { t: "Authenticate user", d: "Derive tenant and role from the verified session, never from anything in the prompt." },
      { t: "Resolve scope and intent", d: "Match process aliases, site and effective date. If the site is ambiguous and procedures diverge, ask which site." },
      { t: "Retrieve authorized evidence", d: "Exact match for IDs and codes, full-text for literal wording, dense vectors for paraphrase. All filtered by access first." },
      { t: "Fuse rankings", d: "Reciprocal rank fusion over up to ~30 candidates per channel (a tunable pilot seed). Deduplicate passages and repeated frames." },
      { t: "Rerank candidates", d: "A reranker scores roughly 12–20 query/evidence pairs and keeps 4–8 units within the context budget." },
      { t: "Assemble evidence packet", d: "Expand neighbouring context only within the same version, tenant and ACL. Keep each claim’s provenance separate." },
      { t: "Generate claim-linked answer", d: "Every claim carries evidence IDs. Missing or equally authoritative conflicting evidence → clarify, answer partially or abstain." },
      { t: "Verify, then authorize preview", d: "Check each ID was retrieved, is still authorized and active, and that the page or timestamp exists. Sign short-lived preview URLs after a fresh access check." },
    ],
  },
};

export function Pipeline() {
  const [path, setPath] = useState<Path>("answering");
  const [i, setI] = useState(0);
  const [auto, setAuto] = useState(true);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.4 });
  const reduce = useReducedMotion();
  const stages = PATHS[path].stages;

  useEffect(() => {
    if (!auto || !inView || reduce) return;
    const id = window.setInterval(() => setI((x) => (x + 1) % stages.length), 1700);
    return () => window.clearInterval(id);
  }, [auto, inView, reduce, stages.length]);

  return (
    <div className="pipe" ref={ref}>
      <div className="pipe-top">
        <Segmented
          id="pipe-path"
          label="Choose a path"
          value={path}
          onChange={(p) => {
            setPath(p);
            setI(0);
          }}
          options={[
            { value: "answering", label: "Answering path" },
            { value: "indexing", label: "Indexing path" },
          ]}
        />
        <p className="pipe-intro">{PATHS[path].intro}</p>
      </div>

      <ol
        className="pipe-track"
        style={{ "--cols": Math.ceil(stages.length / 2) } as React.CSSProperties}
        onPointerEnter={() => setAuto(false)}
      >
        {stages.map((s, k) => (
          <li key={`${path}-${k}`}>
            <button
              type="button"
              className={cx("pipe-node", k === i && "is-on", k < i && "is-past")}
              aria-pressed={k === i}
              onClick={() => {
                setAuto(false);
                setI(k);
              }}
            >
              {k === i && <motion.span layoutId="pipe-hl" className="pipe-hl" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
              <span className="pipe-n">{String(k + 1).padStart(2, "0")}</span>
              <span className="pipe-t">{s.t}</span>
            </button>
          </li>
        ))}
      </ol>

      <div className="pipe-detail" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`${path}-${i}`}
            initial={{ opacity: 0, x: 12, filter: "blur(4px)" }}
            animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, x: -8, transition: { duration: 0.12 } }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="pipe-detail-k">
              Step {i + 1} of {stages.length}
            </span>
            <b>{stages[i].t}</b>
            <p>{stages[i].d}</p>
          </motion.div>
        </AnimatePresence>
        <button type="button" className="pipe-auto" onClick={() => setAuto((a) => !a)} aria-pressed={auto}>
          {auto ? "Pause tour" : "Resume tour"}
        </button>
      </div>
    </div>
  );
}
