/*
 * The sample case behind the freight quotation walkthrough: one enquiry from a test mailbox, its
 * packing list, an internal rate sheet, the team's pricing rule, immutable quote versions, approval
 * events and a simulated Odoo sandbox. Deterministic and in memory: nothing reads a mailbox, calls a
 * model, sends email or writes to Odoo. Money is integer cents, margins are basis points, and the clock
 * is fixed to the sample date, so the story replays the same way every time.
 *
 * Fictional: every party, time, price and term is illustrative, not a market rate.
 * No imports, so plain Node can test it.
 */

export type Cents = number;
/** Basis points: 2000 is 20%. */
export type Bps = number;

/* ---------- The fixture ---------- */

export type PackingList = { reference: string; cargo: string; pallets: number; grossKg: number; equipment: string };
export type RateSheet = {
  reference: string;
  currency: string;
  lane: string;
  equipment: string;
  /** Last valid day, YYYY-MM-DD. */
  validThrough: string;
  oceanFreightCents: Cents;
  originHandlingCents: Cents;
  exclusions: string[];
};
export type RateRevision = { reference: string; oceanFreightCents: Cents; originHandlingCents: Cents };
export type Fixture = {
  enquiry: string;
  messageId: string;
  /** The preview clock's date, YYYY-MM-DD. */
  sampleReviewDate: string;
  mailboxLabel: string;
  subject: string;
  body: string;
  /** The email's one attachment. */
  packingList: PackingList;
  /** The company's internal pricing source; not part of the email. */
  rateSheet: RateSheet | null;
  teamRule: { targetGrossMarginBps: Bps };
  /** A later supplier update. */
  rateRevision: RateRevision;
};

export const FIXTURE: Fixture = {
  enquiry: "Q-2048",
  messageId: "TEST-804",
  sampleReviewDate: "2027-01-06",
  mailboxLabel: "Outlook test mailbox",
  subject: "Rate request | Shanghai to Jebel Ali | 1 x 40 HC",
  body: "Please quote port to port for one 40 ft high cube from Shanghai to Jebel Ali. Cargo is ready 12 January 2027. Packing list attached. Please show validity and exclusions.",
  packingList: { reference: "PL-2048", cargo: "Ceramic tableware", pallets: 16, grossKg: 8400, equipment: "1 x 40 HC" },
  rateSheet: {
    reference: "R-31",
    currency: "USD",
    lane: "Shanghai to Jebel Ali",
    equipment: "1 x 40 HC",
    validThrough: "2027-01-15",
    oceanFreightCents: 182000,
    originHandlingCents: 18000,
    exclusions: ["Destination charges", "Customs clearance", "Inland haulage"],
  },
  teamRule: { targetGrossMarginBps: 2000 },
  rateRevision: { reference: "R-31 revision 2", oceanFreightCents: 194000, originHandlingCents: 18000 },
};

/* ---------- Actors: every decision names one ---------- */

export type Role = "manager" | "analyst" | "agent" | "system";
export type Actor = Readonly<{ id: string; name: string; role: Role }>;

export const MANAGER: Actor = { id: "manager-1", name: "Sample manager", role: "manager" };
export const ANALYST: Actor = { id: "analyst-1", name: "Sample analyst", role: "analyst" };
export const AGENT: Actor = { id: "quote-agent", name: "Quote agent", role: "agent" };
const INTAKE: Actor = { id: "intake", name: "Intake worker", role: "system" };
const CARRIER: Actor = { id: "rate-feed", name: "Carrier rate update (sample event)", role: "system" };
const RULES: Actor = { id: "approval-rules", name: "Approval rules", role: "system" };
export const CONNECTOR: Actor = { id: "odoo-sandbox", name: "Odoo connector (simulated)", role: "system" };

/* ---------- Formatting ---------- */

/** "$1,820" or "$1,820.50". */
export const usd = (c: Cents) =>
  `$${(c / 100).toLocaleString("en-US", { minimumFractionDigits: c % 100 ? 2 : 0, maximumFractionDigits: 2 })}`;
/** "USD 2,650.00", as a document prints it. */
export const money = (c: Cents, currency: string) =>
  `${currency} ${(c / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
/** "$1,820.00". */
const usd2 = (c: Cents) => `$${(c / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
/** "20%" or "15.2%". */
export const pct = (b: Bps) => `${(b / 100).toLocaleString("en-US", { maximumFractionDigits: 2 })}%`;

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
/** "15 January 2027" from "2027-01-15". */
export const dateLabel = (iso: string) => `${Number(iso.slice(8, 10))} ${MONTHS[Number(iso.slice(5, 7)) - 1]} ${iso.slice(0, 4)}`;
/** "09:04" from an event time. */
export const timeLabel = (at: string) => at.slice(11, 16);

/** The preview clock: fixed to the sample date in Dubai, two minutes per recorded event from 09:00. */
export function clockAt(date: string, tick: number) {
  const m = 9 * 60 + tick * 2;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date}T${pad(Math.floor(m / 60))}:${pad(m % 60)}:00+04:00`;
}

/* ---------- Pricing rules ---------- */

/** Gross margin = (price − cost) / price, in basis points. The denominator is the price, not the cost. */
export const marginOf = (price: Cents, cost: Cents): Bps => Math.round(((price - cost) * 10_000) / price);

/** The price that reaches the target margin: cost / (1 − target), rounded up to the nearest cent. */
export function suggestedPrice(cost: Cents, target: Bps): Cents {
  const d = 10_000 - target;
  return Math.floor((cost * 10_000 + d - 1) / d);
}

/* ---------- Records ---------- */

export type DocId = "email" | "packing" | "rates" | "rule";
/** A place in a source document: a whole field, or the exact text inside one. */
export type Span = { doc: DocId; field: string; text?: string };

export type FieldId = "lane" | "service" | "equipment" | "cargo" | "ready" | "asks";
export type ExtractedField = Readonly<{ id: FieldId; label: string; value: string | null; spans: ReadonlyArray<Span> }>;
export type Check = Readonly<{ id: "equipment" | "rate" | "validity"; label: string; ok: boolean; detail: string; spans: ReadonlyArray<Span> }>;

export type Enquiry = Readonly<{
  ref: string;
  messageId: string;
  receivedAt: string;
  fields: ReadonlyArray<ExtractedField>;
  checks: ReadonlyArray<Check>;
}>;

export type ChargeId = "ocean" | "origin";
export type QuoteVersion = Readonly<{
  enquiry: string;
  version: number;
  /** The rate source it was priced from. */
  rateRef: string;
  currency: string;
  lines: ReadonlyArray<Readonly<{ id: ChargeId; label: string; costCents: Cents }>>;
  costCents: Cents;
  priceCents: Cents;
  profitCents: Cents;
  marginBps: Bps;
  validThrough: string;
  exclusions: ReadonlyArray<string>;
  createdAt: string;
  createdBy: Actor;
}>;

export type Approval = Readonly<{ id: string; enquiry: string; version: number; actor: Actor; at: string }>;
export type Cancellation = Readonly<{ approvalId: string; version: number; actor: Actor; at: string; reason: string }>;
export type Revision = Readonly<RateRevision & { at: string; actor: Actor }>;

/** A draft in the simulated Odoo sandbox. Never an invoice, never sent. */
export type Draft = Readonly<{ key: string; reference: string; version: number; currency: string; totalCents: Cents; createdAt: string }>;
export type ReadBack = Readonly<{ reference: string; version: number; currency: string; totalCents: Cents }>;
export type Handoff = Readonly<{
  key: string;
  at: string;
  actor: Actor;
  requestedBy: Actor;
  approvalId: string;
  readBack: ReadBack;
  verified: boolean;
  problems: ReadonlyArray<string>;
}>;

/** One line in the decision log: who, which version, when. */
export type Decision = Readonly<{ at: string; actor: Actor; version: number | null; text: string }>;

export type State = Readonly<{
  fixture: Fixture;
  /** Recorded events so far; the clock reads from it. */
  tick: number;
  messages: ReadonlyArray<string>;
  enquiries: ReadonlyArray<Enquiry>;
  revisions: ReadonlyArray<Revision>;
  versions: ReadonlyArray<QuoteVersion>;
  approvals: ReadonlyArray<Approval>;
  cancellations: ReadonlyArray<Cancellation>;
  /** The simulated Odoo sandbox, by idempotency key: one draft per enquiry and approved version. */
  sandbox: Readonly<Record<string, Draft>>;
  handoffs: ReadonlyArray<Handoff>;
  decisions: ReadonlyArray<Decision>;
}>;

export type Result = { state: State; outcome: "done" | "duplicate" | "rejected"; reason?: string };

function deepFreeze<T>(o: T): T {
  if (o && typeof o === "object" && !Object.isFrozen(o)) {
    Object.freeze(o);
    for (const v of Object.values(o as object)) deepFreeze(v);
  }
  return o;
}
const rejected = (state: State, reason: string): Result => ({ state, outcome: "rejected", reason });

/* ---------- Intake: the fields, read from the fixture's own text ---------- */

const WORD_NUMBERS: Record<string, number> = { one: 1, two: 2, three: 3, four: 4 };

/** "one 40 ft high cube" → "1 x 40 HC". */
function equipmentFromText(t: string) {
  const m = /\b(one|two|three|four|\d+) (20|40) ft (high cube|standard)\b/i.exec(t);
  if (!m) return null;
  const n = WORD_NUMBERS[m[1].toLowerCase()] ?? Number(m[1]);
  return { text: m[0], value: `${n} x ${m[2]} ${/high cube/i.test(m[3]) ? "HC" : "GP"}` };
}

function extract(f: Fixture): ExtractedField[] {
  const parts = f.subject.split(" | ");
  const lane = parts[1] ?? null;
  const subjEquipment = parts[2] ?? null;
  const bodyEquipment = equipmentFromText(f.body);
  const service = /port to port/i.exec(f.body);
  const ready = /Cargo is ready (\d{1,2} [A-Z][a-z]+ \d{4})/.exec(f.body);
  const asks = /Please show ([^.]+)\./.exec(f.body);
  const pl = f.packingList;
  const laneInBody = lane && f.body.includes(`from ${lane}`) ? `from ${lane}` : null;

  return [
    {
      id: "lane",
      label: "Lane",
      value: lane,
      spans: [
        ...(lane ? [{ doc: "email" as const, field: "subject", text: lane }] : []),
        ...(laneInBody ? [{ doc: "email" as const, field: "body", text: laneInBody }] : []),
        ...(f.rateSheet ? [{ doc: "rates" as const, field: "lane" }] : []),
      ],
    },
    { id: "service", label: "Service", value: service ? "Port to port" : null, spans: service ? [{ doc: "email", field: "body", text: service[0] }] : [] },
    {
      id: "equipment",
      label: "Equipment",
      value: subjEquipment ?? bodyEquipment?.value ?? null,
      spans: [
        ...(subjEquipment ? [{ doc: "email" as const, field: "subject", text: subjEquipment }] : []),
        ...(bodyEquipment ? [{ doc: "email" as const, field: "body", text: bodyEquipment.text }] : []),
        { doc: "packing", field: "equipment" },
        ...(f.rateSheet ? [{ doc: "rates" as const, field: "equipment" }] : []),
      ],
    },
    {
      id: "cargo",
      label: "Cargo",
      value: `${pl.cargo} · ${pl.pallets} pallets · ${pl.grossKg.toLocaleString("en-US")} kg`,
      spans: [
        { doc: "packing", field: "cargo" },
        { doc: "packing", field: "pallets" },
        { doc: "packing", field: "grossKg" },
      ],
    },
    { id: "ready", label: "Cargo ready", value: ready ? ready[1] : null, spans: ready ? [{ doc: "email", field: "body", text: ready[0] }] : [] },
    {
      id: "asks",
      label: "Customer asks for",
      value: asks ? asks[1][0].toUpperCase() + asks[1].slice(1) : null,
      spans: asks ? [{ doc: "email", field: "body", text: asks[0] }] : [],
    },
  ];
}

/** The fields checked against each other and against the rate sheet. Any failure blocks approval. */
function validate(f: Fixture, fields: ReadonlyArray<ExtractedField>): Check[] {
  const get = (id: FieldId) => fields.find((x) => x.id === id)?.value ?? null;
  const lane = get("lane");
  const eq = get("equipment");
  const pl = f.packingList;
  const r = f.rateSheet;
  const eqSpans: Span[] = [{ doc: "email", field: "subject", text: f.subject.split(" | ")[2] ?? "" }, { doc: "packing", field: "equipment" }];

  const eqOk = eq !== null && pl.equipment === eq && (!r || r.equipment === eq);
  const rateOk = !!r && r.lane === lane && r.equipment === eq;
  const validOk = !!r && r.validThrough >= f.sampleReviewDate;

  return [
    {
      id: "equipment",
      label: "Equipment",
      ok: eqOk,
      detail: eqOk
        ? `${eq} in the email, packing list${r ? " and rate sheet" : ""}`
        : pl.equipment !== eq
          ? `Packing list ${pl.reference} says ${pl.equipment}; the email asks for ${eq ?? "nothing readable"}.`
          : `Rate sheet ${r!.reference} is for ${r!.equipment}; the email asks for ${eq}.`,
      spans: r ? [...eqSpans, { doc: "rates", field: "equipment" }] : eqSpans,
    },
    {
      id: "rate",
      label: "Rate",
      ok: rateOk,
      detail: rateOk ? `${r!.reference} covers ${lane}, ${eq}` : `No rate on file for ${lane ?? "this lane"}, ${eq ?? "this equipment"}.`,
      spans: r ? [{ doc: "rates", field: "lane" }, { doc: "rates", field: "equipment" }] : [{ doc: "email", field: "subject", text: lane ?? "" }],
    },
    {
      id: "validity",
      label: "Validity",
      ok: validOk,
      detail: !r
        ? "No rate to check."
        : validOk
          ? `Valid through ${dateLabel(r.validThrough)}`
          : `Rate sheet ${r.reference} expired on ${dateLabel(r.validThrough)}, before the review on ${dateLabel(f.sampleReviewDate)}.`,
      spans: r ? [{ doc: "rates", field: "validThrough" }] : [],
    },
  ];
}

/* ---------- Versions ---------- */

function makeVersion(f: Fixture, n: number, costs: { ocean: Cents; origin: Cents }, rateRef: string, at: string): QuoteVersion {
  const r = f.rateSheet!;
  const cost = costs.ocean + costs.origin;
  const price = suggestedPrice(cost, f.teamRule.targetGrossMarginBps);
  return deepFreeze({
    enquiry: f.enquiry,
    version: n,
    rateRef,
    currency: r.currency,
    lines: [
      { id: "ocean" as const, label: "Ocean freight", costCents: costs.ocean },
      { id: "origin" as const, label: "Origin handling", costCents: costs.origin },
    ],
    costCents: cost,
    priceCents: price,
    profitCents: price - cost,
    marginBps: marginOf(price, cost),
    validThrough: r.validThrough,
    exclusions: [...r.exclusions],
    createdAt: at,
    createdBy: AGENT,
  });
}

export const current = (s: State): QuoteVersion | null => s.versions[s.versions.length - 1] ?? null;
const isCancelled = (s: State, approvalId: string) => s.cancellations.some((c) => c.approvalId === approvalId);
/** The approval that still stands for a version, if any. */
export const activeApproval = (s: State, version: number) =>
  s.approvals.find((a) => a.version === version && !isCancelled(s, a.id)) ?? null;
/** Why the current version can't be approved or handed off, if it can't. */
export function blockers(s: State): string[] {
  const e = s.enquiries[0];
  const failed = e ? e.checks.filter((c) => !c.ok).map((c) => c.detail) : ["No enquiry."];
  return current(s) ? failed : failed.length ? failed : ["There is no priced quote."];
}
export const draftKey = (enquiry: string, version: number) => `${enquiry}/v${version}`;

/* ---------- Events ---------- */

const EMPTY = (f: Fixture): State =>
  deepFreeze({ fixture: f, tick: 0, messages: [], enquiries: [], revisions: [], versions: [], approvals: [], cancellations: [], sandbox: {}, handoffs: [], decisions: [] });

/** An email arrives. The same message again changes nothing: one enquiry, one version. */
export function receive(state: State, messageId: string): Result {
  const f = state.fixture;
  if (state.messages.includes(messageId)) return { state, outcome: "duplicate", reason: "Already received. No second enquiry." };
  if (messageId !== f.messageId) return rejected(state, `${messageId} isn’t part of this sample.`);
  const at = clockAt(f.sampleReviewDate, state.tick);
  const fields = extract(f);
  const enquiry: Enquiry = deepFreeze({ ref: f.enquiry, messageId, receivedAt: at, fields, checks: validate(f, fields) });
  const decisions: Decision[] = [
    ...state.decisions,
    { at, actor: INTAKE, version: null, text: `Received ${messageId} in the ${f.mailboxLabel} and opened enquiry ${f.enquiry}` },
  ];
  let versions = state.versions;
  if (f.rateSheet) {
    const v = makeVersion(f, 1, { ocean: f.rateSheet.oceanFreightCents, origin: f.rateSheet.originHandlingCents }, f.rateSheet.reference, at);
    versions = [...versions, v];
    decisions.push({ at, actor: AGENT, version: 1, text: `Drafted version 1 at ${usd(v.priceCents)} from ${f.rateSheet.reference}` });
  }
  return {
    state: deepFreeze({ ...state, tick: state.tick + 1, messages: [...state.messages, messageId], enquiries: [...state.enquiries, enquiry], versions, decisions }),
    outcome: "done",
  };
}

/** A fresh case: the sample email already received, version 1 drafted. */
export const start = (f: Fixture = FIXTURE) => receive(EMPTY(f), f.messageId).state;

/** Commercial approval of one version. Only a manager can give it, and only for the current version. */
export function approve(state: State, actor: Actor, version: number): Result {
  if (actor.role !== "manager") return rejected(state, `Only a manager can approve a quote. ${actor.name} is ${actor.role === "agent" ? "an agent" : `an ${actor.role}`}.`);
  const cur = current(state);
  if (!cur) return rejected(state, blockers(state)[0]);
  if (version !== cur.version) return rejected(state, `Version ${version} is not the current version. Version ${cur.version} is.`);
  const blocked = blockers(state);
  if (blocked.length) return rejected(state, blocked[0]);
  if (activeApproval(state, version)) return { state, outcome: "duplicate", reason: `Version ${version} is already approved.` };
  const at = clockAt(state.fixture.sampleReviewDate, state.tick);
  const a: Approval = { id: `A-${state.approvals.length + 1}`, enquiry: cur.enquiry, version, actor, at };
  return {
    state: deepFreeze({
      ...state,
      tick: state.tick + 1,
      approvals: [...state.approvals, a],
      decisions: [...state.decisions, { at, actor, version, text: `Approved version ${version} at ${usd(cur.priceCents)} (${a.id})` }],
    }),
    outcome: "done",
  };
}

/**
 * A supplier rate update. It never edits a version: it adds the next one at the target margin, and
 * cancels any standing approval, because an approval covers only the version it was given for.
 */
export function applyRevision(state: State, rev: RateRevision = state.fixture.rateRevision): Result {
  if (state.revisions.some((r) => r.reference === rev.reference)) return { state, outcome: "duplicate", reason: `${rev.reference} is already applied.` };
  const cur = current(state);
  if (!cur) return rejected(state, "There is no priced quote to revise.");
  const f = state.fixture;
  const at = clockAt(f.sampleReviewDate, state.tick);
  const standing = state.approvals.filter((a) => !isCancelled(state, a.id));
  const cancellations: Cancellation[] = standing.map((a) => ({
    approvalId: a.id,
    version: a.version,
    actor: RULES,
    at,
    reason: `The carrier rate changed after approval. ${a.id} covered version ${a.version} only.`,
  }));
  const next = makeVersion(f, cur.version + 1, { ocean: rev.oceanFreightCents, origin: rev.originHandlingCents }, rev.reference, at);
  return {
    state: deepFreeze({
      ...state,
      tick: state.tick + 1,
      revisions: [...state.revisions, { ...rev, at, actor: CARRIER }],
      cancellations: [...state.cancellations, ...cancellations],
      versions: [...state.versions, next],
      decisions: [
        ...state.decisions,
        { at, actor: CARRIER, version: null, text: `${rev.reference}: ocean freight ${usd(rev.oceanFreightCents)}` },
        ...cancellations.map((c) => ({ at, actor: RULES, version: c.version, text: `Cancelled ${c.approvalId}: it covered version ${c.version} only` })),
        { at, actor: AGENT, version: next.version, text: `Proposed version ${next.version} at ${usd(next.priceCents)}, awaiting a manager` },
      ],
    }),
    outcome: "done",
  };
}

/** The simulated Odoo: what it hands back when the draft is read. Tests swap in a faulty one. */
export type SimulatedOdoo = { readBack: (d: Draft) => ReadBack };
export const EXACT_ODOO: SimulatedOdoo = {
  readBack: (d) => ({ reference: d.reference, version: d.version, currency: d.currency, totalCents: d.totalCents }),
};

export type HandoffRequest = { enquiry: string; version: number; approvalId: string | null; requestedBy: Actor };

/**
 * Write the approved version as a sandbox draft and read it back. The request must name the current
 * version and a standing manager approval of it. Keyed by enquiry and version, so a double click, a
 * replay or a delayed retry returns the draft that exists instead of writing another.
 */
export function handoff(state: State, req: HandoffRequest, odoo: SimulatedOdoo = EXACT_ODOO): Result & { draft?: Draft; record?: Handoff } {
  const cur = current(state);
  const none = "Nothing was written.";
  if (!cur || req.enquiry !== cur.enquiry) return rejected(state, `No quote for ${req.enquiry}. ${none}`);
  if (req.version !== cur.version) return rejected(state, `Version ${req.version} is no longer current; version ${cur.version} is. ${none}`);
  const a = state.approvals.find((x) => x.id === req.approvalId);
  if (!a || a.version !== req.version || a.actor.role !== "manager") return rejected(state, `Version ${req.version} has no manager approval. ${none}`);
  if (isCancelled(state, a.id)) return rejected(state, `${a.id} was cancelled when the rate changed. ${none}`);
  const blocked = blockers(state);
  if (blocked.length) return rejected(state, `${blocked[0]} ${none}`);

  const key = draftKey(cur.enquiry, cur.version);
  const existing = state.sandbox[key];
  if (existing) {
    return { state, outcome: "duplicate", reason: "Existing draft found. No duplicate created.", draft: existing, record: state.handoffs.find((h) => h.key === key) };
  }

  const at = clockAt(state.fixture.sampleReviewDate, state.tick);
  const draft: Draft = deepFreeze({ key, reference: cur.enquiry, version: cur.version, currency: cur.currency, totalCents: cur.priceCents, createdAt: at });
  const back = odoo.readBack(draft);
  const problems: string[] = [];
  if (back.reference !== cur.enquiry || back.version !== cur.version)
    problems.push(`Odoo returned ${back.reference} version ${back.version}; the approval is for ${cur.enquiry} version ${cur.version}.`);
  if (back.currency !== cur.currency) problems.push(`Odoo shows the currency as ${back.currency}; the approved quote is in ${cur.currency}.`);
  if (back.totalCents !== cur.priceCents)
    problems.push(`Odoo shows a total of ${money(back.totalCents, back.currency)}; version ${cur.version} was approved at ${money(cur.priceCents, cur.currency)}.`);
  const record: Handoff = deepFreeze({ key, at, actor: CONNECTOR, requestedBy: req.requestedBy, approvalId: a.id, readBack: back, verified: problems.length === 0, problems });

  return {
    state: deepFreeze({
      ...state,
      tick: state.tick + 1,
      sandbox: { ...state.sandbox, [key]: draft },
      handoffs: [...state.handoffs, record],
      decisions: [
        ...state.decisions,
        {
          at,
          actor: CONNECTOR,
          version: cur.version,
          text: record.verified ? `Wrote sandbox draft ${key} and read back ${money(back.totalCents, back.currency)}` : `Wrote sandbox draft ${key}; the read-back didn’t match`,
        },
      ],
    }),
    outcome: "done",
    draft,
    record,
  };
}

/* ---------- What the page shows ---------- */

export type Tone = "support" | "gap" | "old" | "new";
export type Mark = Span & { tone: Tone };
export type ItemId = `field:${FieldId}` | `charge:${ChargeId}` | "price" | "copy";
export type Phase = "intake" | "blocked" | "draft" | "approved" | "revised" | "handed";
export type Next = "review" | "approve" | "revise" | "handoff" | null;

export type CustomerCopy = { title: string; rows: Array<[string, string]>; exclusions: string[]; note: string };
export type VersionRow = { version: number; priceCents: Cents; marginBps: Bps; rateRef: string; state: string };
export type ComparisonRow = { label: string; cells: [string, string, string] };

export type View = {
  phase: Phase;
  status: string;
  statusTone: "hold" | "clear" | "info";
  next: Next;
  enquiry: Enquiry | null;
  fields: Array<ExtractedField & { ok: boolean; marks: Mark[] }>;
  checks: Array<Check & { marks: Mark[] }>;
  blockers: string[];
  current: QuoteVersion | null;
  charges: Array<{ id: ItemId; label: string; costCents: Cents; marks: Mark[] }>;
  priceMarks: Mark[];
  approval: Approval | null;
  cancelled: Cancellation[];
  /** "Carrier cost increased by $120. …", once a revision has changed the cost. */
  impact: string | null;
  comparison: { head: [string, string, string, string]; rows: ComparisonRow[] } | null;
  versions: VersionRow[];
  handoff: Handoff | null;
  draft: Draft | null;
  customerCopy: CustomerCopy | null;
  decisions: ReadonlyArray<Decision>;
};

export function customerCopy(s: State, v: QuoteVersion): CustomerCopy {
  const e = s.enquiries[0];
  const get = (id: FieldId) => e?.fields.find((x) => x.id === id)?.value ?? "";
  return {
    title: `Quotation ${v.enquiry} · version ${v.version}`,
    rows: [
      ["Route", `${get("lane")}, ${get("service").toLowerCase()}`],
      ["Equipment", get("equipment")],
      ["Price", (v.priceCents / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })],
      ["Currency", v.currency],
      ["Valid until", dateLabel(v.validThrough)],
    ],
    exclusions: [...v.exclusions],
    note: "Preview only. Not sent.",
  };
}

export function view(s: State, opts: { reviewed: boolean }): View {
  const e = s.enquiries[0] ?? null;
  const cur = current(s);
  const prev = s.versions.length > 1 ? s.versions[s.versions.length - 2] : null;
  const blocked = blockers(s);
  const approval = cur ? activeApproval(s, cur.version) : null;
  const handoffRec = cur ? (s.handoffs.find((h) => h.key === draftKey(cur.enquiry, cur.version)) ?? null) : null;
  const revised = s.revisions.length > 0;

  const failed = new Set((e?.checks ?? []).filter((c) => !c.ok).map((c) => c.id));
  const fields = (e?.fields ?? []).map((x) => {
    const ok = x.value !== null && !(x.id === "equipment" && failed.has("equipment"));
    const marks = x.spans.map((sp): Mark => ({
      ...sp,
      tone: x.id === "equipment" && failed.has("equipment") && sp.doc === "packing" ? "gap" : x.value === null ? "gap" : "support",
    }));
    return { ...x, ok, marks };
  });
  const checks = (e?.checks ?? []).map((c) => ({ ...c, marks: c.spans.map((sp): Mark => ({ ...sp, tone: c.ok ? "support" : "gap" })) }));

  const charges = (cur?.lines ?? []).map((l) => {
    const field = l.id === "ocean" ? "ocean" : "origin";
    const changed = revised && prev && prev.lines.find((p) => p.id === l.id)!.costCents !== l.costCents;
    const marks: Mark[] = !revised
      ? [{ doc: "rates", field, tone: "support" }]
      : [
          { doc: "rates", field, tone: changed ? "old" : "support" },
          { doc: "rates", field: `rev.${field}`, tone: changed ? "new" : "support" },
        ];
    return { id: `charge:${l.id}` as ItemId, label: l.label, costCents: l.costCents, marks };
  });
  const priceMarks: Mark[] = [
    { doc: "rule", field: "target", tone: "support" },
    { doc: "rule", field: "formula", tone: "support" },
  ];

  let impact: string | null = null;
  let comparison: View["comparison"] = null;
  if (cur && prev) {
    const oldPriceMargin = marginOf(prev.priceCents, cur.costCents);
    const delta = cur.costCents - prev.costCents;
    impact = `Carrier cost ${delta >= 0 ? "increased" : "decreased"} by ${usd(Math.abs(delta))}. At the old price, margin ${oldPriceMargin <= prev.marginBps ? "falls" : "rises"} from ${pct(prev.marginBps)} to ${pct(oldPriceMargin)}.`;
    const line = (v: QuoteVersion, id: ChargeId) => v.lines.find((l) => l.id === id)!.costCents;
    comparison = {
      head: ["Check", `Version ${prev.version}`, "Revised cost with old price", `Version ${cur.version}`],
      rows: [
        { label: "Ocean freight", cells: [usd(line(prev, "ocean")), usd(line(cur, "ocean")), usd(line(cur, "ocean"))] },
        { label: "Origin handling", cells: [usd(line(prev, "origin")), usd(line(cur, "origin")), usd(line(cur, "origin"))] },
        { label: "Total cost", cells: [usd(prev.costCents), usd(cur.costCents), usd(cur.costCents)] },
        { label: "Selling price", cells: [usd(prev.priceCents), usd(prev.priceCents), usd(cur.priceCents)] },
        { label: "Gross profit", cells: [usd(prev.profitCents), usd(prev.priceCents - cur.costCents), usd(cur.profitCents)] },
        { label: "Gross margin", cells: [pct(prev.marginBps), pct(oldPriceMargin), pct(cur.marginBps)] },
      ],
    };
  }

  const versions: VersionRow[] = s.versions.map((v) => {
    const a = s.approvals.filter((x) => x.version === v.version);
    const c = a.find((x) => isCancelled(s, x.id));
    const standing = a.find((x) => !isCancelled(s, x.id));
    const state = standing
      ? `Approved ${timeLabel(standing.at)} by ${standing.actor.name}`
      : c
        ? `Approved ${timeLabel(c.at)}, approval cancelled ${timeLabel(s.cancellations.find((x) => x.approvalId === c.id)!.at)}`
        : v === cur
          ? "Awaiting manager approval"
          : "Superseded";
    return { version: v.version, priceCents: v.priceCents, marginBps: v.marginBps, rateRef: v.rateRef, state };
  });

  let phase: Phase;
  if (!cur || blocked.length) phase = "blocked";
  else if (!opts.reviewed) phase = "intake";
  else if (handoffRec) phase = "handed";
  else if (approval) phase = "approved";
  else if (revised) phase = "revised";
  else phase = "draft";

  const status =
    phase === "blocked"
      ? `Approval blocked · ${blocked[0]}`
      : phase === "intake"
        ? "Enquiry received · Draft quote ready for review"
        : phase === "draft"
          ? `Version ${cur!.version} · Awaiting manager approval`
          : phase === "approved"
            ? revised
              ? `Version ${cur!.version} approved · Ready for sandbox handoff`
              : `Version ${cur!.version} approved · Odoo handoff pending`
            : phase === "revised"
              ? `Handoff blocked · Version ${cur!.version} needs manager approval`
              : handoffRec!.verified
                ? "Draft verified · No customer email sent."
                : "Draft check failed · Not verified · No customer email sent.";
  const statusTone = phase === "blocked" || phase === "revised" || (phase === "handed" && !handoffRec!.verified) ? "hold" : phase === "handed" ? "clear" : "info";

  const next: Next =
    phase === "intake" ? "review" : phase === "draft" || phase === "revised" ? "approve" : phase === "approved" ? (revised ? "handoff" : "revise") : null;

  return {
    phase,
    status,
    statusTone,
    next,
    enquiry: e,
    fields,
    checks,
    blockers: blocked,
    current: cur,
    charges,
    priceMarks,
    approval,
    cancelled: [...s.cancellations],
    impact,
    comparison,
    versions,
    handoff: handoffRec,
    draft: handoffRec ? s.sandbox[handoffRec.key] : null,
    customerCopy: cur ? customerCopy(s, cur) : null,
    decisions: s.decisions,
  };
}

/* ---------- Source documents, made from the same fixture ---------- */

export type DocField = { key: string; label: string; value: string; long?: boolean };
export type SourceDoc = { id: DocId; tab: string; ref: string; title: string; fields: DocField[] };

export function documents(s: State): SourceDoc[] {
  const f = s.fixture;
  const e = s.enquiries[0];
  const pl = f.packingList;
  const r = f.rateSheet;
  const t = f.teamRule.targetGrossMarginBps;
  const docs: SourceDoc[] = [
    {
      id: "email",
      tab: "Email",
      ref: f.messageId,
      title: f.mailboxLabel,
      fields: [
        { key: "message", label: "Message", value: f.messageId },
        { key: "received", label: "Received", value: e ? `${dateLabel(f.sampleReviewDate)}, ${timeLabel(e.receivedAt)}` : "" },
        { key: "subject", label: "Subject", value: f.subject },
        { key: "attachment", label: "Attachment", value: `${pl.reference} · Packing list` },
        { key: "body", label: "Message text", value: f.body, long: true },
      ],
    },
    {
      id: "packing",
      tab: "Packing list",
      ref: pl.reference,
      title: `Packing list · attached to ${f.messageId}`,
      fields: [
        { key: "cargo", label: "Cargo", value: pl.cargo },
        { key: "pallets", label: "Pallets", value: String(pl.pallets) },
        { key: "grossKg", label: "Gross weight", value: `${pl.grossKg.toLocaleString("en-US")} kg` },
        { key: "equipment", label: "Equipment", value: pl.equipment },
      ],
    },
  ];
  if (r) {
    docs.push({
      id: "rates",
      tab: "Rate sheet",
      ref: r.reference,
      title: "Internal rate sheet · company pricing source",
      fields: [
        { key: "lane", label: "Lane", value: r.lane },
        { key: "equipment", label: "Equipment", value: r.equipment },
        { key: "currency", label: "Currency", value: r.currency },
        { key: "validThrough", label: "Valid through", value: dateLabel(r.validThrough) },
        { key: "ocean", label: "Ocean freight", value: usd2(r.oceanFreightCents) },
        { key: "origin", label: "Origin handling", value: usd2(r.originHandlingCents) },
        { key: "exclusions", label: "Excludes", value: r.exclusions.join(" · ") },
        ...s.revisions.flatMap((v) => [
          { key: "rev.reference", label: "Supplier update", value: `${v.reference} · received ${timeLabel(v.at)}` },
          { key: "rev.ocean", label: "Ocean freight", value: usd2(v.oceanFreightCents) },
          { key: "rev.origin", label: "Origin handling", value: usd2(v.originHandlingCents) },
        ]),
      ],
    });
  }
  docs.push({
    id: "rule",
    tab: "Pricing rule",
    ref: "Team rule",
    title: "Team pricing rule",
    fields: [
      { key: "target", label: "Target", value: `Gross margin of ${pct(t)} of the selling price` },
      { key: "formula", label: "Price", value: `Total cost ÷ (1 − ${pct(t)}), rounded up to the cent` },
      { key: "approval", label: "Approval", value: "A manager approves each quote version. An approval covers that version only." },
    ],
  });
  return docs;
}
