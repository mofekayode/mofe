"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cx } from "@/lib/cx";
import {
  FIXTURE,
  MANAGER,
  activeApproval,
  applyRevision,
  approve,
  dateLabel,
  documents,
  handoff,
  money,
  pct,
  receive,
  start,
  timeLabel,
  usd,
  view,
  type DocId,
  type ItemId,
  type Mark,
  type SourceDoc,
  type State,
  type View,
} from "./model";
// The Halden walkthrough's styles, reused as they are: bar, buttons, status, tabs, documents, marks.
import base from "../freight-review/FreightReview.module.css";
import s from "./QuoteReview.module.css";

/*
 * Freight quotation walkthrough: can a manager catch a change in margin before the wrong price reaches
 * Odoo? One working panel: the quote on the left, the selected source on the right (on a phone, directly
 * under the selected item). Everything comes from the fixture in ./model, in memory. Nothing reads a
 * mailbox, sends email or writes to Odoo.
 */

const LABEL = "Freight quotation";
const SAMPLE = "Fictional shipment · Simulated data";
type Tab = DocId | "copy";
type Block = { key: string; item?: ItemId; node: ReactNode };

export function QuoteReview() {
  const [state, setState] = useState<State>(() => start());
  const [reviewed, setReviewed] = useState(false);
  const [selected, setSelected] = useState<ItemId | null>(null);
  const [tab, setTab] = useState<Tab>("email");
  const [showFields, setShowFields] = useState(false);
  const [notice, setNotice] = useState<{ n: number; text: string } | null>(null);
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

  const v = view(state, { reviewed });
  const docs = documents(state);
  const cur = v.current;
  const f = FIXTURE;
  const touched = reviewed || state.tick > 1 || selected !== null;
  const say = (text: string) => setNotice((n) => ({ n: (n?.n ?? 0) + 1, text }));

  /* ---------- What each selectable item points at ---------- */
  const items = new Map<ItemId, { marks: Mark[]; tab: Tab }>();
  for (const x of v.fields) items.set(`field:${x.id}`, { marks: x.marks, tab: x.marks[0]?.doc ?? "email" });
  for (const c of v.charges) items.set(c.id, { marks: c.marks, tab: "rates" });
  items.set("price", { marks: v.priceMarks, tab: "rule" });
  items.set("copy", { marks: [], tab: "copy" });

  const select = (id: ItemId) => {
    const on = selected !== id;
    setSelected(on ? id : null);
    if (on) setTab(items.get(id)!.tab);
  };

  /* ---------- Actions ---------- */
  const run = () => {
    setNotice(null);
    if (v.next === "review") {
      setReviewed(true);
      setSelected(null);
      setTab("rates");
      setSaid(`Version 1: total cost ${usd(cur!.costCents)}, selling price ${usd(cur!.priceCents)}, gross margin ${pct(cur!.marginBps)}.`);
    } else if (v.next === "approve") {
      const r = approve(state, MANAGER, cur!.version);
      setState(r.state);
      if (r.outcome === "rejected") say(r.reason!);
      else setSaid(`Version ${cur!.version} approved by ${MANAGER.name}.`);
    } else if (v.next === "revise") {
      const r = applyRevision(state);
      setState(r.state);
      setSelected("charge:ocean");
      setTab("rates");
      setSaid(view(r.state, { reviewed: true }).impact ?? "");
    } else if (v.next === "handoff") {
      const r = handoff(state, { enquiry: cur!.enquiry, version: cur!.version, approvalId: activeApproval(state, cur!.version)?.id ?? null, requestedBy: MANAGER });
      setState(r.state);
      if (r.outcome !== "done") say(r.reason!);
      setSaid("");
      focusNext.current = "status";
    }
  };

  const replayMessage = () => say(receive(state, f.messageId).reason ?? "Received.");

  const replayHandoff = () => {
    const r = handoff(state, { enquiry: cur!.enquiry, version: cur!.version, approvalId: activeApproval(state, cur!.version)?.id ?? null, requestedBy: MANAGER });
    setState(r.state);
    say(r.reason ?? "Processed.");
  };

  const reset = () => {
    setState(start());
    setReviewed(false);
    setSelected(null);
    setTab("email");
    setShowFields(false);
    setNotice(null);
    setSaid("Back to the original case.");
    focusNext.current = "primary";
  };

  const primaryLabel =
    v.next === "review"
      ? "Review draft quote"
      : v.next === "approve"
        ? cur!.version === 1
          ? "Approve as manager"
          : "Approve revised quote"
        : v.next === "revise"
          ? "Apply revised carrier rate"
          : v.next === "handoff"
            ? "Simulate Odoo handoff"
            : null;

  /* ---------- The left column, as a flat list of blocks (the grid places the source beside them) ---------- */
  const blocks: Block[] = [];
  const row = (id: ItemId, label: ReactNode, value: ReactNode, extra?: ReactNode) => {
    const on = selected === id;
    return (
      <button type="button" className={cx(s.row, s.cell, on && s.on)} aria-pressed={on} onClick={() => select(id)}>
        <span className={s.rowLabel}>{label}</span>
        <span className={s.rowValue}>{value}</span>
        {extra}
        <span className={s.hint} aria-hidden="true">
          {on ? "Shown" : id === "copy" ? "Preview" : "Source"}
        </span>
      </button>
    );
  };

  blocks.push({
    key: "summary",
    node: (
      <header className={s.summary}>
        <h1 className={base.title}>Enquiry {f.enquiry}</h1>
        <p className={base.meta}>
          {v.enquiry?.fields.find((x) => x.id === "lane")?.value} · {f.mailboxLabel} · {dateLabel(f.sampleReviewDate)}
        </p>
        <p ref={statusRef} tabIndex={-1} className={cx(base.status, v.statusTone === "hold" ? base.hold : v.statusTone === "clear" ? base.clear : s.info)}>
          <StatusMark tone={v.statusTone} />
          {v.status}
        </p>
        <p role="status" className={base.notice}>
          {notice && <span key={notice.n}>{notice.text}</span>}
        </p>
      </header>
    ),
  });

  if (v.phase === "handed" && v.handoff && v.draft) {
    const h = v.handoff;
    const d = v.draft;
    blocks.push({
      key: "draft",
      node: (
        <div className={cx(base.calc, h.verified && base.calcOk, s.inset)}>
          <p className={base.calcHead}>Odoo sandbox draft · simulated</p>
          <dl className={s.kv}>
            {(
              [
                ["Reference", d.reference],
                ["Version", String(d.version)],
                ["Currency", d.currency],
                ["Total", usd(d.totalCents)],
                ["Key", d.key],
                ["Written", timeLabel(d.createdAt)],
              ] as const
            ).map(([k, val]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{val}</dd>
              </div>
            ))}
          </dl>
          <ul className={base.checks} aria-label="Read back from the sandbox">
            <li>
              <Tick ok={h.readBack.totalCents === d.totalCents} />
              <span>Total read back: {money(h.readBack.totalCents, h.readBack.currency)}</span>
            </li>
            <li>
              <Tick ok={h.readBack.currency === d.currency} />
              <span>Currency read back: {h.readBack.currency}</span>
            </li>
            <li>
              <Tick ok={h.readBack.reference === d.reference && h.readBack.version === d.version} />
              <span>
                {h.readBack.reference}, version {h.readBack.version}
              </span>
            </li>
          </ul>
          {h.problems.map((p) => (
            <p key={p} className={s.problem}>
              {p}
            </p>
          ))}
          <p className={s.small}>A draft in the sandbox, approved by {MANAGER.name}. Someone reviews it in Odoo before anything goes to the customer.</p>
        </div>
      ),
    });
  }

  // Enquiry fields: in full until the review starts (or when something blocks approval), then one line.
  const fieldRows = v.fields.map(
    (x): Block => ({
      key: `field:${x.id}`,
      item: `field:${x.id}`,
      node: row(
        `field:${x.id}`,
        x.label,
        x.value ?? "Not found",
        <span className={s.flag}>
          <Tick ok={x.ok} />
          <span className="sr-only">{x.ok ? "matches its source" : "doesn’t match its source"}</span>
        </span>,
      ),
    }),
  );
  if (!reviewed || v.phase === "blocked") {
    blocks.push({
      key: "fields-head",
      node: (
        <p className={cx(s.head, s.cell)}>
          <span>Extracted fields</span>
          <span>From {f.messageId} and {f.packingList.reference}</span>
        </p>
      ),
    });
    blocks.push(...fieldRows);
    blocks.push({
      key: "checks",
      node: (
        <ul className={cx(base.checks, s.checkList, s.cell)} aria-label="Checks against the sources">
          {v.checks.map((c) => (
            <li key={c.id} className={cx(!c.ok && s.checkBad)}>
              <Tick ok={c.ok} />
              <span>
                {c.label}: {c.detail}
                <span className="sr-only">{c.ok ? ", passed" : ", failed"}</span>
              </span>
            </li>
          ))}
        </ul>
      ),
    });
  } else {
    blocks.push({
      key: "fields-toggle",
      node: (
        <button type="button" className={cx(s.toggle, s.cell)} aria-expanded={showFields} onClick={() => setShowFields((x) => !x)}>
          <span>
            Enquiry fields · {v.fields.filter((x) => x.ok).length} of {v.fields.length} match their sources · {v.checks.filter((c) => c.ok).length} checks passed
          </span>
          <span className={s.hint}>{showFields ? "Hide" : "Show"}</span>
        </button>
      ),
    });
    if (showFields) blocks.push(...fieldRows);
  }

  if (reviewed && cur && v.phase !== "blocked") {
    const cancelled = v.cancelled[v.cancelled.length - 1];
    if (v.phase === "revised" && v.impact) {
      blocks.push({
        key: "impact",
        node: (
          <div className={cx(s.alert, s.inset)}>
            <p className={s.alertHead}>
              <StatusMark tone="hold" />
              {v.impact}
            </p>
            {cancelled && (
              <p>
                {cancelled.approvalId} at {timeLabel(state.approvals.find((a) => a.id === cancelled.approvalId)!.at)} approved version {cancelled.version} only, so it no
                longer applies. The transfer to Odoo is blocked until a manager approves version {cur.version}.
              </p>
            )}
            <p>
              Proposed selling price <b>{usd(cur.priceCents)}</b>, back to the {pct(f.teamRule.targetGrossMarginBps)} target. The quote agent can propose a price; it
              can’t give commercial approval.
            </p>
          </div>
        ),
      });
    }
    if (v.comparison) {
      const c = v.comparison;
      blocks.push({
        key: "comparison",
        node: (
          <div className={cx(s.cmpWrap, s.cell)}>
            <table className={s.cmp}>
              <caption className="sr-only">Version comparison. The middle column is a comparison only, not a quote version.</caption>
              <thead>
                <tr>
                  {c.head.map((h, i) => (
                    <th key={h} scope="col" className={cx(i === 2 && s.cmpMid)}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {c.rows.map((r) => (
                  <tr key={r.label} className={cx(r.label === "Gross margin" && s.cmpMargin)}>
                    <th scope="row">{r.label}</th>
                    {r.cells.map((x, i) => (
                      <td key={i} className={cx(i === 1 && s.cmpMid)}>
                        {x}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            <p className={s.small}>The middle column is a comparison only. There are two quote versions.</p>
          </div>
        ),
      });
    }

    blocks.push({
      key: "version-head",
      node: (
        <p className={cx(s.head, s.cell)}>
          <span>Version {cur.version}</span>
          <span>
            Priced from {cur.rateRef} · {cur.currency}
          </span>
        </p>
      ),
    });
    for (const c of v.charges) blocks.push({ key: c.id, item: c.id, node: row(c.id, c.label, <span className={s.num}>{usd(c.costCents)}</span>) });
    const fixedRow = (label: string, value: string, note?: string) => (
      <p className={cx(s.row, s.static, note && s.marginRow, s.cell)}>
        <span className={s.rowLabel}>{label}</span>
        <b className={cx(s.rowValue, s.num)}>{value}</b>
        {note && <span className={s.fixedNote}>{note}</span>}
      </p>
    );
    blocks.push({ key: "cost", node: fixedRow("Total cost", usd(cur.costCents)) });
    blocks.push({
      key: "price",
      item: "price",
      node: row("price", "Selling price", <span className={s.num}>{usd(cur.priceCents)}</span>),
    });
    blocks.push({ key: "profit", node: fixedRow("Gross profit", usd(cur.profitCents)) });
    blocks.push({ key: "margin", node: fixedRow("Gross margin", pct(cur.marginBps), `Target ${pct(f.teamRule.targetGrossMarginBps)}`) });
    blocks.push({ key: "copy", item: "copy", node: row("copy", "Customer copy", "Route, price, validity, exclusions") });

    if (v.approval) {
      blocks.push({
        key: "approval",
        node: (
          <p className={cx(s.approval, s.cell)}>
            <Tick ok />
            <span>
              Approved by {v.approval.actor.name} ({v.approval.actor.role}) · version {v.approval.version} · {timeLabel(v.approval.at)} · {v.approval.id}
            </span>
          </p>
        ),
      });
    }
    if (v.versions.length > 1) {
      blocks.push({
        key: "versions",
        node: (
          <div className={cx(s.versions, s.cell)}>
            <p className={s.headInline}>Versions</p>
            <ol>
              {v.versions.map((x) => (
                <li key={x.version}>
                  <b>Version {x.version}</b>
                  <span className={s.num}>
                    {usd(x.priceCents)} · {pct(x.marginBps)}
                  </span>
                  <span>{x.rateRef}</span>
                  <span className={s.vState}>{x.state}</span>
                </li>
              ))}
            </ol>
          </div>
        ),
      });
    }
  }

  blocks.push({
    key: "next",
    node: (
      <div className={cx(s.next, s.cell)}>
        {v.next === "revise" && (
          <p className={s.eventNote} id={`${uid}-event`}>
            <span className={s.tag}>Sample event</span>A later supplier update arrives before anything is written to Odoo.
          </p>
        )}
        {primaryLabel ? (
          <button
            ref={primaryRef}
            type="button"
            className={base.primary}
            onClick={run}
            aria-describedby={v.next === "revise" ? `${uid}-event` : undefined}
          >
            {primaryLabel}
          </button>
        ) : v.phase === "handed" ? (
          <p className={s.small}>Nothing further in this walkthrough. Replay the handoff or reset to start again.</p>
        ) : null}
      </div>
    ),
  });

  if (reviewed) {
    blocks.push({
      key: "log",
      node: (
        <details className={cx(s.log, s.cell)}>
          <summary>Decision log · {v.decisions.length} entries</summary>
          <ol>
            {v.decisions.map((d, i) => (
              <li key={i}>
                <span className={s.num}>{timeLabel(d.at)}</span>
                <span>
                  <b>{d.actor.name}</b>
                  {d.version !== null && <> · version {d.version}</>}
                </span>
                <span>{d.text}</span>
              </li>
            ))}
          </ol>
        </details>
      ),
    });
  }

  // A selection only stands while its item is on screen.
  const shown = new Set(blocks.flatMap((b) => (b.item ? [b.item] : [])));
  const sel = selected && shown.has(selected) ? selected : null;
  const copyAvailable = reviewed && !!v.customerCopy && v.phase !== "blocked";
  const openTab: Tab = tab === "copy" && !copyAvailable ? "email" : tab;

  const evidence = (id: ItemId | null) => (
    <Evidence
      uid={uid}
      item={id}
      marks={id ? items.get(id)!.marks : []}
      docs={docs}
      open={openTab}
      onOpen={setTab}
      copy={copyAvailable ? v.customerCopy : null}
      labelFor={(x) => (x ? blockLabel(x, v) : null)}
    />
  );

  return (
    <div className={cx(base.demo, s.root)}>
      <div className={base.bar}>
        <p className={base.barLabel}>
          <b>{LABEL}</b>
          <span className={base.sample}>{SAMPLE}</span>
        </p>
        <div className={base.quiet}>
          <button type="button" className={base.ghost} onClick={replayMessage}>
            Replay message
          </button>
          {v.phase === "handed" && (
            <button type="button" className={base.ghost} onClick={replayHandoff}>
              Replay handoff
            </button>
          )}
          {touched && (
            <button type="button" className={base.ghost} onClick={reset}>
              Reset
            </button>
          )}
        </div>
      </div>

      <div className={s.case} style={{ "--rows": blocks.length } as React.CSSProperties}>
        {blocks.map((b) =>
          b.item ? (
            <div key={b.key} className={s.wrap}>
              {b.node}
              {sel === b.item && evidence(b.item)}
            </div>
          ) : (
            <div key={b.key} className={cx(s.cell, s.block)}>
              {b.node}
            </div>
          ),
        )}
        {sel === null && evidence(null)}
      </div>

      <p className="sr-only" aria-live="polite">
        {said}
      </p>
    </div>
  );
}

function blockLabel(id: ItemId, v: View) {
  if (id === "copy") return "Customer copy";
  if (id === "price") return `Selling price · ${usd(v.current!.priceCents)}`;
  if (id.startsWith("charge:")) {
    const c = v.charges.find((x) => x.id === id)!;
    return `${c.label} · ${usd(c.costCents)}`;
  }
  const fd = v.fields.find((x) => `field:${x.id}` === id)!;
  return `${fd.label} · ${fd.value ?? "Not found"}`;
}

/** The selected item's sources, with what it uses marked; or the documents on file when nothing is selected. */
function Evidence({
  uid,
  item,
  marks,
  docs,
  open,
  onOpen,
  copy,
  labelFor,
}: {
  uid: string;
  item: ItemId | null;
  marks: Mark[];
  docs: SourceDoc[];
  open: Tab;
  onOpen: (t: Tab) => void;
  copy: View["customerCopy"];
  labelFor: (id: ItemId | null) => string | null;
}) {
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);
  const list: Array<{ id: Tab; tab: string; ref: string }> = [
    ...docs.map((d) => ({ id: d.id as Tab, tab: d.tab, ref: d.ref })),
    ...(copy ? [{ id: "copy" as Tab, tab: "Customer copy", ref: "Preview" }] : []),
  ];
  const at = list.findIndex((x) => x.id === open);
  const current = at >= 0 ? list[at].id : list[0].id;
  const used = new Set(marks.map((m) => m.doc as Tab));
  const hasRates = docs.some((d) => d.id === "rates");

  const onKey = (e: KeyboardEvent, i: number) => {
    const n = list.length;
    const j = { ArrowRight: (i + 1) % n, ArrowLeft: (i - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
    if (j === undefined) return;
    e.preventDefault();
    onOpen(list[j].id);
    tabs.current[j]?.focus();
  };

  const doc = docs.find((d) => d.id === current);
  const label = labelFor(item);

  return (
    <section className={cx(base.evidence, s.evidence, !item && s.idle)} aria-label={label ? `Sources for ${label}` : "Sources on file"}>
      <p className={base.evHead}>
        {item === "copy" ? (
          <>
            <b>Customer copy</b>, as the customer would see it. Buy rates, profit, margin and supplier details are left out.
          </>
        ) : label ? (
          <>
            Sources for <b>{label}</b>
          </>
        ) : (
          "Sources on file. Select an item to see where it comes from."
        )}
      </p>
      <div role="tablist" aria-label="Sources" className={base.tabs}>
        {list.map((d, i) => {
          const on = d.id === current;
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
              aria-controls={`${uid}-panel`}
              tabIndex={on ? 0 : -1}
              className={cx(base.tab, used.has(d.id) && base.used)}
              onClick={() => onOpen(d.id)}
              onKeyDown={(e) => onKey(e, i)}
            >
              <b>{d.tab}</b>
              <small>{d.ref}</small>
            </button>
          );
        })}
        {!hasRates && (
          <button type="button" role="tab" aria-disabled="true" aria-selected={false} tabIndex={-1} className={base.missing}>
            <b>Rate sheet</b>
            <small>Not on file</small>
          </button>
        )}
      </div>

      <article role="tabpanel" id={`${uid}-panel`} aria-labelledby={`${uid}-tab-${current}`} tabIndex={0} className={base.paper}>
        {current === "copy" && copy ? (
          <>
            <header className={base.paperHead}>
              <b>{copy.title}</b>
              <span>Customer copy</span>
            </header>
            <dl className={base.fields}>
              {copy.rows.map(([k, val]) => (
                <div key={k} className={base.field}>
                  <dt>{k}</dt>
                  <dd>{val}</dd>
                </div>
              ))}
              <div className={base.field}>
                <dt>Excludes</dt>
                <dd>{copy.exclusions.join(", ")}</dd>
              </div>
            </dl>
            <footer className={base.paperFoot}>
              {copy.note} {SAMPLE}
            </footer>
          </>
        ) : doc ? (
          <>
            <header className={base.paperHead}>
              <b>{doc.title}</b>
              <span>{doc.ref}</span>
            </header>
            <dl className={base.fields}>
              {doc.fields.map((fd) => {
                const here = marks.filter((m) => m.doc === doc.id && m.field === fd.key);
                const whole = here.find((m) => !m.text);
                const inline = here.filter((m) => m.text);
                return (
                  <div key={fd.key} className={cx(base.field, fd.long && s.long, whole && TONE[whole.tone])}>
                    <dt>{fd.label}</dt>
                    <dd>
                      {inline.length ? highlight(fd.value, inline) : whole ? <mark>{fd.value}</mark> : fd.value}
                      {whole && <ToneNote tone={whole.tone} />}
                    </dd>
                  </div>
                );
              })}
            </dl>
            <footer className={base.paperFoot}>{SAMPLE}</footer>
          </>
        ) : null}
      </article>
    </section>
  );
}

const TONE: Record<Mark["tone"], string> = { support: base.t_support, gap: base.t_gap, old: s.t_old, new: s.t_new };

/** A visible word beside old and new rates, and screen-reader text for every mark, so none rests on colour. */
function ToneNote({ tone }: { tone: Mark["tone"] }) {
  if (tone === "old") return <span className={s.toneTag}>Previous rate</span>;
  if (tone === "new") return <span className={s.toneTag}>New rate</span>;
  return <span className="sr-only">{tone === "gap" ? ", the problem" : ", used for this item"}</span>;
}

/** The exact text an item came from, marked inside its field. */
function highlight(value: string, marks: Mark[]): ReactNode[] {
  const hits = marks
    .map((m) => ({ start: value.indexOf(m.text!), len: m.text!.length, tone: m.tone }))
    .filter((h) => h.start >= 0 && h.len > 0)
    .sort((a, b) => a.start - b.start);
  const out: ReactNode[] = [];
  let i = 0;
  for (const h of hits) {
    if (h.start < i) continue;
    out.push(value.slice(i, h.start));
    out.push(
      <mark key={h.start} className={cx(s.inline, h.tone === "gap" && s.inlineGap)}>
        {value.slice(h.start, h.start + h.len)}
        <span className="sr-only">{h.tone === "gap" ? ", the problem" : ", used for this item"}</span>
      </mark>,
    );
    i = h.start + h.len;
  }
  out.push(value.slice(i));
  return out;
}

function Tick({ ok }: { ok: boolean }) {
  return <i className={cx(base.mark, ok ? base.markOk : base.markWarn)} aria-hidden="true" />;
}

function StatusMark({ tone }: { tone: View["statusTone"] }) {
  if (tone === "info") return <i className={cx(base.mark, s.markInfo)} aria-hidden="true" />;
  return <Tick ok={tone === "clear"} />;
}
