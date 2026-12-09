"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { cx } from "@/lib/cx";
import { AppLogo, type AppName } from "@/components/site/Logos";

/**
 * PrepProof's products, one tab each. Every screen is example data:
 * no real store, order, customer or amount.
 */

const ease = [0.22, 1, 0.36, 1] as const;
const DWELL = 6500;

/** Steps through `n` frames every `ms` while mounted (or stays on the last frame for reduced motion). */
function useTicker(n: number, ms: number, loop = true) {
  const reduce = useReducedMotion();
  const [i, setI] = useState(reduce ? n - 1 : 0);
  useEffect(() => {
    if (reduce) return;
    const t = window.setInterval(() => setI((x) => (x + 1 < n ? x + 1 : loop ? 0 : x)), ms);
    return () => window.clearInterval(t);
  }, [n, ms, loop, reduce]);
  return i;
}

const Pop = ({ children, k, className }: { children: ReactNode; k: string | number; className?: string }) => (
  <motion.span
    key={k}
    className={className}
    initial={{ opacity: 0, scale: 0.85, y: 4 }}
    animate={{ opacity: 1, scale: 1, y: 0 }}
    transition={{ type: "spring", stiffness: 420, damping: 26 }}
  >
    {children}
  </motion.span>
);

/* ---------- Disputes ---------- */
const D_STEPS = [
  ["Flagged", "Missing item reported on a delivery order"],
  ["Evidence", "Order details and supporting proof attached"],
  ["Submitted", "Filed with the platform, awaiting review"],
  ["Decided", "Outcome recorded"],
];
function Disputes() {
  const at = useTicker(D_STEPS.length, 1400, false);
  return (
    <ol className="ps-steps" style={{ "--p": at / (D_STEPS.length - 1) } as React.CSSProperties}>
      {D_STEPS.map(([k, d], i) => (
        <li key={k} className={cx(i < at && "is-done", i === at && "is-on")}>
          <span className="ps-n">{i < at ? "✓" : i + 1}</span>
          <span>
            <b>{k}</b>
            <small>{d}</small>
          </span>
        </li>
      ))}
    </ol>
  );
}

/* ---------- Store monitoring ---------- */
const APPS: AppName[] = ["DoorDash", "Uber Eats", "Grubhub"];
const STORES = ["Store 101", "Store 102", "Store 103", "Store 104"];
const M_FRAMES = [
  { s: "open", log: "All storefronts open" },
  { s: "paused", log: "Store 103 paused on Uber Eats" },
  { s: "fixing", log: "Reopening Store 103 on Uber Eats" },
  { s: "open", log: "Store 103 back online" },
] as const;
function Monitor() {
  const f = M_FRAMES[useTicker(M_FRAMES.length, 1500)];
  return (
    <div className="ps-mon">
      <div className="ps-grid" role="table" aria-label="Storefront status by app">
        <span />
        {APPS.map((a) => (
          <span key={a} className="ps-gh">
            <AppLogo app={a} />
            {a}
          </span>
        ))}
        {STORES.map((s) => (
          <div key={s} className="ps-row" role="row">
            <span className="ps-gs">{s}</span>
            {APPS.map((a) => {
              const st = s === "Store 103" && a === "Uber Eats" ? f.s : "open";
              return (
                <span key={a} className={cx("ps-cell", `is-${st}`)}>
                  {st === "open" ? "Open" : st === "paused" ? "Paused" : "Reopening"}
                </span>
              );
            })}
          </div>
        ))}
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.p key={f.log} className={cx("ps-log", f.s !== "open" && "is-alert")} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25 }}>
          {f.log}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}

/* ---------- Reconciliation ---------- */
const R_ROWS = [
  ["DoorDash", "$4,210.50", "$4,210.50", null],
  ["Uber Eats", "$3,880.20", "$3,712.20", "$168.00"],
  ["Grubhub", "$1,145.00", "$1,145.00", null],
] as const;
function Recon() {
  const at = useTicker(4, 1100, false);
  return (
    <div className="ps-recon">
      <div className="ps-table">
        <span className="ps-th">App</span>
        <span className="ps-th">Reported</span>
        <span className="ps-th">Deposited</span>
        <span className="ps-th">Gap</span>
        {R_ROWS.map(([app, rep, dep, gap], i) => (
          <motion.div key={app} className={cx("ps-tr", gap && at >= 2 && "is-gap")} initial={{ opacity: 0, x: -8 }} animate={{ opacity: at >= i || i === 0 ? 1 : 0.25, x: 0 }} transition={{ duration: 0.4, ease }}>
            <span className="ps-app">
              <AppLogo app={app} />
              {app}
            </span>
            <span className="num">{rep}</span>
            <span className="num">{dep}</span>
            <span className="num">{gap && at >= 2 ? gap : "·"}</span>
          </motion.div>
        ))}
      </div>
      <AnimatePresence>{at >= 3 && <Pop k="sent" className="ps-chip is-ok">Gap sent to recovery</Pop>}</AnimatePresence>
    </div>
  );
}

/* ---------- Wait time and cancellations ---------- */
function Wait() {
  const at = useTicker(4, 1200, false);
  return (
    <div className="ps-wait">
      <div className="ps-order">
        <div className="ps-order-h">
          <b>Order 5512</b>
          <small>Ready 12:04</small>
        </div>
        <div className="ps-bar">
          <motion.i initial={{ width: "0%" }} animate={{ width: at >= 1 ? "78%" : "8%" }} transition={{ duration: 1.1, ease }} />
          <span>{at >= 1 ? "Driver waited 27 min" : "Waiting for driver…"}</span>
        </div>
        <AnimatePresence>{at >= 2 && <Pop k="w" className="ps-chip is-ok">Wait-time claim filed</Pop>}</AnimatePresence>
      </div>
      <div className="ps-order">
        <div className="ps-order-h">
          <b>Order 5530</b>
          <small>Cancelled after prep</small>
        </div>
        <AnimatePresence>{at >= 3 && <Pop k="c" className="ps-chip is-ok">Cancellation claim filed</Pop>}</AnimatePresence>
      </div>
    </div>
  );
}

/* ---------- Reputation ---------- */
const REVIEWS = [
  { s: 5, t: "Fast and hot, as always.", where: "Store 101" },
  { s: 4, t: "Good, a little slow tonight.", where: "Store 104" },
  { s: 2, t: "Missing the fries again.", where: "Store 103" },
];
function Reputation() {
  const at = useTicker(4, 1100, false);
  return (
    <ul className="ps-reviews">
      {REVIEWS.map((r, i) => (
        <motion.li key={r.t} className={cx(r.s <= 2 && at >= 3 && "is-flag")} initial={{ opacity: 0, y: 8 }} animate={{ opacity: at >= i ? 1 : 0, y: at >= i ? 0 : 8 }} transition={{ duration: 0.4, ease }}>
          <span className="ps-stars" aria-label={`${r.s} of 5 stars`}>
            {"★★★★★".slice(0, r.s)}
            <em>{"★★★★★".slice(r.s)}</em>
          </span>
          <p>{r.t}</p>
          <small>{r.where}</small>
          <AnimatePresence>{r.s <= 2 && at >= 3 && <Pop k="f" className="ps-chip is-warn">Needs attention</Pop>}</AnimatePresence>
        </motion.li>
      ))}
    </ul>
  );
}

/* ---------- AI marketing ---------- */
const CAMPAIGNS = [
  { t: "Free delivery", where: "Store 101 · DoorDash", r: 5.2, l: "Raise budget", tone: "ok" },
  { t: "20% off first order", where: "Store 103 · Uber Eats", r: 1.1, l: "Pause", tone: "warn" },
  { t: "Sponsored listing", where: "Store 104 · Grubhub", r: 3.4, l: "Keep running", tone: "label" },
] as const;
const R_MAX = 6;
function Marketing() {
  const at = useTicker(CAMPAIGNS.length + 5, 650, false);
  return (
    <ul className="ps-mkt">
      {CAMPAIGNS.map((c, i) => (
        <motion.li key={c.t} className={`is-${c.tone}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: at >= i ? 1 : 0, y: at >= i ? 0 : 8 }} transition={{ duration: 0.4, ease }}>
          <span className="ps-mkt-t">
            <b>{c.t}</b>
            <small>{c.where}</small>
          </span>
          <span className="ps-mkt-c">
            <AnimatePresence mode="wait">
              {at >= 5 + i ? (
                <Pop k="l" className={`ps-chip is-${c.tone}`}>
                  {c.l}
                </Pop>
              ) : (
                at >= 4 && (
                  <motion.span key="s" className="ps-scan" exit={{ opacity: 0 }}>
                    Analyzing…
                  </motion.span>
                )
              )}
            </AnimatePresence>
          </span>
          <span className="ps-mkt-b">
            <span className="ps-mkt-track">
              <motion.i initial={{ width: "0%" }} animate={{ width: at >= 3 ? `${(c.r / R_MAX) * 100}%` : "0%" }} transition={{ duration: 0.9, ease }} />
            </span>
            <small className="num">{at >= 3 ? `$${c.r.toFixed(2)} in sales per $1` : " "}</small>
          </span>
        </motion.li>
      ))}
    </ul>
  );
}

/* ---------- Onboarding agent ---------- */
const O_STEPS = ["Operator signed up", "Delivery app accounts connected", "Stores matched across apps", "Locations grouped by franchise", "First report scheduled"];
function Onboard() {
  const at = useTicker(O_STEPS.length + 1, 900, false);
  return (
    <div className="ps-onb">
      <div className="ps-agent">
        <span className="ps-agent-av" aria-hidden>
          <motion.i animate={{ scale: [1, 1.25, 1] }} transition={{ duration: 1.6, repeat: Infinity }} />
        </span>
        <p>{at > O_STEPS.length - 1 ? "You’re set up. Your first report is on the way." : "Let’s get your stores into PrepProof."}</p>
      </div>
      <ul className="ps-check">
        {O_STEPS.map((s, i) => (
          <li key={s} className={cx(i < at && "is-done", i === at && "is-on")}>
            <span className="ps-tick">{i < at ? "✓" : ""}</span>
            {s}
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------- Ingestion ---------- */
const SOURCES: AppName[] = ["DoorDash", "Uber Eats", "Grubhub", "SkipTheDishes"];
const OUTS = ["Orders", "Disputes", "Payouts"];
function Ingest() {
  return (
    <div className="ps-ing">
      <ul className="ps-src">
        {SOURCES.map((s) => (
          <li key={s}>
            <AppLogo app={s} />
            {s}
          </li>
        ))}
      </ul>
      <svg className="ps-wires" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
        {[12.5, 37.5, 62.5, 87.5].map((y, i) => (
          <path key={y} d={`M0 ${y} C 50 ${y}, 50 50, 100 50`} style={{ "--d": `${i * 0.35}s` } as React.CSSProperties} />
        ))}
      </svg>
      <div className="ps-hub">
        <b>PrepProof</b>
        <small>Browser sessions · multi-org accounts</small>
      </div>
      <svg className="ps-wires ps-wires--out" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
        {[16.7, 50, 83.3].map((y, i) => (
          <path key={y} d={`M0 50 C 50 50, 50 ${y}, 100 ${y}`} style={{ "--d": `${0.6 + i * 0.3}s` } as React.CSSProperties} />
        ))}
      </svg>
      <ul className="ps-out">
        {OUTS.map((o) => (
          <li key={o}>{o}</li>
        ))}
      </ul>
    </div>
  );
}

/* ---------- AI in operations ---------- */
const AI_ITEMS = [
  { t: "Missing fries · order 5512", l: "Dispute", tone: "ok" },
  { t: "Store 103 paused on Uber Eats", l: "Store monitoring", tone: "ok" },
  { t: "Deposit lower than report", l: "Reconciliation", tone: "ok" },
  { t: "Refund spike at Store 211", l: "Anomaly", tone: "warn" },
];
function AiOps() {
  const at = useTicker(AI_ITEMS.length * 2 + 1, 650, false);
  return (
    <ul className="ps-ai">
      {AI_ITEMS.map((it, i) => (
        <motion.li key={it.t} initial={{ opacity: 0, x: -10 }} animate={{ opacity: at >= i * 2 ? 1 : 0, x: at >= i * 2 ? 0 : -10 }} transition={{ duration: 0.35, ease }}>
          <span>{it.t}</span>
          <AnimatePresence>
            {at >= i * 2 + 1 ? (
              <Pop k="l" className={cx("ps-chip", it.tone === "warn" ? "is-warn" : "is-label")}>
                {it.l}
              </Pop>
            ) : (
              at >= i * 2 && (
                <motion.span key="s" className="ps-scan" exit={{ opacity: 0 }}>
                  Classifying…
                </motion.span>
              )
            )}
          </AnimatePresence>
        </motion.li>
      ))}
    </ul>
  );
}

const PRODUCTS: Array<{ id: string; tab: string; title: string; text: string; View: () => ReactNode }> = [
  { id: "disputes", tab: "Disputes", title: "Automated dispute recovery", text: "Finds disputed charges, assembles the evidence, files the dispute, and reports what came back.", View: Disputes },
  { id: "monitor", tab: "Store monitoring", title: "Always-On store monitoring", text: "Watches client storefronts across delivery apps and helps keep restaurants taking orders.", View: Monitor },
  { id: "recon", tab: "Reconciliation", title: "Accounting reconciliation", text: "Puts delivery-app reports and deposits side by side, across every location.", View: Recon },
  { id: "wait", tab: "Wait & cancels", title: "Wait-time and cancellation recovery", text: "Recovers revenue from avoidable driver waits and cancelled orders.", View: Wait },
  { id: "rep", tab: "Reputation", title: "Reputation management", text: "Keeps track of reviews across locations and surfaces the ones that need attention.", View: Reputation },
  { id: "mkt", tab: "AI marketing", title: "AI marketing", text: "Uses AI to optimize restaurants’ marketing campaigns, so the budget goes to the offers that actually bring in orders.", View: Marketing },
  { id: "onboard", tab: "Onboarding agent", title: "Onboarding agent", text: "Walks new operators through setup and brings their stores into PrepProof.", View: Onboard },
  { id: "ingest", tab: "Ingestion", title: "Marketplace ingestion", text: "Connects the delivery apps, with browser sessions, transaction processing, and multi-org accounts for franchise groups.", View: Ingest },
  { id: "ai", tab: "AI ops", title: "AI in operations", text: "Classification, anomaly detection, and decision support across the workflow.", View: AiOps },
];

export function PrepProofSuite() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.3 });
  const [at, setAt] = useState(0);
  const [hover, setHover] = useState(false);
  const [picked, setPicked] = useState(0);
  const auto = inView && !hover;

  // Loops through every product. Hovering pauses it; a click holds the chosen tab a little longer.
  useEffect(() => {
    if (!auto) return;
    const t = window.setTimeout(() => setAt((a) => (a + 1) % PRODUCTS.length), picked ? DWELL * 2 : DWELL);
    return () => window.clearTimeout(t);
  }, [auto, at, picked]);

  const pick = (i: number) => {
    setPicked((n) => n + 1);
    setAt(i);
  };
  const dwell = picked ? DWELL * 2 : DWELL;
  const p = PRODUCTS[at];

  return (
    <div ref={ref} className="glass-panel ps" onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)} onPointerLeave={() => setHover(false)}>
      <div className="mock-bar">
        <i />
        <i />
        <i />
        <b>PrepProof</b>
      </div>
      <div className="ps-body">
        <div className="ps-nav" role="tablist" aria-label="PrepProof products" aria-orientation="vertical">
          {PRODUCTS.map((x, i) => (
            <button
              key={x.id}
              type="button"
              role="tab"
              id={`ps-tab-${x.id}`}
              aria-selected={i === at}
              aria-controls="ps-panel"
              tabIndex={i === at ? 0 : -1}
              className={cx("ps-tab", i === at && "is-on")}
              onClick={() => pick(i)}
              onKeyDown={(e) => {
                const d = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
                if (!d) return;
                e.preventDefault();
                const n = (at + d + PRODUCTS.length) % PRODUCTS.length;
                pick(n);
                document.getElementById(`ps-tab-${PRODUCTS[n].id}`)?.focus();
              }}
            >
              {i === at && <motion.span layoutId="ps-pill" className="ps-pill" transition={{ type: "spring", stiffness: 500, damping: 40 }} />}
              <span className="ps-tab-l">{x.tab}</span>
              {i === at && auto && <span key={`p${at}-${picked}`} className="ps-prog" style={{ animationDuration: `${dwell}ms` }} />}
            </button>
          ))}
        </div>
        <div id="ps-panel" role="tabpanel" aria-labelledby={`ps-tab-${p.id}`} className="ps-panel">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={p.id}
              className="ps-pane"
              initial={{ opacity: 0, y: 10, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -8, filter: "blur(4px)", transition: { duration: 0.15 } }}
              transition={{ duration: 0.4, ease }}
            >
              <div className="ps-head">
                <b>{p.title}</b>
                <small>{p.text}</small>
              </div>
              <div className="ps-vis">
                <p.View />
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
