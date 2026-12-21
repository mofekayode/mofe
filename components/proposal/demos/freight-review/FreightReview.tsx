"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { cx } from "@/lib/cx";
import {
  GATE_RECORD,
  INITIAL,
  INVOICE,
  RATE,
  SHIPMENT,
  dayLabel,
  documents,
  receive,
  review,
  usd,
  type CaseState,
  type LineId,
  type LineReview,
  type LineStatus,
  type SourceDoc,
} from "./model";
import s from "./FreightReview.module.css";

/*
 * Freight invoice walkthrough: one invoice, why one charge needs evidence, where each number comes
 * from, and what changes when the missing document arrives. Everything is derived from the fixture
 * in ./model, in memory. Nothing is read by OCR or a model, and nothing is sent, approved, paid or posted.
 *
 * On a wide screen the sources sit beside the invoice; on a phone they open directly under the
 * selected line. It's one element either way: CSS grid places it.
 */

const SAMPLE = "Sample shipment · Simulated data";
const LABEL: Record<LineStatus, string> = { matches: "Matches rate", review: "Needs review", supported: "Supported" };
const TAB: Record<string, string> = { RC: "Rate confirmation", BOL: "Bill of lading", POD: "Proof of delivery", GR: "Gate record" };

export function FreightReview() {
  const [state, setState] = useState<CaseState>(INITIAL);
  /** The $180 review has started: the gap and the draft are on screen. */
  const [reviewing, setReviewing] = useState(false);
  const [selected, setSelected] = useState<LineId | null>(null);
  const [openDoc, setOpenDoc] = useState(RATE.id);
  const [notice, setNotice] = useState<{ n: number; doc: string; text: string } | null>(null);
  const [said, setSaid] = useState("");
  const focusNext = useRef<"primary" | "status" | null>(null);
  const primaryRef = useRef<HTMLButtonElement>(null);
  const statusRef = useRef<HTMLParagraphElement>(null);
  const uid = useId();

  // Focus moves only after the change it follows has rendered.
  useEffect(() => {
    const f = focusNext.current;
    focusNext.current = null;
    if (f === "primary") primaryRef.current?.focus();
    if (f === "status") statusRef.current?.focus();
  });

  const r = review(state);
  const docs = documents(state);
  const det = r.lines.find((l) => l.line.id === "detention")!;
  const gateOnFile = state.received.length > 0;
  const touched = reviewing || selected !== null || gateOnFile;

  const select = (l: LineReview) => {
    const on = selected !== l.line.id;
    setSelected(on ? l.line.id : null);
    if (on) setOpenDoc(l.firstDoc);
    if (on && l.line.id === "detention" && !reviewing) {
      setReviewing(true);
      setSaid(r.gap ?? "");
    }
  };

  const startReview = () => {
    setReviewing(true);
    setSelected("detention");
    setOpenDoc(det.firstDoc);
    setSaid(`${r.gap ?? ""} The sources are shown, and a draft request that hasn’t been sent.`);
  };

  const addGate = () => {
    setState(receive(state, GATE_RECORD).state);
    setSelected("detention");
    setOpenDoc(GATE_RECORD.id);
    setNotice(null);
    setSaid(""); // focus moves to the new status, which is read out instead
    focusNext.current = "status";
  };

  // The same record again: receive() hands back the same state, so nothing on the page changes but the notice.
  const replay = () => {
    const out = receive(state, GATE_RECORD);
    setState(out.state);
    setNotice((n) => ({
      n: (n?.n ?? 0) + 1,
      doc: GATE_RECORD.id,
      text: out.outcome === "duplicate" ? "Already processed. No changes." : "Processed.",
    }));
  };

  const reset = () => {
    setState(INITIAL);
    setReviewing(false);
    setSelected(null);
    setOpenDoc(RATE.id);
    setNotice(null);
    setSaid("Back to the initial case.");
    focusNext.current = "primary";
  };

  const primary = !reviewing
    ? { label: `Review ${usd(det.line.amount)} charge`, run: startReview }
    : det.status === "review" && !gateOnFile
      ? { label: "Add sample gate record", run: addGate }
      : null;

  const evidence = (line: LineReview | null) => (
    <Evidence uid={uid} line={line} docs={docs} open={openDoc} onOpen={setOpenDoc} gateOnFile={gateOnFile} />
  );

  return (
    <div className={s.demo}>
      <div className={s.bar}>
        <p className={s.barLabel}>
          <b>Invoice review</b>
          <span className={s.sample}>{SAMPLE}</span>
        </p>
        {touched && (
          <div className={s.quiet}>
            {gateOnFile && (
              <button type="button" className={s.ghost} onClick={replay}>
                Replay document
              </button>
            )}
            <button type="button" className={s.ghost} onClick={reset}>
              Reset
            </button>
          </div>
        )}
      </div>

      <div className={s.case}>
        <header className={s.summary}>
          <h1 className={s.title}>Invoice {INVOICE.id}</h1>
          <p className={s.meta}>
            Shipment {SHIPMENT.id} · {SHIPMENT.mode} · {dayLabel(SHIPMENT.delivered)}
          </p>
          <p ref={statusRef} tabIndex={-1} className={cx(s.status, r.held ? s.hold : s.clear)}>
            <Mark ok={r.held === 0} />
            {r.status}
          </p>
          <p role="status" className={s.notice}>
            {notice && (
              <span key={notice.n}>
                <b>{notice.doc}</b> {notice.text}
              </span>
            )}
          </p>
        </header>

        {r.lines.map((l) => {
          const on = selected === l.line.id;
          return (
            <div key={l.line.id} className={s.lineWrap}>
              <button type="button" className={cx(s.line, on && s.on)} aria-pressed={on} onClick={() => select(l)}>
                <span className={s.lineTop}>
                  <span className={s.lineLabel}>{l.line.label}</span>
                  <span className={s.lineAmt}>{usd(l.line.amount)}</span>
                </span>
                <span className={s.lineBottom}>
                  <Badge status={l.status} />
                  <span className={s.lineNote}>{l.note}</span>
                  <span className={s.src} aria-hidden="true">
                    {on ? "Sources shown" : "Sources"}
                  </span>
                </span>
              </button>
              {on && evidence(l)}
            </div>
          );
        })}
        {selected === null && evidence(null)}

        <div className={s.total}>
          <span>Invoice total</span>
          <b>{usd(r.total)}</b>
        </div>

        <div className={s.next}>
          {reviewing && r.gap && <p className={s.gapLine}>{r.gap}</p>}
          {reviewing && r.draft && (
            <figure className={s.draft}>
              <figcaption>Draft request · Not sent</figcaption>
              <blockquote>{r.draft}</blockquote>
            </figure>
          )}
          {r.gate && (
            <div className={cx(s.calc, r.held === 0 && s.calcOk)}>
              <p className={s.calcHead}>{r.gate.record.id}, checked before use</p>
              <ul className={s.checks}>
                {r.gate.checks.map((c) => (
                  <li key={c.label}>
                    <Mark ok={c.ok} />
                    <span>
                      {c.label}: {c.detail}
                      <span className="sr-only">{c.ok ? ", passed" : ", failed"}</span>
                    </span>
                  </li>
                ))}
              </ul>
              <dl className={s.times}>
                <div>
                  <dt>Gate in</dt>
                  <dd>{r.gate.record.gateIn}</dd>
                </div>
                <div>
                  <dt>Gate out</dt>
                  <dd>{r.gate.record.gateOut}</dd>
                </div>
              </dl>
              {r.gate.calc && <p className={s.sum}>{r.gate.calc}</p>}
            </div>
          )}
          {primary ? (
            <button ref={primaryRef} type="button" className={s.primary} onClick={primary.run}>
              {primary.label}
            </button>
          ) : r.held === 0 ? (
            <p className={s.handoff}>Approval stays with your team. Nothing here approves, pays or posts the invoice.</p>
          ) : null}
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {said}
      </p>
    </div>
  );
}

/** The documents behind the selected line, with the fields its check used marked; or, with no line selected, the documents on file. */
function Evidence({
  uid,
  line,
  docs,
  open,
  onOpen,
  gateOnFile,
}: {
  uid: string;
  line: LineReview | null;
  docs: SourceDoc[];
  open: string;
  onOpen: (id: string) => void;
  gateOnFile: boolean;
}) {
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);
  const doc = docs.find((d) => d.id === open) ?? docs[0];
  const sources = line?.sources ?? [];
  const tone = new Map(sources.filter((x) => x.doc === doc.id).map((x) => [x.field, x.tone]));
  const used = new Set(sources.map((x) => x.doc));

  // Arrow keys move between documents, as in any tab list.
  const onKey = (e: KeyboardEvent, i: number) => {
    const n = docs.length;
    const j = { ArrowRight: (i + 1) % n, ArrowLeft: (i - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
    if (j === undefined) return;
    e.preventDefault();
    onOpen(docs[j].id);
    tabs.current[j]?.focus();
  };

  return (
    <section className={cx(s.evidence, !line && s.idle)} aria-label={line ? `Sources for ${line.line.label}` : "Documents on file"}>
      <p className={s.evHead}>
        {line ? (
          <>
            Sources for{" "}
            <b>
              {line.line.label} · {usd(line.line.amount)}
            </b>
          </>
        ) : (
          "Documents on file. Select a line to see where it comes from."
        )}
      </p>
      <div role="tablist" aria-label="Documents" className={s.tabs}>
        {docs.map((d, i) => {
          const on = d.id === doc.id;
          return (
            <button
              key={d.id}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`${uid}-tab-${d.id}`}
              aria-selected={on}
              aria-controls={`${uid}-doc`}
              tabIndex={on ? 0 : -1}
              className={cx(s.tab, used.has(d.id) && s.used)}
              onClick={() => onOpen(d.id)}
              onKeyDown={(e) => onKey(e, i)}
            >
              <b>{TAB[d.id.split("-")[0]] ?? d.title}</b>
              <small>{d.id}</small>
            </button>
          );
        })}
        {/* The missing document, in its place among the others: a tab that can't be opened yet. */}
        {!gateOnFile && (
          <button type="button" role="tab" aria-disabled="true" aria-selected={false} tabIndex={-1} className={s.missing}>
            <b>Gate record</b>
            <small>Not on file</small>
          </button>
        )}
      </div>

      <article role="tabpanel" id={`${uid}-doc`} aria-labelledby={`${uid}-tab-${doc.id}`} tabIndex={0} className={s.paper}>
        <header className={s.paperHead}>
          <b>{doc.title}</b>
          <span>{doc.id}</span>
        </header>
        <dl className={s.fields}>
          {doc.fields.map((f) => {
            const t = tone.get(f.key);
            return (
              <div key={f.key} className={cx(s.field, t && s[`t_${t}`])}>
                <dt>{f.label}</dt>
                <dd>
                  {t ? <mark>{f.value}</mark> : f.value}
                  {t && <span className="sr-only">{t === "gap" ? ", missing for this charge" : ", used for this charge"}</span>}
                </dd>
              </div>
            );
          })}
        </dl>
        <footer className={s.paperFoot}>{SAMPLE}</footer>
      </article>
    </section>
  );
}

function Badge({ status }: { status: LineStatus }) {
  return (
    <span className={cx(s.badge, s[`b_${status}`])}>
      <Mark ok={status !== "review"} />
      {LABEL[status]}
    </span>
  );
}

/** A tick or an exclamation mark, so status never rests on colour alone. */
function Mark({ ok }: { ok: boolean }) {
  return <i className={cx(s.mark, ok ? s.markOk : s.markWarn)} aria-hidden="true" />;
}
