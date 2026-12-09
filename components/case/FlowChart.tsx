"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { cx } from "@/lib/cx";
import { PlayIcon } from "@/components/site/Icons";

type NodeId = "in" | "extract" | "clarify" | "price" | "review" | "approve" | "intent" | "outcome" | "sent" | "reconcile";

const NODES: Record<NodeId, { t: string; d: string; human?: boolean; code?: boolean }> = {
  in: { t: "Verified inbound event", d: "A database constraint makes the provider event unique per tenant and connector. Manual requests use the same intake command, schema and scope rules." },
  extract: { t: "Extract lines, look up catalog", d: "The requirements agent extracts literal quantities and units with source locations; the catalog agent resolves SKUs and pack sizes. Independent resolved lines run in bounded parallel batches." },
  clarify: { t: "Request clarification", d: "Creates a reviewer task. It cannot send email. The graph pauses at an interrupt until a verified reply or a recorded phone clarification resumes the same thread.", human: true },
  price: { t: "Price in ERP", d: "Deterministic code reads customer, currency, terms and stock. Decimal or minor units, versioned rounding. No LLM calculates or overrides commercial terms.", code: true },
  review: { t: "Pricing review", d: "Structured exceptions such as UOM_CONFLICT, PRICE_EXPIRED, CREDIT_HOLD or NO_ACCOUNT_PRICE route here. A below-floor discount needs a pricing manager.", human: true },
  approve: { t: "Rep approves exact revision", d: "Human-authenticated. Checks role, discount authority, account scope, state version and expiry, then records a hash of the exact outbound text. Any edit makes a new revision and voids the approval.", human: true },
  intent: { t: "Commit send intent", d: "A unique key per tenant, case, revision, purpose and destination, committed with an outbox item in the same transaction.", code: true },
  outcome: { t: "Delivery outcome", d: "The worker binds the intent to the approved hash and rechecks destination, holds and expiry before dispatch. A mismatch returns the case to review.", code: true },
  sent: { t: "Record delivery", d: "The provider or ERP receipt is stored. One confirmed outbound effect." },
  reconcile: { t: "Reconcile with provider", d: "If the provider can’t prove the outcome, mark delivery_unknown, show an operator the evidence and suspend automatic resends." },
};

const HAPPY: NodeId[] = ["in", "extract", "clarify", "extract", "price", "approve", "intent", "outcome", "sent"];

export function FlowChart() {
  const [sel, setSel] = useState<NodeId>("extract");
  const [trail, setTrail] = useState<NodeId[]>([]);
  const [playing, setPlaying] = useState(false);
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach(window.clearTimeout), []);

  const play = () => {
    timers.current.forEach(window.clearTimeout);
    setPlaying(true);
    setTrail([]);
    HAPPY.forEach((n, i) => {
      timers.current.push(
        window.setTimeout(() => {
          setSel(n);
          setTrail((t) => [...t, n]);
          if (i === HAPPY.length - 1) setPlaying(false);
        }, i * 750),
      );
    });
  };

  const N = (id: NodeId) => (
    <button
      type="button"
      className={cx("fc-node", sel === id && "is-on", trail.includes(id) && "is-trail", NODES[id].human && "is-human", NODES[id].code && "is-code")}
      aria-pressed={sel === id}
      onClick={() => setSel(id)}
    >
      {sel === id && <motion.span layoutId="fc-hl" className="fc-hl" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
      <span>{NODES[id].t}</span>
    </button>
  );

  const Loop = ({ out, back }: { out: string; back: string }) => (
    <span className="fc-loop" aria-hidden>
      <span className="fc-loop-a">{out} →</span>
      <span className="fc-loop-b">← {back}</span>
    </span>
  );

  return (
    <div className="fc">
      <div className="fc-chart" role="group" aria-label="Quote workflow states">
        <div className="fc-row">{N("in")}</div>
        <div className="fc-row fc-row--side">
          {N("extract")}
          <Loop out="Conflict" back="Verified reply" />
          {N("clarify")}
        </div>
        <div className="fc-row fc-row--side">
          {N("price")}
          <Loop out="Exception" back="Revised terms" />
          {N("review")}
        </div>
        <div className="fc-row">{N("approve")}</div>
        <div className="fc-row">{N("intent")}</div>
        <div className="fc-row">{N("outcome")}</div>
        <div className="fc-row fc-row--split">
          <span className="fc-branch">
            <em>Receipt</em>
            {N("sent")}
          </span>
          <span className="fc-branch">
            <em>Unknown</em>
            {N("reconcile")}
          </span>
        </div>
      </div>

      <div className="fc-side">
        <div className="fc-detail" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={sel}
              initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -6, transition: { duration: 0.12 } }}
              transition={{ duration: 0.3 }}
            >
              <span className="fc-tag">{NODES[sel].human ? "Human decision" : NODES[sel].code ? "Deterministic code" : "State"}</span>
              <b>{NODES[sel].t}</b>
              <p>{NODES[sel].d}</p>
            </motion.div>
          </AnimatePresence>
        </div>
        <button type="button" className="demo-btn" onClick={play} disabled={playing}>
          <PlayIcon />
          {playing ? "Running the worked example…" : "Play the worked example"}
        </button>
        <ul className="fc-legend" aria-hidden>
          <li><i className="is-human" />Human decision</li>
          <li><i className="is-code" />Deterministic code</li>
          <li><i />Agent or state</li>
        </ul>
      </div>
    </div>
  );
}
