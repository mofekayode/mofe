"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { cx } from "@/lib/cx";

type Change = "paragraph" | "heading" | "new" | "effective" | "revoked" | "model";
type U = "reuse" | "embed" | "near" | "new" | "swap" | "revoked" | "purged" | "parallel" | "empty";

const CHANGES: Record<Change, { label: string; does: string; fails: string; rule: string }> = {
  paragraph: {
    label: "One paragraph changes",
    does: "Diff stable sections and representation hashes. Reuse vectors for identical approved inputs; reprocess the split, contextual summary and neighbouring windows that actually depend on the change.",
    fails: "A caption or OCR change can invalidate a vector even when the original image bytes are identical.",
    rule: "Hash what you indexed, not just the raw text.",
  },
  heading: {
    label: "A heading is renamed",
    does: "The indexed breadcrumb changes for every child chunk, so every child is re-embedded even though its own paragraph text didn’t change.",
    fails: "A checksum of raw paragraph text alone misses this and silently serves stale context.",
    rule: "The breadcrumb is part of the representation.",
  },
  new: {
    label: "New document arrives",
    does: "Record the event and an outbox item atomically, fetch from the trusted connector, build the revision in staging, reconcile with periodic polling.",
    fails: "Duplicates converge on the same revision. Cursors advance only when the work is durably recorded.",
    rule: "Staging first; nothing is current until validated.",
  },
  effective: {
    label: "A version becomes effective",
    does: "Validate counts, evidence spans, scope, ACLs and regression queries. In one transaction activate the new index version and retire the old one. Invalidate caches by epoch.",
    fails: "If staging fails, show last-verified freshness under an explicit policy. Never silently serve an old rule as current.",
    rule: "Activation is a single transaction.",
  },
  revoked: {
    label: "Access is revoked",
    does: "Immediately mark affected material unservable in the permission layer: retrieval, cached answers and previews are denied. A retriable job then purges rows, vectors, crops, transcripts and caches.",
    fails: "Revocation outranks availability. For strict sources, use short access leases and fail closed if freshness can’t be established.",
    rule: "Deny first, purge second.",
  },
  model: {
    label: "Embedding model changes",
    does: "A new embedding space builds a parallel index, dual-runs a fixed evaluation set, then switches an alias after acceptance.",
    fails: "A provider change creates a new space even when dimensions match. Rollback must never restore revoked access or a withdrawn policy.",
    rule: "Never compare raw distances across spaces.",
  },
};

const DOCS = ["West Reprint Procedure", "Reprint Walkthrough", "Returns SOP"];

function stateFor(c: Change, d: number, k: number, phase: number): U {
  if (d === 2 && c !== "new") return "empty";
  switch (c) {
    case "paragraph":
      return d === 0 && k === 2 ? "embed" : d === 0 && (k === 1 || k === 3) ? "near" : "reuse";
    case "heading":
      return d === 0 && k >= 4 ? "embed" : "reuse";
    case "new":
      return d === 2 ? "new" : "reuse";
    case "effective":
      return d === 0 ? "swap" : "reuse";
    case "revoked":
      return d === 1 ? (phase ? "purged" : "revoked") : "reuse";
    case "model":
      return "parallel";
  }
}

export function ChangeSim() {
  const [c, setC] = useState<Change>("paragraph");
  const [phase, setPhase] = useState(0);
  const info = CHANGES[c];

  useEffect(() => {
    setPhase(0);
    if (c !== "revoked") return;
    const t = window.setTimeout(() => setPhase(1), 1400);
    return () => window.clearTimeout(t);
  }, [c]);

  const grid = DOCS.map((_, d) => Array.from({ length: 8 }, (_, k) => stateFor(c, d, k, phase)));
  const embedded = grid.flat().filter((u) => u === "embed" || u === "near" || u === "new").length;
  const total = grid.flat().filter((u) => u !== "empty").length;

  return (
    <div className="csim">
      <div className="csim-tabs" role="radiogroup" aria-label="Choose a change">
        {(Object.keys(CHANGES) as Change[]).map((k) => (
          <button key={k} type="button" role="radio" aria-checked={k === c} className={cx("csim-tab", k === c && "is-on")} onClick={() => setC(k)}>
            {k === c && <motion.span layoutId="csim-pill" className="csim-pill" transition={{ type: "spring", stiffness: 500, damping: 40 }} />}
            <span>{CHANGES[k].label}</span>
          </button>
        ))}
      </div>

      <div className="csim-body">
        <div className="csim-grid" aria-hidden>
          {DOCS.map((name, d) => (
            <div key={name} className={cx("csim-doc", grid[d][0] === "empty" && "is-empty", c === "model" && "is-parallel")}>
              <span className="csim-doc-name">
                {name}
                {d === 0 && c === "effective" && <em> · rev 5 live</em>}
              </span>
              <div className="csim-units">
                {grid[d].map((u, k) => (
                  <span key={k} className={cx("u", `u--${u}`)} style={{ "--i": d * 8 + k } as React.CSSProperties} />
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="csim-copy" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={c}
              initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -6, transition: { duration: 0.12 } }}
              transition={{ duration: 0.35 }}
            >
              <p className="csim-rule">{info.rule}</p>
              <dl>
                <dt>What the pipeline does</dt>
                <dd>{info.does}</dd>
                <dt>Failure behavior</dt>
                <dd>{info.fails}</dd>
              </dl>
              <p className="csim-count">
                {c === "revoked"
                  ? phase
                    ? "Unservable immediately · purge complete"
                    : "Unservable immediately · purge job running…"
                  : c === "model"
                    ? "Parallel index · alias switches after the eval passes"
                    : c === "effective"
                      ? "Index epoch advanced · caches invalidated"
                      : `${embedded} of ${total} units re-embedded · the rest reused`}
              </p>
            </motion.div>
          </AnimatePresence>
          <ul className="csim-legend" aria-hidden>
            <li><i className="u u--reuse" />Reused</li>
            <li><i className="u u--embed" />Re-embedded</li>
            <li><i className="u u--near" />Neighbour window</li>
            <li><i className="u u--revoked" />Unservable</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
