"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CountingNumber } from "@/components/motion/CountingNumber";
import { cx } from "@/lib/cx";
import { CheckIcon, MailIcon, PowerIcon, ReplayIcon, ShieldIcon, SparkIcon } from "@/components/site/Icons";

type Phase = "intake" | "draft" | "waiting" | "replied" | "pricing" | "priced" | "sending" | "delivered";
type LogLine = { id: number; code: string; text: string; tone?: "ok" | "warn" | "info" };

const STEPS = [
  { k: "Intake", s: "Pull the request together" },
  { k: "Clarify", s: "Ask before guessing" },
  { k: "Price", s: "From the ERP, not a model" },
  { k: "Deliver", s: "Exactly once, or flagged" },
];

const stepOf = (p: Phase) =>
  p === "intake" ? 0 : p === "draft" || p === "waiting" || p === "replied" ? 1 : p === "pricing" || p === "priced" ? 2 : 3;

export function QuoteDemo() {
  const [phase, setPhase] = useState<Phase>("intake");
  const [log, setLog] = useState<LogLine[]>([
    { id: 0, code: "review_requested", text: "UNIT_CONFLICT on line L1 · sources email:1, sheet:2:D7", tone: "warn" },
  ]);
  const [worker, setWorker] = useState<"up" | "down" | "booting">("up");
  const [chaos, setChaos] = useState({ restarts: 0, replays: 0 });
  const nextId = useRef(1);
  const busy = useRef(false);

  const push = (code: string, text: string, tone?: LogLine["tone"]) =>
    setLog((l) => [...l, { id: nextId.current++, code, text, tone }].slice(-6));

  const later = (ms: number, fn: () => void) => window.setTimeout(fn, ms);

  useEffect(() => {
    if (phase === "replied") {
      const t = later(1100, () => {
        setPhase("pricing");
        push("erp_lookup", "Account price and availability requested for LS-42", "info");
      });
      return () => window.clearTimeout(t);
    }
    if (phase === "pricing") {
      const t = later(1200, () => {
        setPhase("priced");
        push("quote_priced", "revision 2 · 3 packs × 4800 minor = 14400 USD minor", "ok");
      });
      return () => window.clearTimeout(t);
    }
    if (phase === "sending") {
      const t = later(1300, () => {
        setPhase("delivered");
        push("delivery_confirmed", "send_intent intent-demo-2 · receipt receipt-demo-8", "ok");
      });
      return () => window.clearTimeout(t);
    }
  }, [phase]);

  const reset = () => {
    setPhase("intake");
    setWorker("up");
    setChaos({ restarts: 0, replays: 0 });
    nextId.current = 1;
    setLog([{ id: 0, code: "review_requested", text: "UNIT_CONFLICT on line L1 · sources email:1, sheet:2:D7", tone: "warn" }]);
  };

  const restart = () => {
    if (busy.current) return;
    busy.current = true;
    setWorker("down");
    push("worker_killed", "Process terminated mid-run", "warn");
    later(900, () => setWorker("booting"));
    later(1700, () => {
      setWorker("up");
      push("worker_restarted", "Lease recovered · thread quote-demo-01 reloaded from checkpoint", "info");
      later(450, () => {
        push("send_skipped", "intent-demo-2 already confirmed by receipt · no resend", "ok");
        setChaos((c) => ({ ...c, restarts: c.restarts + 1 }));
        busy.current = false;
      });
    });
  };

  const replay = () => {
    if (busy.current) return;
    busy.current = true;
    push("inbound_replayed", "Same provider event re-delivered", "warn");
    later(650, () => {
      push("duplicate_ignored", "Unique (tenant, connector, provider event) · case unchanged", "ok");
      setChaos((c) => ({ ...c, replays: c.replays + 1 }));
      busy.current = false;
    });
  };

  const step = stepOf(phase);
  const resolved = phase !== "intake" && phase !== "draft" && phase !== "waiting";
  const sent = phase === "delivered" ? 1 : 0;

  return (
    <div className="demo qd" data-spot="">
      {/* Stepper */}
      <ol className="qd-steps" aria-label="Quote progress">
        {STEPS.map((s, i) => (
          <li key={s.k} className={cx("qd-step", i < step && "is-done", i === step && "is-on")} aria-current={i === step ? "step" : undefined}>
            <span className="qd-step-dot">{i < step ? <CheckIcon /> : i + 1}</span>
            <span className="qd-step-k">{s.k}</span>
            <span className="qd-step-s">{s.s}</span>
          </li>
        ))}
        <motion.span className="qd-steps-bar" aria-hidden animate={{ scaleX: step / (STEPS.length - 1) }} transition={{ type: "spring", stiffness: 120, damping: 22 }} />
      </ol>

      <div className="qd-body">
        {/* Request column */}
        <div className="qd-col">
          <span className="qd-col-k">Request · case quote-demo-01</span>
          <div className="qd-mail">
            <div className="qd-mail-head">
              <span className="qd-mail-ico">
                <MailIcon />
              </span>
              <div>
                <b>Purchasing · West site</b>
                <small>Quote request · 1 attachment</small>
              </div>
            </div>
            <p>
              “Please quote <mark className={cx("qd-mark", resolved && "is-ok")}>twelve rolls</mark> of LS-42 label stock for our West site.”
            </p>
            <div className="qd-sheet" role="table" aria-label="Attached spreadsheet, rows 6 and 7">
              <div className="qd-sheet-name">request.xlsx · Sheet 2</div>
              <div className="qd-row qd-row--h" role="row">
                <span role="columnheader" />
                <span role="columnheader">A</span>
                <span role="columnheader">B</span>
                <span role="columnheader">C</span>
                <span role="columnheader">D</span>
              </div>
              <div className="qd-row" role="row">
                <span role="rowheader">6</span>
                <span role="cell">SKU</span>
                <span role="cell">Item</span>
                <span role="cell">Qty</span>
                <span role="cell">Unit</span>
              </div>
              <div className="qd-row" role="row">
                <span role="rowheader">7</span>
                <span role="cell">LS-42</span>
                <span role="cell">Label stock</span>
                <span role="cell">12</span>
                <span role="cell" className={cx("qd-cell-flag", resolved && "is-ok")}>
                  CS
                </span>
              </div>
            </div>
          </div>

          <AnimatePresence>
            {(phase === "waiting" || resolved) && (
              <motion.div
                key="q"
                className="qd-bubble qd-bubble--out"
                initial={{ opacity: 0, y: 10, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: "spring", stiffness: 380, damping: 30 }}
              >
                <small>Rep · approved question</small>
                Quick check on LS-42: do you need 12 rolls (3 cases) or 12 cases (48 rolls)?
              </motion.div>
            )}
            {resolved && (
              <motion.div
                key="a"
                className="qd-bubble qd-bubble--in"
                initial={{ opacity: 0, y: 10, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: "spring", stiffness: 380, damping: 30, delay: 0.1 }}
              >
                <small>
                  <ShieldIcon /> Verified customer contact
                </small>
                12 rolls, please.
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Review column */}
        <div className="qd-col qd-review">
          <span className="qd-col-k">Review screen</span>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={phase === "replied" ? "waiting" : phase === "sending" ? "delivered" : phase}
              initial={{ opacity: 0, y: 12, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -8, filter: "blur(4px)", transition: { duration: 0.14 } }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="qd-pane"
            >
              {phase === "intake" && (
                <>
                  <span className="chip chip--warn">Needs clarification</span>
                  <h4>The email and the sheet disagree.</h4>
                  <p>
                    The email says <b>12 rolls</b>. The sheet says <b>12 CS</b>. The catalog sells LS-42 by the case,
                    4 rolls per case, at the account’s ERP price of $48 per case.
                  </p>
                  <div className="qd-options">
                    <div className="qd-opt">
                      <small>If 12 rolls</small>
                      <b>3 cases · $144</b>
                    </div>
                    <div className="qd-opt">
                      <small>If 12 cases</small>
                      <b>12 cases · $576</b>
                    </div>
                  </div>
                  <p className="qd-fine">Before tax or freight. The system does not choose between them.</p>
                  <button type="button" className="btn qd-cta" onClick={() => setPhase("draft")}>
                    <SparkIcon />
                    Draft a clarification
                  </button>
                </>
              )}

              {phase === "draft" && (
                <>
                  <span className="chip chip--info">Proposed · needs a rep</span>
                  <h4>One question resolves the ambiguity.</h4>
                  <div className="qd-draft">Quick check on LS-42: do you need 12 rolls (3 cases) or 12 cases (48 rolls)?</div>
                  <p className="qd-fine">The agent can propose a clarification. It has no credential to send email.</p>
                  <button
                    type="button"
                    className="btn qd-cta"
                    onClick={() => {
                      setPhase("waiting");
                      push("clarification_sent", "Approved by rep · workflow paused awaiting verified reply", "info");
                    }}
                  >
                    <CheckIcon />
                    Approve and send question
                  </button>
                </>
              )}

              {(phase === "waiting" || phase === "replied") && (
                <>
                  <span className="qd-paused">
                    <i aria-hidden />
                    {phase === "waiting" ? "Workflow paused · waiting for a verified reply" : "Reply attached · workflow resumed"}
                  </span>
                  <h4>{phase === "waiting" ? "Nothing moves until the customer answers." : "Same request, same thread."}</h4>
                  <p>
                    A reply from the verified contact attaches to the same request and wakes the paused workflow. A
                    phone clarification can be entered too, with who, where and when.
                  </p>
                  {phase === "waiting" && (
                    <button
                      type="button"
                      className="demo-btn demo-btn--sim"
                      onClick={() => {
                        setPhase("replied");
                        push("reply_attached", "Verified contact confirms 12 rolls · thread resumed", "ok");
                      }}
                    >
                      <MailIcon />
                      Simulate the customer’s reply
                    </button>
                  )}
                </>
              )}

              {phase === "pricing" && (
                <>
                  <span className="chip chip--info">Pricing in ERP</span>
                  <h4>Reading the account price…</h4>
                  <div className="qd-skel">
                    <span className="sk" />
                    <span className="sk" />
                    <span className="sk short" />
                  </div>
                </>
              )}

              {phase === "priced" && (
                <>
                  <span className="chip chip--ok">Ready for approval · revision 2</span>
                  <div className="qd-quote">
                    <div className="qd-line">
                      <span>
                        LS-42 Label stock
                        <small>4 rolls per case · ship to West site</small>
                      </span>
                      <span className="num">3 cases × $48.00</span>
                    </div>
                    <div className="qd-line qd-line--total">
                      <span>Subtotal</span>
                      <CountingNumber value={144} decimals={2} prefix="$" />
                    </div>
                    <div className="qd-line qd-line--muted">
                      <span>Tax and freight</span>
                      <span>Not confirmed · stays labeled</span>
                    </div>
                  </div>
                  <p className="qd-preview">
                    <small>Customer will receive</small>
                    “Quote for 3 cases (12 rolls) of LS-42 label stock: $144.00 before tax and freight.”
                  </p>
                  <button
                    type="button"
                    className="btn qd-cta"
                    onClick={() => {
                      setPhase("sending");
                      push("approval_recorded", "revision 2 · approval-demo-7 · hash of exact outbound text", "info");
                    }}
                  >
                    <CheckIcon />
                    Approve this exact revision
                  </button>
                </>
              )}

              {(phase === "sending" || phase === "delivered") && (
                <>
                  <span className={cx("chip", phase === "delivered" ? "chip--ok" : "chip--info")}>
                    {phase === "delivered" ? "Delivered · receipt recorded" : "Sending…"}
                  </span>
                  <ul className="qd-delivery">
                    {["Send intent committed", "Provider accepted", "Receipt recorded"].map((s, i) => (
                      <motion.li
                        key={s}
                        initial={{ opacity: 0, x: -6 }}
                        animate={{ opacity: phase === "delivered" || i === 0 ? 1 : 0.4, x: 0 }}
                        transition={{ delay: i * 0.25 }}
                      >
                        <span className={cx("qd-tick", (phase === "delivered" || i === 0) && "is-on")}>
                          <CheckIcon />
                        </span>
                        {s}
                      </motion.li>
                    ))}
                  </ul>
                  {phase === "delivered" && (
                    <div className="qd-chaos">
                      <p>
                        <b>Now try to break it.</b> The history should still show one request and one quote.
                      </p>
                      <div className="qd-chaos-btns">
                        <button type="button" className="demo-btn demo-btn--danger" onClick={restart} disabled={worker !== "up"}>
                          <PowerIcon />
                          Restart the worker
                        </button>
                        <button type="button" className="demo-btn" onClick={replay} disabled={worker !== "up"}>
                          <ReplayIcon />
                          Replay the inbound email
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Ledger */}
      <div className="qd-ledger">
        <div className="qd-counters">
          <div>
            <small>Requests</small>
            <b className="num">1</b>
          </div>
          <div>
            <small>Quotes sent</small>
            <motion.b key={sent} className="num" initial={{ scale: 1.25 }} animate={{ scale: 1 }}>
              {sent}
            </motion.b>
          </div>
          <div>
            <small>Duplicate sends</small>
            <b className="num">0</b>
          </div>
          <div>
            <small>Worker</small>
            <b className={cx("qd-worker", `is-${worker}`)}>
              <i aria-hidden />
              {worker === "up" ? "Running" : worker === "down" ? "Killed" : "Restarting"}
            </b>
          </div>
          {(chaos.restarts > 0 || chaos.replays > 0) && (
            <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}>
              <small>Survived</small>
              <b className="num">
                {chaos.restarts} restart{chaos.restarts === 1 ? "" : "s"} · {chaos.replays} replay{chaos.replays === 1 ? "" : "s"}
              </b>
            </motion.div>
          )}
        </div>
        <ol className="qd-log" aria-live="polite" aria-label="Case event log">
          <AnimatePresence initial={false} mode="popLayout">
            {log.map((l) => (
              <motion.li
                key={l.id}
                layout
                className={cx("qd-log-line", l.tone && `is-${l.tone}`)}
                initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, transition: { duration: 0.12 } }}
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
              >
                <code>{l.code}</code>
                <span>{l.text}</span>
              </motion.li>
            ))}
          </AnimatePresence>
        </ol>
        <button type="button" className="qd-reset" onClick={reset}>
          <ReplayIcon />
          Reset demo
        </button>
      </div>
    </div>
  );
}
