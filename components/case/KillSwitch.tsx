"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { cx } from "@/lib/cx";
import { PowerIcon } from "@/components/site/Icons";

type Point = "pricing" | "decision" | "send";

const STEPS = ["Priced in ERP", "Rep decision committed", "Send intent + outbox committed", "Provider call made", "Receipt saved"];
const CRASH_AFTER: Record<Point, number> = { pricing: 0, decision: 1, send: 3 };

const LABEL: Record<Point, string> = {
  pricing: "After ERP pricing",
  decision: "After the human decision commits",
  send: "Just after the outbound call",
};

const RECOVERY: Record<Point, string[]> = {
  pricing: [
    "Worker restarts under the deployment; the app, not the boot sequence, rediscovers work.",
    "The reconciler finds the case’s expired lease and republishes its job.",
    "The worker loads thread quote-demo-01 from the Postgres checkpoint and resumes at review.",
    "Pricing may re-run. It’s a read with no side effects, so replaying it is safe.",
  ],
  decision: [
    "The decision was persisted with its expected revision before any resume was queued.",
    "If the queue message never left, the outbox item republishes it.",
    "A duplicate approval event hits the unique review-decision key and is ignored.",
    "The graph resumes from the same thread with the validated decision.",
  ],
  send: [
    "The send intent has a unique key per tenant, case, revision, purpose and destination.",
    "The worker queries the provider or ERP log by that correlation key.",
  ],
};

export function KillSwitch() {
  const [point, setPoint] = useState<Point>("send");
  const [phase, setPhase] = useState<"idle" | "crashed" | "booting" | "recovered">("idle");
  const [lostRedis, setLostRedis] = useState(false);
  const [provable, setProvable] = useState(true);
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach(window.clearTimeout), []);

  const kill = () => {
    timers.current.forEach(window.clearTimeout);
    setPhase("crashed");
    timers.current.push(window.setTimeout(() => setPhase("booting"), 800));
    timers.current.push(window.setTimeout(() => setPhase("recovered"), 1700));
  };

  const at = CRASH_AFTER[point];
  const rows: Array<[string, boolean]> = [
    ["quote_cases · quote_versions", true],
    ["approvals", at >= 1],
    ["outbox · send intent", at >= 2],
    ["delivery_attempts", at >= 3],
    ["LangGraph checkpoint", true],
  ];

  return (
    <div className="ks">
      <div className="ks-controls">
        <div className="ks-points" role="radiogroup" aria-label="Where the worker dies">
          {(Object.keys(LABEL) as Point[]).map((p) => (
            <button
              key={p}
              type="button"
              role="radio"
              aria-checked={point === p}
              className={cx("ks-point", point === p && "is-on")}
              onClick={() => {
                setPoint(p);
                setPhase("idle");
              }}
            >
              {point === p && <motion.span layoutId="ks-pill" className="ks-pill" transition={{ type: "spring", stiffness: 500, damping: 40 }} />}
              <span>{LABEL[p]}</span>
            </button>
          ))}
        </div>
        <label className="ks-toggle">
          <input type="checkbox" checked={lostRedis} onChange={(e) => setLostRedis(e.target.checked)} />
          <span className="ks-switch" aria-hidden />
          Also lose every queued Redis job
        </label>
        <button type="button" className="demo-btn demo-btn--danger" onClick={kill} disabled={phase === "crashed" || phase === "booting"}>
          <PowerIcon />
          Kill the worker
        </button>
      </div>

      <div className="ks-stage">
        <ol className="ks-steps">
          {STEPS.map((s, i) => (
            <li key={s} className={cx(i <= at && "is-done", i === at && phase !== "idle" && "is-crash")}>
              <i aria-hidden />
              {s}
              {i === at && phase !== "idle" && (
                <motion.span className="ks-bolt" initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 500, damping: 18 }}>
                  ✕ worker dies here
                </motion.span>
              )}
            </li>
          ))}
        </ol>

        <div className="ks-stores">
          <div className="ks-store">
            <span className="ks-store-k">Postgres · durable</span>
            {rows.map(([r, exists]) => (
              <span key={r} className={cx("ks-row", exists ? "is-on" : "is-off")}>
                {r}
              </span>
            ))}
          </div>
          <div className={cx("ks-store", "ks-store--volatile", lostRedis && phase !== "idle" && "is-lost")}>
            <span className="ks-store-k">Redis · dispatch only</span>
            <span className="ks-row is-on">BullMQ job for the case</span>
            <span className="ks-row is-on">Process memory</span>
          </div>
        </div>

        <div className={cx("ks-screen", `is-${phase}`)} aria-live="polite">
          <AnimatePresence mode="wait">
            {phase === "idle" && (
              <motion.p key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="ks-idle">
                Choose a moment, then kill the worker.
              </motion.p>
            )}
            {phase === "crashed" && (
              <motion.p key="crash" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="ks-crash">
                Worker process killed
              </motion.p>
            )}
            {phase === "booting" && (
              <motion.p key="boot" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="ks-boot">
                <span className="ks-spinner" aria-hidden /> Restarting with the same durable stores…
              </motion.p>
            )}
            {phase === "recovered" && (
              <motion.div key="ok" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <ol className="ks-recovery">
                  {[
                    ...RECOVERY[point],
                    ...(point === "send"
                      ? [
                          provable
                            ? "Receipt found under the key → record delivery. No second send."
                            : "The provider can’t prove the outcome → mark delivery_unknown, show an operator, suspend automatic resends.",
                        ]
                      : []),
                    ...(lostRedis ? ["Redis jobs were lost too: the Postgres intent still exists, so the reconciler republishes it."] : []),
                  ].map((s, i) => (
                    <motion.li key={s} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.16 }}>
                      {s}
                    </motion.li>
                  ))}
                </ol>
                <p className="ks-outcome">
                  {point === "send" && !provable
                    ? "Outcome: one clearly marked ambiguous delivery, waiting for a person."
                    : "Outcome: restored case state, one valid decision per revision, one confirmed outbound effect."}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
          {point === "send" && (
            <label className="ks-toggle ks-toggle--inline">
              <input type="checkbox" checked={provable} onChange={(e) => setProvable(e.target.checked)} />
              <span className="ks-switch" aria-hidden />
              Provider can look up a send by idempotency key
            </label>
          )}
        </div>
      </div>
    </div>
  );
}
