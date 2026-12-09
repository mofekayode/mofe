"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { cx } from "@/lib/cx";

/** One delivery dispute, intake to outcome. Example data: no real order, customer or amount. */
const STEPS = [
  {
    k: "Flagged",
    d: "Missing item reported on a delivery order",
    note: "Intake. Disputes from each delivery platform arrive in one queue instead of in separate portals.",
  },
  {
    k: "Evidence",
    d: "Order details and supporting proof attached",
    note: "Evidence. What supports the case sits with the dispute, ready to submit.",
  },
  {
    k: "Submitted",
    d: "Filed with the platform, awaiting review",
    note: "Tracking. Each case is followed through the platform’s review, across every location.",
  },
  {
    k: "Decided",
    d: "Outcome recorded",
    note: "Outcome. The decision is recorded, so operators can see what came back and what didn’t.",
  },
];

export function DisputeFlow() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.5 });
  const reduce = useReducedMotion();
  const [at, setAt] = useState(0);
  const [held, setHeld] = useState(false);

  // Walk through the stages while visible, unless someone is pointing at one.
  useEffect(() => {
    if (!inView || held || reduce) return;
    const t = window.setInterval(() => setAt((a) => (a + 1) % STEPS.length), 2400);
    return () => window.clearInterval(t);
  }, [inView, held, reduce]);

  return (
    <div ref={ref} className="glass-panel df" onMouseLeave={() => setHeld(false)}>
      <div className="mock-bar">
        <i />
        <i />
        <i />
        <b>Dispute, order 4821</b>
        <span className="mock-tag">Example data</span>
      </div>
      <ol className="df-steps" style={{ "--p": at / (STEPS.length - 1) } as React.CSSProperties}>
        {STEPS.map((s, i) => (
          <li key={s.k}>
            <button
              type="button"
              className={cx("df-step", i < at && "is-done", i === at && "is-on")}
              aria-current={i === at ? "step" : undefined}
              onMouseEnter={() => {
                setHeld(true);
                setAt(i);
              }}
              onFocus={() => {
                setHeld(true);
                setAt(i);
              }}
              onClick={() => {
                setHeld(true);
                setAt(i);
              }}
            >
              <span className="df-n" aria-hidden>
                {i + 1}
              </span>
              <span className="df-txt">
                <b>{s.k}</b>
                <small>{s.d}</small>
              </span>
            </button>
          </li>
        ))}
      </ol>
      <div className="df-note" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={at}
            initial={{ opacity: 0, y: 6, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -6, filter: "blur(4px)" }}
            transition={{ duration: 0.25 }}
          >
            <span className="df-note-n">{at + 1}</span>
            {STEPS[at].note}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
}
