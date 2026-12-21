"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { cx } from "@/lib/cx";
import s from "./InvoiceCheck.module.css";

/*
 * Demo for an invoice-audit proposal: an agent checks three carrier invoices against the signed rate
 * confirmation and the proof of delivery. The moment that sells it is on the third invoice: the
 * carrier's word doesn't clear an overcharge, a signed amendment does.
 */

type Line = { label: string; billed: number; agreed: number; why?: string };
type Evidence = { kind: string; ref: string };
type Result =
  | { verdict: "approve"; reason: string }
  | { verdict: "dispute" | "ask"; amount: number; reason: string; draft?: string };

type Invoice = {
  id: string;
  carrier: string;
  load: string;
  lane: string;
  lines: Line[];
  evidence: Evidence[];
  result: Result;
};

const usd = (n: number) => `$${n.toLocaleString("en-US")}`;
const total = (lines: Line[], k: "billed" | "agreed") => lines.reduce((a, l) => a + l[k], 0);

const BASE: Invoice[] = [
  {
    id: "INV-40921",
    carrier: "Bluewater Carriers",
    load: "Load 88104",
    lane: "Reno, NV → Fresno, CA",
    lines: [
      { label: "Line haul", billed: 1850, agreed: 1850 },
      { label: "Fuel surcharge", billed: 212, agreed: 212 },
    ],
    evidence: [
      { kind: "Rate confirmation", ref: "RC-88104, signed Nov 28" },
      { kind: "Proof of delivery", ref: "POD-88104, Dec 2" },
    ],
    result: { verdict: "approve", reason: "Every charge matches the signed rate confirmation." },
  },
  {
    id: "INV-40933",
    carrier: "Ridgeline Freight",
    load: "Load 88127",
    lane: "Sparks, NV → Stockton, CA",
    lines: [
      { label: "Line haul", billed: 1600, agreed: 1600 },
      {
        label: "Detention, 3 hours",
        billed: 225,
        agreed: 0,
        why: "The proof of delivery shows check-in 08:02 and check-out 10:10: 2h 08m, inside the 2 free hours your rate confirmation allows.",
      },
    ],
    evidence: [
      { kind: "Rate confirmation", ref: "RC-88127: 2 free hours, then $75/h" },
      { kind: "Proof of delivery", ref: "POD-88127: in 08:02, out 10:10" },
    ],
    result: {
      verdict: "dispute",
      amount: 225,
      reason: "Detention billed for time inside the free window.",
      draft:
        "Hi Ridgeline team, on INV-40933 (load 88127) the detention of $225 is billed for 3 hours. The signed POD shows check-in at 08:02 and check-out at 10:10, which is within the 2 free hours on RC-88127. Could you send a corrected invoice without the detention line? Both documents are attached.",
    },
  },
  {
    id: "INV-40957",
    carrier: "Kestrel Logistics",
    load: "Load 88152",
    lane: "Reno, NV → Sacramento, CA",
    lines: [
      { label: "Line haul", billed: 2450, agreed: 2200, why: "$250 over the signed rate confirmation, RC-88152 at $2,200." },
      { label: "Fuel surcharge", billed: 190, agreed: 190 },
    ],
    evidence: [
      { kind: "Rate confirmation", ref: "RC-88152, signed Dec 1: $2,200" },
      { kind: "Proof of delivery", ref: "POD-88152, Dec 4" },
    ],
    result: { verdict: "ask", amount: 250, reason: "Line haul is $250 over the signed rate. Asking the carrier why before anyone disputes it." },
  },
];

type Extra = "none" | "email" | "amendment";

/** Invoice 3 after something new arrives. */
function withExtra(inv: Invoice, extra: Extra): Invoice {
  if (inv.id !== "INV-40957" || extra === "none") return inv;
  if (extra === "email") {
    return {
      ...inv,
      evidence: [...inv.evidence, { kind: "Carrier email", ref: "“We agreed $2,450 on the phone after the reroute.”" }],
      result: {
        verdict: "ask",
        amount: 250,
        reason:
          "Still flagged. A phone agreement isn’t on a signed document, so the original rate stands. Asked Kestrel for the signed amendment.",
        draft:
          "Hi Kestrel team, thanks for explaining the reroute on load 88152. To pay $2,450 instead of the $2,200 on RC-88152 we need the signed rate amendment. Could you send it over? We’ll approve the invoice as soon as it arrives.",
      },
    };
  }
  return {
    ...inv,
    lines: inv.lines.map((l) =>
      l.label === "Line haul" ? { ...l, agreed: 2450, why: "Matches amendment RC-88152-A: $2,450 after a reroute through Truckee, signed by both sides on Dec 3." } : l,
    ),
    evidence: [...inv.evidence, { kind: "Signed amendment", ref: "RC-88152-A, Dec 3: $2,450" }],
    result: {
      verdict: "approve",
      reason: "Cleared. The signed amendment replaces the original rate, so the $250 was agreed. Nothing for your team to do.",
    },
  };
}

type Status = "new" | "checking" | "done";

const LABEL: Record<Result["verdict"], string> = { approve: "Approved", dispute: "Dispute", ask: "Ask carrier" };

export function InvoiceCheck() {
  const [status, setStatus] = useState<Status[]>(BASE.map(() => "new"));
  const [sel, setSel] = useState(0);
  const [extra, setExtra] = useState<Extra>("none");
  const [rechecking, setRechecking] = useState(false);
  const [showDraft, setShowDraft] = useState(false);
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const invoices = BASE.map((inv) => withExtra(inv, extra));
  const running = status.some((x) => x === "checking");
  const allDone = status.every((x) => x === "done");

  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));

  const run = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setExtra("none");
    setShowDraft(false);
    setStatus(BASE.map(() => "new"));
    BASE.forEach((_, i) => {
      later(() => {
        setSel(i);
        setStatus((st) => st.map((x, j) => (j === i ? "checking" : x)));
      }, i * 1100 + 150);
      later(() => setStatus((st) => st.map((x, j) => (j === i ? "done" : x))), i * 1100 + 900);
    });
  };

  const reset = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setStatus(BASE.map(() => "new"));
    setExtra("none");
    setShowDraft(false);
    setSel(0);
  };

  const receive = (e: Extra) => {
    setRechecking(true);
    setShowDraft(false);
    later(() => {
      setExtra(e);
      setRechecking(false);
    }, 700);
  };

  const inv = invoices[sel];
  const st = rechecking && sel === 2 ? "checking" : status[sel];
  const done = st === "done";
  const r = inv.result;

  const held = invoices.reduce((a, x, i) => (status[i] === "done" && x.result.verdict !== "approve" ? a + x.result.amount : a), 0);
  const counts = invoices.reduce(
    (a, x, i) => (status[i] === "done" ? { ...a, checked: a.checked + 1, [x.result.verdict]: a[x.result.verdict] + 1 } : a),
    { checked: 0, approve: 0, dispute: 0, ask: 0 },
  );

  return (
    <div className={s.demo}>
      <div className={s.bar}>
        <div>
          <b>AP inbox</b>
          <span>3 new invoices · this morning</span>
        </div>
        <div className={s.actions}>
          {status.some((x) => x !== "new") && (
            <button type="button" className={s.ghost} onClick={reset} disabled={running}>
              Reset
            </button>
          )}
          <button type="button" className={s.primary} onClick={run} disabled={running}>
            {running ? "Checking…" : allDone ? "Run again" : "Run the agent"}
          </button>
        </div>
      </div>

      <div className={s.body}>
        <ol className={s.list} aria-label="Invoices">
          {invoices.map((x, i) => {
            const stx = rechecking && i === 2 ? "checking" : status[i];
            return (
              <li key={x.id}>
                <button type="button" className={cx(s.row, i === sel && s.on)} onClick={() => setSel(i)} aria-current={i === sel}>
                  <span className={s.rowMain}>
                    <b>{x.carrier}</b>
                    <small>
                      {x.id} · {x.load}
                    </small>
                  </span>
                  <span className={s.rowSide}>
                    <span className={s.amt}>{usd(total(x.lines, "billed"))}</span>
                    <Chip status={stx} verdict={x.result.verdict} amount={"amount" in x.result ? x.result.amount : 0} />
                  </span>
                </button>
              </li>
            );
          })}
        </ol>

        <div className={s.panel} aria-live="polite">
          <header className={s.head}>
            <div>
              <b>
                {inv.carrier} · {inv.id}
              </b>
              <small>
                {inv.load} · {inv.lane}
              </small>
            </div>
            <Chip status={st} verdict={r.verdict} amount={"amount" in r ? r.amount : 0} />
          </header>

          <table className={s.lines}>
            <thead>
              <tr>
                <th>Charge</th>
                <th className={s.r}>Billed</th>
                <th className={s.r}>Agreed</th>
                <th aria-label="Result" />
              </tr>
            </thead>
            <tbody>
              {inv.lines.map((l) => {
                const ok = l.billed === l.agreed;
                return (
                  <tr key={l.label} className={cx(done && !ok && s.bad)}>
                    <td>
                      {l.label}
                      {done && l.why && <small className={cx(s.why, ok && s.whyOk)}>{l.why}</small>}
                    </td>
                    <td className={s.r}>{usd(l.billed)}</td>
                    <td className={s.r}>{done ? usd(l.agreed) : st === "checking" ? <span className={s.dots} /> : "—"}</td>
                    <td className={s.mark}>{done ? (ok ? <i className={s.okMark} aria-label="Matches" /> : <i className={s.badMark} aria-label="Doesn’t match" />) : null}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <AnimatePresence mode="wait" initial={false}>
            {done ? (
              <motion.div
                key={`${inv.id}-${extra}`}
                className={cx(s.decision, s[r.verdict])}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.28 }}
              >
                <p className={s.verdict}>{r.verdict === "approve" ? "Approved" : r.verdict === "dispute" ? `Dispute ${usd(r.amount)}` : `Hold ${usd(r.amount)} and ask the carrier`}</p>
                <p>{r.reason}</p>
                <ul className={s.evidence}>
                  {inv.evidence.map((e) => (
                    <li key={e.kind + e.ref}>
                      <span>{e.kind}</span>
                      {e.ref}
                    </li>
                  ))}
                </ul>
                {"draft" in r && r.draft && (
                  <div className={s.draftWrap}>
                    <button type="button" className={s.link} onClick={() => setShowDraft((v) => !v)} aria-expanded={showDraft}>
                      {showDraft ? "Hide the draft" : "Read the draft it wrote"}
                    </button>
                    {showDraft && (
                      <blockquote className={s.draft}>
                        {r.draft}
                        <small>Waiting for someone on your team to send it.</small>
                      </blockquote>
                    )}
                  </div>
                )}
              </motion.div>
            ) : (
              <motion.p key="wait" className={s.hint} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                {st === "checking" ? "Finding the load, the rate confirmation and the proof of delivery…" : "Press “Run the agent” to check this morning’s invoices."}
              </motion.p>
            )}
          </AnimatePresence>

          {sel === 2 && status[2] === "done" && (
            <div className={s.moment}>
              <p>
                <b>Something new arrives for this invoice.</b> Try each one.
              </p>
              <div className={s.momentBtns}>
                <button type="button" className={cx(s.ghost, extra === "email" && s.picked)} onClick={() => receive("email")} disabled={rechecking}>
                  Carrier email: “we agreed $2,450”
                </button>
                <button type="button" className={cx(s.ghost, extra === "amendment" && s.picked)} onClick={() => receive("amendment")} disabled={rechecking}>
                  Signed amendment, $2,450
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <footer className={s.foot}>
        <span>
          Checked <b>{counts.checked}</b> of 3
        </span>
        <span>
          Approved <b>{counts.approve}</b>
        </span>
        <span>
          Flagged <b>{counts.dispute + counts.ask}</b>
        </span>
        <span>
          Held back <b>{usd(held)}</b>
        </span>
      </footer>
    </div>
  );
}

function Chip({ status, verdict, amount }: { status: Status; verdict: Result["verdict"]; amount: number }) {
  if (status === "new") return <span className={cx(s.chip, s.chipNew)}>New</span>;
  if (status === "checking") return <span className={cx(s.chip, s.chipBusy)}>Checking</span>;
  return (
    <span className={cx(s.chip, s[`chip_${verdict}`])}>
      {LABEL[verdict]}
      {verdict !== "approve" && ` ${usd(amount)}`}
    </span>
  );
}
