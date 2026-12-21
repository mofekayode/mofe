/*
 * The sample case behind the freight walkthrough: one road shipment, its documents and the rule that
 * decides whether its detention charge is supported. Deterministic and in memory: nothing here reads a
 * file, calls OCR or a model, or sends anything. Amounts are integer cents, and every figure the page
 * shows names the document field it came from, so the highlighted line, the total and the status agree.
 *
 * Fictional: HF-2048 and its terms exist only for this example. No imports, so plain Node can test it.
 */

export type Cents = number;

/** A local calendar day. The sample has no year. */
export type Day = { month: number; day: number };

export type Shipment = { id: string; mode: string; delivered: Day };
export type RateConfirmation = {
  id: string;
  shipment: string;
  baseFreight: Cents;
  freeMinutes: number;
  /** Charged per additional full hour after the free time. */
  detentionPerHour: Cents;
  /** This sample agreement accepts detention only with a signed gate record. */
  detentionNeedsGateRecord: boolean;
};
export type BillOfLading = { id: string; shipment: string; pallets: number };
export type ProofOfDelivery = {
  id: string;
  shipment: string;
  signed: boolean;
  pallets: number;
  date: Day;
  arrival: string | null;
  departure: string | null;
};
export type LineId = "freight" | "detention";
export type InvoiceLine = { id: LineId; label: string; amount: Cents };
export type Invoice = { id: string; shipment: string; lines: InvoiceLine[] };
/** Times are local "HH:MM". */
export type GateRecord = { id: string; shipment: string; signed: boolean; date: Day; gateIn: string; gateOut: string };

/* ---------- The fixture ---------- */

export const SHIPMENT: Shipment = { id: "HF-2048", mode: "Road freight", delivered: { month: 5, day: 12 } };

export const RATE: RateConfirmation = {
  id: "RC-2048",
  shipment: "HF-2048",
  baseFreight: 124_000,
  freeMinutes: 120,
  detentionPerHour: 9_000,
  detentionNeedsGateRecord: true,
};

export const BOL: BillOfLading = { id: "BOL-2048", shipment: "HF-2048", pallets: 12 };

export const POD: ProofOfDelivery = {
  id: "POD-2048",
  shipment: "HF-2048",
  signed: true,
  pallets: 12,
  date: { month: 5, day: 12 },
  arrival: null,
  departure: null,
};

export const INVOICE: Invoice = {
  id: "INV-2048",
  shipment: "HF-2048",
  lines: [
    { id: "freight", label: "Base freight", amount: 124_000 },
    { id: "detention", label: "Detention", amount: 18_000 },
  ],
};

/** Not on file at the start. "Add sample gate record" brings it in. */
export const GATE_RECORD: GateRecord = {
  id: "GR-2048",
  shipment: "HF-2048",
  signed: true,
  date: { month: 5, day: 12 },
  gateIn: "08:00",
  gateOut: "12:00",
};

/* ---------- Formatting ---------- */

/** "$1,240" or "$90.50". */
export const usd = (c: Cents) =>
  `$${(c / 100).toLocaleString("en-US", { minimumFractionDigits: c % 100 ? 2 : 0, maximumFractionDigits: 2 })}`;
/** "$1,240.00", as a document prints it. */
const usd2 = (c: Cents) => `$${(c / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const dayLabel = (d: Day) => `${MONTHS[d.month - 1]} ${d.day}`;
const sameDay = (a: Day, b: Day) => a.month === b.month && a.day === b.day;

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const WORDS = ["Zero", "One", "Two", "Three", "Four", "Five", "Six"];
const hoursWord = (min: number) => {
  const h = min / 60;
  return Number.isInteger(h) && h < WORDS.length ? `${WORDS[h]} ${h === 1 ? "hour" : "hours"}` : `${h} hours`;
};
/** "4 hours" or "3 h 30 min". */
const duration = (min: number) => (min % 60 === 0 ? plural(min / 60, "hour") : `${Math.floor(min / 60)} h ${min % 60} min`);

/** Minutes after midnight from "HH:MM", or null when it isn't a time. */
export const clock = (t: string) => {
  const m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(t);
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
};

/* ---------- State ---------- */

/** Documents received after the invoice, in arrival order, each under its shipment and document ID. */
export type CaseState = { received: ReadonlyArray<{ key: string; record: GateRecord }> };

export const INITIAL: CaseState = { received: [] };

/** A document's identity: its shipment and its document ID. */
export const recordKey = (r: { shipment: string; id: string }) => `${r.shipment}/${r.id}`;
const sameContent = (a: GateRecord, b: GateRecord) =>
  a.signed === b.signed && sameDay(a.date, b.date) && a.gateIn === b.gateIn && a.gateOut === b.gateOut;

/**
 * Process a document. The same document again changes nothing: the same state comes back, so there is
 * no second document, charge or status change. A corrected copy of it (same shipment and ID, different
 * content, e.g. now signed) replaces the earlier one rather than sitting beside it.
 */
export function receive(state: CaseState, record: GateRecord): { state: CaseState; outcome: "added" | "replaced" | "duplicate" } {
  const key = recordKey(record);
  const prior = state.received.find((x) => x.key === key);
  if (prior && sameContent(prior.record, record)) return { state, outcome: "duplicate" };
  if (prior) return { state: { received: state.received.map((x) => (x.key === key ? { key, record } : x)) }, outcome: "replaced" };
  return { state: { received: [...state.received, { key, record }] }, outcome: "added" };
}

/* ---------- The check ---------- */

/** A field in a source document that a line's check relies on, and whether it supports it or is the gap. */
export type SourceRef = { doc: string; field: string; tone: "support" | "gap" };
export type Check = { label: string; ok: boolean; detail: string };
export type LineStatus = "matches" | "review" | "supported";

export type LineReview = {
  line: InvoiceLine;
  status: LineStatus;
  /** One short line under the charge saying why. */
  note: string;
  sources: SourceRef[];
  /** The document to open first for this line. */
  firstDoc: string;
};

export type GateUse = {
  record: GateRecord;
  checks: Check[];
  /** The arithmetic, when the record passed every check. */
  calc: string | null;
  /** What the record supports, when it passed every check. */
  supports: Cents | null;
  /** Minutes on site, when the times are usable. */
  onSite: number | null;
};

export type CaseReview = {
  total: Cents;
  lines: LineReview[];
  /** Sum of the lines still in review. */
  held: Cents;
  /** The invoice's status line. */
  status: string;
  /** The gap in one sentence, while the detention line is in review. */
  gap: string | null;
  /** A request for the missing document: read-only and never sent. Gone once the gap is closed. */
  draft: string | null;
  gate: GateUse | null;
};

export const GAP_MISSING = "Delivery is confirmed. The signed receipt doesn’t show when the truck arrived or left.";
const DRAFT = (billed: Cents) =>
  `Could you share the signed gate record for ${SHIPMENT.id} showing arrival and departure on ${dayLabel(POD.date)}? We need it to verify the ${usd(billed)} detention charge.`;

/** Billable detention for a stay: full hours after the free time, at the agreed rate. */
export function detention(onSite: number, rate: RateConfirmation = RATE) {
  const hours = Math.floor(Math.max(0, onSite - rate.freeMinutes) / 60);
  return { hours, amount: hours * rate.detentionPerHour };
}

/** Shipment, signature, date and times, before a gate record counts as evidence. */
export function checkGate(r: GateRecord): Check[] {
  const tin = clock(r.gateIn);
  const tout = clock(r.gateOut);
  const timesOk = tin !== null && tout !== null && tout > tin;
  return [
    {
      label: "Shipment",
      ok: r.shipment === INVOICE.shipment,
      detail: r.shipment === INVOICE.shipment ? r.shipment : `${r.shipment}, not ${INVOICE.shipment}`,
    },
    { label: "Signature", ok: r.signed, detail: r.signed ? "Signed" : "Not signed" },
    {
      label: "Date",
      ok: sameDay(r.date, POD.date),
      detail: sameDay(r.date, POD.date) ? dayLabel(r.date) : `${dayLabel(r.date)}, not ${dayLabel(POD.date)}`,
    },
    {
      label: "Times",
      ok: timesOk,
      detail: tin === null || tout === null ? "Not readable" : timesOk ? `${r.gateIn} to ${r.gateOut}` : `Out ${r.gateOut} is before in ${r.gateIn}`,
    },
  ];
}

/** Why a record can't be used yet, from its first failed check. */
function failure(r: GateRecord, c: Check): string {
  switch (c.label) {
    case "Shipment":
      return `${r.id} is for shipment ${r.shipment}, not ${INVOICE.shipment}, so it can’t support this charge.`;
    case "Signature":
      return `${r.id} isn’t signed, and ${RATE.id} accepts detention only with a signed gate record.`;
    case "Date":
      return `${r.id} is dated ${dayLabel(r.date)}, but the delivery was on ${dayLabel(POD.date)}.`;
    default:
      return clock(r.gateIn) === null || clock(r.gateOut) === null
        ? `${r.id} doesn’t show readable arrival and departure times.`
        : `${r.id} shows the truck leaving before it arrived, so the time on site can’t be worked out.`;
  }
}

function assessGate(r: GateRecord): GateUse {
  const checks = checkGate(r);
  if (!checks.every((c) => c.ok)) return { record: r, checks, calc: null, supports: null, onSite: null };
  const onSite = clock(r.gateOut)! - clock(r.gateIn)!;
  const { hours, amount } = detention(onSite);
  const calc = `${duration(onSite)} on site − ${RATE.freeMinutes / 60} free = ${plural(hours, "billable hour")}. ${hours} × ${usd(RATE.detentionPerHour)} = ${usd(amount)}.`;
  return { record: r, checks, calc, supports: amount, onSite };
}

const ref = (doc: string, tone: SourceRef["tone"], ...fields: string[]) => fields.map((field) => ({ doc, field, tone }));

function reviewFreight(line: InvoiceLine): LineReview {
  const ok = line.amount === RATE.baseFreight;
  return {
    line,
    status: ok ? "matches" : "review",
    note: ok ? `Same as the base freight on ${RATE.id}.` : `${RATE.id} sets base freight at ${usd(RATE.baseFreight)}.`,
    sources: ref(RATE.id, "support", "baseFreight"),
    firstDoc: RATE.id,
  };
}

function reviewDetention(line: InvoiceLine, state: CaseState) {
  const delivered = [...ref(BOL.id, "support", "pallets"), ...ref(POD.id, "support", "received", "date", "signature")];
  const terms = ref(RATE.id, "support", "detentionRate", "detentionEvidence");
  const records = state.received.map((x) => x.record);

  if (records.length === 0) {
    return {
      review: {
        line,
        status: "review" as const,
        note: `${RATE.id} requires a signed gate record. None is on file.`,
        sources: [...terms, ...delivered, ...ref(POD.id, "gap", "arrival", "departure")],
        firstDoc: RATE.id,
      },
      gap: GAP_MISSING,
      draft: DRAFT(line.amount),
      gate: null,
    };
  }

  // A record that passes every check and supports the billed amount clears the line; otherwise the latest one explains why not.
  const uses = records.map(assessGate);
  const use = uses.find((u) => u.supports === line.amount) ?? uses[uses.length - 1];
  const r = use.record;
  const gateRefs = (tone: (field: string) => SourceRef["tone"]) =>
    ["shipment", "date", "gateIn", "gateOut", "signature"].map((field) => ({ doc: r.id, field, tone: tone(field) }));

  if (use.supports === null) {
    const failed = use.checks.filter((c) => !c.ok);
    const bad = new Set(failed.flatMap((c) => (c.label === "Shipment" ? ["shipment"] : c.label === "Signature" ? ["signature"] : c.label === "Date" ? ["date"] : ["gateIn", "gateOut"])));
    return {
      review: {
        line,
        status: "review" as const,
        note: `${r.id} can’t be used yet: ${failed.map((c) => c.label.toLowerCase()).join(", ")} check failed.`,
        sources: [...terms, ...delivered, ...ref(POD.id, "gap", "arrival", "departure"), ...gateRefs((f) => (bad.has(f) ? "gap" : "support"))],
        firstDoc: r.id,
      },
      gap: failure(r, failed[0]),
      draft: DRAFT(line.amount),
      gate: use,
    };
  }

  if (use.supports !== line.amount) {
    return {
      review: {
        line,
        status: "review" as const,
        note: `${r.id} supports ${usd(use.supports)} of the ${usd(line.amount)} billed.`,
        sources: [...terms, ...delivered, ...gateRefs(() => "support")],
        firstDoc: r.id,
      },
      gap: `The gate record supports ${usd(use.supports)} under ${RATE.id}. The line bills ${usd(line.amount)}, so it stays in review for your team.`,
      draft: null,
      gate: use,
    };
  }

  return {
    review: {
      line,
      status: "supported" as const,
      note: `${r.id} shows ${duration(use.onSite!)} on site: ${plural(detention(use.onSite!).hours, "billable hour")}.`,
      sources: [...terms, ...delivered, ...gateRefs(() => "support")],
      firstDoc: r.id,
    },
    gap: null,
    draft: null,
    gate: use,
  };
}

/** The whole case, derived from the fixture and the documents received so far. */
export function review(state: CaseState): CaseReview {
  const total = INVOICE.lines.reduce((a, l) => a + l.amount, 0);
  const d = reviewDetention(INVOICE.lines.find((l) => l.id === "detention")!, state);
  const lines = INVOICE.lines.map((line) => (line.id === "detention" ? d.review : reviewFreight(line)));

  const held = lines.reduce((a, l) => (l.status === "review" ? a + l.line.amount : a), 0);
  const missing = d.gate === null || d.gate.supports === null;
  const status = held === 0 ? `${usd(total)} supported · Awaiting approval.` : `${usd(held)} ${missing ? "needs supporting evidence" : "needs review"}.`;
  return { total, lines, held, status, gap: d.gap, draft: d.draft, gate: d.gate };
}

/* ---------- Document excerpts, made from the same records ---------- */

export type DocField = { key: string; label: string; value: string };
export type SourceDoc = { id: string; title: string; fields: DocField[] };

export function documents(state: CaseState): SourceDoc[] {
  return [
    {
      id: RATE.id,
      title: "Rate confirmation",
      fields: [
        { key: "shipment", label: "Shipment", value: `${RATE.shipment} · ${SHIPMENT.mode}` },
        { key: "baseFreight", label: "Base freight", value: usd2(RATE.baseFreight) },
        {
          key: "detentionRate",
          label: "Detention",
          value: `${hoursWord(RATE.freeMinutes)} free, then ${usd2(RATE.detentionPerHour)} per additional full hour.`,
        },
        ...(RATE.detentionNeedsGateRecord
          ? [{ key: "detentionEvidence", label: "Evidence", value: "Detention requires a signed gate record showing arrival and departure." }]
          : []),
      ],
    },
    {
      id: BOL.id,
      title: "Bill of lading",
      fields: [
        { key: "shipment", label: "Shipment", value: BOL.shipment },
        { key: "pallets", label: "Freight", value: plural(BOL.pallets, "pallet") },
      ],
    },
    {
      id: POD.id,
      title: POD.signed ? "Signed proof of delivery" : "Proof of delivery",
      fields: [
        { key: "shipment", label: "Shipment", value: POD.shipment },
        { key: "received", label: "Received", value: plural(POD.pallets, "pallet") },
        { key: "date", label: "Delivered", value: dayLabel(POD.date) },
        { key: "signature", label: "Receiver", value: POD.signed ? "Signed" : "Not signed" },
        { key: "arrival", label: "Arrival time", value: POD.arrival ?? "Not recorded" },
        { key: "departure", label: "Departure time", value: POD.departure ?? "Not recorded" },
      ],
    },
    ...state.received.map(({ record: r }) => ({
      id: r.id,
      title: r.signed ? "Signed gate record" : "Gate record",
      fields: [
        { key: "shipment", label: "Shipment", value: r.shipment },
        { key: "date", label: "Date", value: dayLabel(r.date) },
        { key: "gateIn", label: "Gate in", value: r.gateIn },
        { key: "gateOut", label: "Gate out", value: r.gateOut },
        { key: "signature", label: "Signature", value: r.signed ? "Signed" : "Not signed" },
      ],
    })),
  ];
}
