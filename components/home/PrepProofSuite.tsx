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

/** Reduced-motion preference, applied after hydration so the first client render matches the server's. */
function useReduce() {
  const pref = useReducedMotion();
  const [on, setOn] = useState(false);
  useEffect(() => setOn(!!pref), [pref]);
  return on;
}

/** Steps through `n` frames every `ms` while mounted (or stays on the last frame for reduced motion). */
function useTicker(n: number, ms: number, loop = true) {
  const reduce = useReduce();
  const [i, setI] = useState(0);
  useEffect(() => {
    if (reduce) {
      setI(n - 1);
      return;
    }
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
const ORDER = [
  { n: "Double burger", p: "$8.99" },
  { n: "Large fries", p: "$4.29", miss: true },
  { n: "Cola", p: "$2.19" },
];
const D_STEPS = [
  { k: "Charged", v: "−$4.29 error charge", tone: "bad" },
  { k: "Evidence", v: "Ticket, pickup 12:06" },
  { k: "Disputed", v: "Filed with DoorDash" },
  { k: "Won", v: "+$4.29 back", tone: "good" },
];
const DRIVE = 1.6;
const SHOP = "M4 10v10h16V10M3 4.5h18l.8 3.6a2.6 2.6 0 0 1-5.1.9 2.6 2.6 0 0 1-5.2 0 2.6 2.6 0 0 1-5.2 0 2.6 2.6 0 0 1-5.1-.9zM10 20v-5h4v5";
const HOME = "M3.5 11 12 4l8.5 7M6 9.5V20h12V9.5M10 20v-5.5h4V20";

function Car() {
  return (
    <svg viewBox="0 0 34 17" aria-hidden>
      <path fill="#FF3008" d="M2 12.5V9.8c0-.9.6-1.6 1.4-1.8L8.6 7l3.6-3.6c.6-.6 1.3-.9 2.1-.9h7.3c.9 0 1.7.4 2.2 1.1L26.8 7l3.4.7c1.5.3 2.6 1.6 2.6 3.1v1.7c0 .6-.4 1-1 1H3c-.6 0-1-.4-1-1z" />
      <path fill="#d7e6ff" d="M12.9 4.4h4.3V7h-6.9zM18.7 4.4h2.9c.4 0 .7.2.9.4L24.6 7h-5.9z" />
      <path fill="#ffd60a" d="M31.3 9.2h1.3v1.4h-1.3z" />
      {[9, 25].map((x) => (
        <g key={x} className="dsp-wheel">
          <circle cx={x} cy="13.6" r="2.9" fill="#121214" />
          <circle cx={x} cy="13.6" r="1.3" fill="#c8c8cc" />
          <path d={`M${x} 12.3v2.6M${x - 1.3} 13.6h2.6`} stroke="#121214" strokeWidth=".7" />
        </g>
      ))}
    </svg>
  );
}

function Disputes() {
  const reduce = useReduce();
  const at = useTicker(8, 750, false);
  const arrived = reduce || at >= 2;
  const flagged = at >= 3;
  const from = reduce ? "100%" : "0%";
  return (
    <div className="dsp">
      <div className="dsp-order">
        <div className="dsp-h">
          <AppLogo app="DoorDash" />
          <span className="dsp-who">
            <b>Order #5512</b>
            <small>Corner Burger · Store 103</small>
          </span>
          <span className={cx("dsp-status", arrived && "is-done")}>{arrived ? "Delivered 12:31" : "Dasher on the way"}</span>
        </div>
        <div className="dsp-road">
          <span className="dsp-pin is-on">
            <svg viewBox="0 0 24 24">
              <path d={SHOP} />
            </svg>
          </span>
          <span className="dsp-track">
            <motion.i className="dsp-trail" initial={{ width: from }} animate={{ width: "100%" }} transition={{ duration: DRIVE, ease: "easeInOut" }} />
            <motion.span className={cx("dsp-car", !arrived && "is-moving")} initial={{ left: from }} animate={{ left: "100%" }} transition={{ duration: DRIVE, ease: "easeInOut" }}>
              <Car />
            </motion.span>
          </span>
          <span className={cx("dsp-pin", arrived && "is-on")}>
            <svg viewBox="0 0 24 24">
              <path d={HOME} />
            </svg>
          </span>
        </div>
        <ul className="dsp-items">
          {ORDER.map((o) => (
            <li key={o.n} className={cx(o.miss && flagged && "is-miss")}>
              <span className="dsp-q">1×</span>
              <span className="dsp-n">{o.n}</span>
              <AnimatePresence>
                {o.miss && flagged && (
                  <Pop k="m" className="ps-chip is-bad">
                    Customer says missing
                  </Pop>
                )}
              </AnimatePresence>
              <span className="dsp-p num">{o.p}</span>
            </li>
          ))}
        </ul>
      </div>
      <ol className="dsp-steps" style={{ "--p": Math.max(0, Math.min(1, (at - 3) / 3)) } as React.CSSProperties}>
        {D_STEPS.map((s, i) => (
          <li key={s.k} className={cx(at >= 3 + i && "is-on", s.tone && `is-${s.tone}`)}>
            <i>{at >= 3 + i ? (s.tone === "bad" ? "!" : "✓") : ""}</i>
            <b>{s.k}</b>
            <small>{s.v}</small>
          </li>
        ))}
      </ol>
    </div>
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
const CAMPAIGNS: Array<{ app: AppName; t: string; where: string; r: number; pts: number[]; l: string; tone: "ok" | "warn" | "label"; b0: number; b1: number }> = [
  { app: "DoorDash", t: "Free delivery", where: "Store 101", r: 5.2, pts: [3, 4, 4, 5, 5, 7, 8], l: "Raise budget", tone: "ok", b0: 200, b1: 340 },
  { app: "Uber Eats", t: "20% off first order", where: "Store 103", r: 1.1, pts: [4, 4, 3, 3, 3, 2, 2], l: "Pause", tone: "warn", b0: 200, b1: 0 },
  { app: "Grubhub", t: "Sponsored listing", where: "Store 104", r: 3.4, pts: [2, 3, 3, 4, 4, 4, 5], l: "Keep running", tone: "label", b0: 200, b1: 260 },
];
const BUDGET = 600;

function Spark({ pts, on, tone }: { pts: number[]; on: boolean; tone: string }) {
  const d = pts.map((p, i) => `${i ? "L" : "M"}${(i / (pts.length - 1)) * 58 + 1} ${19 - (p / 8) * 17}`).join(" ");
  return (
    <svg className={`mk-spark is-${tone}`} viewBox="0 0 60 20" aria-hidden>
      <motion.path d={d} initial={{ pathLength: 0 }} animate={{ pathLength: on ? 1 : 0 }} transition={{ duration: 0.9, ease }} />
    </svg>
  );
}

function Marketing() {
  const at = useTicker(9, 600, false);
  const moved = at >= 7;
  return (
    <div className="mk">
      <ul className="mk-list">
        {CAMPAIGNS.map((c, i) => (
          <motion.li key={c.t} className={`is-${c.tone}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: at >= i ? 1 : 0, y: at >= i ? 0 : 8 }} transition={{ duration: 0.4, ease }}>
            <AppLogo app={c.app} />
            <span className="mk-body">
              <span className="mk-r1">
                <b>{c.t}</b>
                <AnimatePresence mode="wait">
                  {at >= 4 + i ? (
                    <Pop k="l" className={`ps-chip is-${c.tone}`}>
                      {c.l}
                    </Pop>
                  ) : (
                    at >= 3 && (
                      <motion.span key="s" className="ps-scan" exit={{ opacity: 0 }}>
                        Analyzing…
                      </motion.span>
                    )
                  )}
                </AnimatePresence>
              </span>
              <span className="mk-r2">
                <small>
                  {c.where} · {c.app}
                </small>
                <Spark pts={c.pts} on={at >= 3} tone={c.tone} />
                <span className="mk-ret num">{at >= 3 ? `$${c.r.toFixed(2)} per $1` : " "}</span>
              </span>
            </span>
          </motion.li>
        ))}
      </ul>
      <div className="mk-budget">
        <div className="mk-bh">
          <span>Weekly ad budget · ${BUDGET}</span>
          <AnimatePresence>
            {moved && (
              <Pop k="mv" className="ps-chip is-ok">
                $200 moved off the paused offer
              </Pop>
            )}
          </AnimatePresence>
        </div>
        <div className="mk-bar">
          {CAMPAIGNS.map((c) => {
            const b = moved ? c.b1 : c.b0;
            return (
              <motion.span key={c.t} className={`mk-seg is-${c.tone}`} initial={false} animate={{ width: `${(b / BUDGET) * 100}%` }} transition={{ duration: 0.9, ease }}>
                <span className="mk-seg-in">
                  <AppLogo app={c.app} />
                  <em className="num">${b}</em>
                </span>
              </motion.span>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ---------- Onboarding agent (internal) ---------- */
function Onboard() {
  const at = useTicker(8, 800, false);
  const done = at >= 6;
  const step = (i: number) => cx("ob-step", at === i && "is-on", at > i && "is-done");
  return (
    <div className="ob">
      <div className="ob-sheet">
        <div className="ob-sh">
          <span className="ob-sico" aria-hidden />
          <b>Client onboarding</b>
          <small>Sheet</small>
        </div>
        <div className="ob-grid">
          <span className="ob-th">Client</span>
          <span className="ob-th">Note</span>
          <span className="ob-th">Status</span>
          <span>Corner Burger</span>
          <span className="ob-note">“please add store 4127 for DoorDash and Uber Eats”</span>
          <span className={cx("ob-state", done && "is-done")}>{done ? "✓ Done" : at >= 1 ? "Working" : "Pending"}</span>
        </div>
      </div>
      <ol className="ob-steps">
        <li className={step(1)}>
          <i />
          <span>Reads the note</span>
          {at >= 1 && (
            <Pop k="a" className="ps-chip is-label">
              Add store 4127 · 2 apps
            </Pop>
          )}
        </li>
        <li className={step(2)}>
          <i />
          <span>Checks what already exists</span>
          {at >= 2 && (
            <Pop k="b" className="ob-apps">
              <span>
                <AppLogo app="DoorDash" /> on file
              </span>
              <span className="is-miss">
                <AppLogo app="Uber Eats" /> missing
              </span>
            </Pop>
          )}
        </li>
        <li className={step(3)}>
          <i />
          <span>Skips the duplicate, opens Uber Eats</span>
          {at >= 3 && (
            <Pop k="c" className="ps-chip is-warn">
              Login needed
            </Pop>
          )}
        </li>
        <li className={step(4)}>
          <i />
          <span>Pauses for the 2FA code</span>
          {at >= 4 && (
            <Pop k="d" className={cx("ps-chip", at >= 5 ? "is-ok" : "is-warn")}>
              {at >= 5 ? "Ops entered it" : "Waiting on ops"}
            </Pop>
          )}
        </li>
        <li className={step(5)}>
          <i />
          <span>Resumes, maps the store, marks the row</span>
          {at >= 6 && (
            <Pop k="e" className="ps-chip is-ok">
              Live and verified
            </Pop>
          )}
        </li>
      </ol>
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
const REFUNDS = [3, 4, 3, 5, 4, 3, 4, 5, 4, 3, 4, 4, 4, 12];
const EVENTS: Array<{ app: AppName; t: string; l: string }> = [
  { app: "DoorDash", t: "“Missing fries” on order 5512", l: "Dispute" },
  { app: "Uber Eats", t: "Store 103 stopped taking orders", l: "Store monitoring" },
  { app: "Grubhub", t: "Payout $168 below the report", l: "Reconciliation" },
];
function AiOps() {
  const at = useTicker(9, 600, false);
  const spike = at >= 7;
  return (
    <div className="ao">
      <div className={cx("ao-chart", spike && "is-alert")}>
        <div className="ao-ch">
          <span>
            <b>Refunds</b> · Store 211 · last 14 days
          </span>
          <AnimatePresence>
            {spike && (
              <Pop k="x" className="ps-chip is-bad">
                Anomaly · 3× usual
              </Pop>
            )}
          </AnimatePresence>
        </div>
        <div className="ao-bars">
          <span className="ao-norm" />
          {REFUNDS.map((v, i) => (
            <motion.i
              key={i}
              className={cx(i === REFUNDS.length - 1 && spike && "is-spike")}
              initial={{ height: "0%" }}
              animate={{ height: `${(v / 12) * 100}%` }}
              transition={{ duration: 0.5, ease, delay: i * 0.03 }}
            />
          ))}
        </div>
      </div>
      <ul className="ao-feed">
        {EVENTS.map((e, i) => (
          <motion.li key={e.t} initial={{ opacity: 0, x: -10 }} animate={{ opacity: at >= 1 + i * 2 ? 1 : 0, x: at >= 1 + i * 2 ? 0 : -10 }} transition={{ duration: 0.35, ease }}>
            <AppLogo app={e.app} />
            <span className="ao-t">{e.t}</span>
            <AnimatePresence mode="wait">
              {at >= 2 + i * 2 ? (
                <Pop k="l" className="ps-chip is-label">
                  → {e.l}
                </Pop>
              ) : (
                at >= 1 + i * 2 && (
                  <motion.span key="s" className="ps-scan" exit={{ opacity: 0 }}>
                    Classifying…
                  </motion.span>
                )
              )}
            </AnimatePresence>
          </motion.li>
        ))}
      </ul>
    </div>
  );
}

const PRODUCTS: Array<{ id: string; tab: string; title: string; text: string; View: () => ReactNode }> = [
  { id: "disputes", tab: "Dispute chargebacks", title: "Automated dispute recovery", text: "When a delivery app charges a restaurant for a missing item, PrepProof gathers the evidence, files the dispute and gets the money back.", View: Disputes },
  { id: "monitor", tab: "Store monitoring", title: "Store monitoring", text: "Watches client storefronts across delivery apps and helps keep restaurants taking orders.", View: Monitor },
  { id: "recon", tab: "Sales reconciliation", title: "Accounting reconciliation", text: "Puts delivery-app reports and deposits side by side, across every location.", View: Recon },
  { id: "wait", tab: "Wait time & cancelled orders", title: "Wait-time and cancellation recovery", text: "Recovers revenue from avoidable driver waits and cancelled orders.", View: Wait },
  { id: "rep", tab: "Reputation management", title: "Reputation management", text: "Keeps track of reviews across locations and surfaces the ones that need attention.", View: Reputation },
  { id: "mkt", tab: "AI-driven marketing", title: "AI marketing", text: "Uses AI to optimize restaurants’ marketing campaigns, so the budget goes to the offers that actually bring in orders.", View: Marketing },
  { id: "onboard", tab: "Onboarding agent", title: "Onboarding agent", text: "An internal agent that does the onboarding legwork, so neither the client nor the PrepProof team has to.", View: Onboard },
  { id: "ingest", tab: "Data ingestion", title: "Marketplace ingestion", text: "Connects the delivery apps, with browser sessions, transaction processing, and multi-org accounts for franchise groups.", View: Ingest },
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

  // On phones the tabs are one row that scrolls sideways: keep the active tab in view, without moving the page.
  const nav = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  useEffect(() => {
    const n = nav.current;
    const tab = n?.children[at] as HTMLElement | undefined;
    if (!n || !tab || n.scrollWidth <= n.clientWidth) return;
    n.scrollTo({ left: tab.offsetLeft - (n.clientWidth - tab.offsetWidth) / 2, behavior: reduce ? "auto" : "smooth" });
  }, [at, reduce]);

  return (
    <div ref={ref} className="glass-panel ps" onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)} onPointerLeave={() => setHover(false)}>
      <div className="mock-bar">
        <i />
        <i />
        <i />
        <b>PrepProof</b>
      </div>
      <div className="ps-body">
        <div ref={nav} className="ps-nav" role="tablist" aria-label="PrepProof products" aria-orientation="vertical">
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
