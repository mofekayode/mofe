"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { CountingNumber } from "@/components/motion/CountingNumber";
import { cx } from "@/lib/cx";
import { CheckIcon, ChevronIcon, MailIcon, PauseIcon, PlayIcon, ReplayIcon } from "@/components/site/Icons";

/*
 * The quote desk's workflow, run in the browser on a synthetic catalog. Two agents with one
 * resource each, plain code for units and prices, and two places where a person decides.
 */

type Unit = "roll" | "case";
type Product = { sku: string; name: string; pack: number; price: number };
type Row = { row: number; sku: string; item: string; qty: number; unit: "CS" | "RL" };
type Parsed = { qty?: number; unit?: Unit; sku?: string; phrase?: string };
type Reading = { cases: number; rolls: number; label: string; reply: string; by: Unit };

const CATALOG: Record<string, Product> = {
  "LS-42": { sku: "LS-42", name: "Label stock", pack: 4, price: 48 },
  "RB-7": { sku: "RB-7", name: "Thermal ribbon", pack: 6, price: 36 },
  "PT-5": { sku: "PT-5", name: "Packing tape", pack: 12, price: 30 },
};
const NAMES: Array<[RegExp, string]> = [
  [/label stock|labels?/, "LS-42"],
  [/ribbons?/, "RB-7"],
  [/packing tape|tape/, "PT-5"],
];
const WORDS: Record<string, number> = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, fifteen: 15, twenty: 20, dozen: 12, "a dozen": 12,
};

const SAMPLES: Array<{ k: string; label: string; email: string; sheet?: Row }> = [
  {
    k: "conflict",
    label: "Email says rolls, sheet says cases",
    email: "Please quote twelve rolls of LS-42 label stock for our West site.",
    sheet: { row: 7, sku: "LS-42", item: "Label stock", qty: 12, unit: "CS" },
  },
  { k: "clean", label: "A clean order", email: "Please quote 8 cases of LS-42 label stock for our West site." },
  { k: "partial", label: "Not a whole case", email: "Could we get 10 rolls of LS-42 for the West site?" },
  { k: "unknown", label: "A product we don’t sell", email: "Need a quote for 5 cases of TR-9 thermal film, please." },
];

function parse(text: string): Parsed {
  // Blank out product codes first so the 42 in LS-42 is never read as a quantity.
  const t = text.toLowerCase().replace(/\b[a-z]{2}-\d{1,3}\b/g, (m) => " ".repeat(m.length));
  const num = "(\\d+|a dozen|dozen|" + Object.keys(WORDS).filter((w) => !w.includes(" ")).join("|") + ")";
  const m = t.match(new RegExp(`\\b${num}\\s+(rolls?|cases?|cs|boxes|box)\\b`));
  const toN = (s: string) => (/^\d+$/.test(s) ? parseInt(s, 10) : WORDS[s]);
  let qty: number | undefined;
  let unit: Unit | undefined;
  let phrase: string | undefined;
  if (m) {
    qty = toN(m[1]);
    unit = /^roll/.test(m[2]) ? "roll" : "case";
    phrase = text.slice(m.index!, m.index! + m[0].length);
  } else {
    const n = t.match(new RegExp(`\\b${num}\\b`));
    if (n) {
      qty = toN(n[1]);
      phrase = text.slice(n.index!, n.index! + n[0].length);
    }
  }
  const code = text.match(/\b([A-Za-z]{2}-\d{1,3})\b/);
  let sku = code?.[1].toUpperCase();
  if (!sku) sku = NAMES.find(([re]) => re.test(text.toLowerCase()))?.[1];
  return { qty, unit, sku, phrase };
}

const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? "" : "s"}`;
const money = (n: number) => `$${n.toFixed(2)}`;

function reading(p: Product, qty: number, by: Unit): Reading {
  const cases = by === "roll" ? qty / p.pack : qty;
  const rolls = by === "roll" ? qty : qty * p.pack;
  return by === "roll"
    ? { cases, rolls, by, label: `${plural(rolls, "roll")} (${plural(cases, "case")})`, reply: `${plural(rolls, "roll")}, please.` }
    : { cases, rolls, by, label: `${plural(cases, "case")} (${plural(rolls, "roll")})`, reply: `${plural(cases, "case")}, please.` };
}

type Plan = {
  email: string;
  sheet?: Row;
  parsed: Parsed;
  product?: Product;
  readings: Reading[];
  why: "conflict" | "partial" | "nounit" | "clear";
  route?: string;
  question?: string;
};

function plan(email: string, sheet?: Row): Plan {
  const parsed = parse(email);
  const base = { email, sheet, parsed, readings: [] as Reading[], why: "clear" as const };
  if (!parsed.sku) return { ...base, route: "No product could be identified in the email." };
  const product = CATALOG[parsed.sku];
  if (!product) return { ...base, route: `No catalog match for ${parsed.sku}.` };
  if (!parsed.qty) return { ...base, product, route: "No quantity was found in the email." };
  const { qty, unit } = parsed;
  let readings: Reading[];
  let why: Plan["why"] = "clear";
  if (unit === "roll" && qty % product.pack !== 0) {
    const lo = Math.floor(qty / product.pack) * product.pack;
    const hi = lo + product.pack;
    readings = [...(lo > 0 ? [reading(product, lo, "roll")] : []), reading(product, hi, "roll")];
    why = readings.length > 1 ? "partial" : "clear";
  } else if (!unit) {
    readings = [...(qty % product.pack === 0 ? [reading(product, qty, "roll")] : []), reading(product, qty, "case")];
    why = readings.length > 1 ? "nounit" : "clear";
  } else {
    readings = [reading(product, qty, unit)];
  }
  if (sheet && sheet.sku === product.sku && readings.length === 1) {
    const s = reading(product, sheet.qty, sheet.unit === "CS" ? "case" : "roll");
    if (s.cases !== readings[0].cases) {
      readings = [readings[0], s];
      why = "conflict";
    }
  }
  const question =
    readings.length > 1
      ? why === "partial"
        ? `Quick check on ${product.sku}: it ships ${product.pack} rolls to a case. Do you need ${readings.map((r) => r.label).join(" or ")}?`
        : `Quick check on ${product.sku}: do you need ${readings.map((r) => r.label).join(" or ")}?`
      : undefined;
  return { ...base, product, readings, why, question };
}

type StepId = "intake" | "req" | "cat" | "units" | "gateA" | "reply" | "price" | "gateB" | "send" | "route";
type Who = "System" | "Agent" | "Code" | "Rep" | "Customer" | "Worker";
const STEP: Record<StepId, { t: string; who: Who; d: string }> = {
  intake: { t: "Email arrives", who: "System", d: "The email and any attachment are saved together before an agent reads them, so every later step can point back to the original." },
  req: { t: "Requirements agent", who: "Agent", d: "Reads only the email and attachment. Writes down what was asked for and where it was said, without guessing past it." },
  cat: { t: "Catalog agent", who: "Agent", d: "Reads only the catalog. Finds the product and how it’s sold." },
  units: { t: "Unit check", who: "Code", d: "Plain code, not a model: turns every reading into cases and flags when they don’t agree." },
  gateA: { t: "Rep approves the question", who: "Rep", d: "The workflow pauses. Nothing reaches the customer until a rep approves the exact wording." },
  reply: { t: "Customer replies", who: "Customer", d: "The reply must come from the same thread and a known sender before it can change the order." },
  price: { t: "Price from the ERP", who: "Code", d: "Code asks the ERP for this account’s price. A model never writes a number." },
  gateB: { t: "Rep approves the quote", who: "Rep", d: "Approval covers this exact revision. Any edit needs a new approval." },
  send: { t: "Send once", who: "Worker", d: "A send record is written before the email goes out, so a crash or retry can’t send it twice." },
  route: { t: "Hand to a rep", who: "Rep", d: "When the agents can’t ground the request, the workflow stops and hands over what it found. Nothing is quoted." },
};
const PACE = 4600;
const ease = [0.22, 1, 0.36, 1] as const;

const In = ({ children, d = 0, className }: { children: ReactNode; d?: number; className?: string }) => (
  <motion.div className={className} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: d, ease }}>
    {children}
  </motion.div>
);

function Actor({ who, name, can }: { who: Who; name: string; can?: string }) {
  return (
    <div className="al-actor">
      <span className={`al-av al-av--${who.toLowerCase()}`}>{who === "Code" ? "{ }" : name[0]}</span>
      <div>
        <b>{name}</b>
        <small>{who === "Agent" ? "AI agent" : who === "Code" ? "Deterministic code" : who === "Rep" ? "The person who decides" : who}</small>
      </div>
      {can && (
        <span className="al-can">
          Can read: <b>{can}</b>
        </span>
      )}
    </div>
  );
}

function Call({ fn, out, d, bad }: { fn: string; out: ReactNode; d: number; bad?: boolean }) {
  return (
    <In d={d} className="al-call">
      <code>{fn}</code>
      <motion.span className={cx("al-out", bad && "is-bad")} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: d + 0.55 }}>
        {out}
      </motion.span>
    </In>
  );
}

function Email({ p }: { p: Plan }) {
  const { email, parsed } = p;
  const i = parsed.phrase ? email.indexOf(parsed.phrase) : -1;
  return (
    <div className="al-mail">
      <div className="al-mail-h">
        <span className="al-mail-ico">
          <MailIcon />
        </span>
        <div>
          <b>Purchasing · West site</b>
          <small>Quote request{p.sheet ? " · 1 attachment" : ""}</small>
        </div>
      </div>
      <p>
        “{i >= 0 ? (
          <>
            {email.slice(0, i)}
            <mark>{parsed.phrase}</mark>
            {email.slice(i + parsed.phrase!.length)}
          </>
        ) : (
          email
        )}”
      </p>
      {p.sheet && (
        <div className="al-sheet">
          <small>request.xlsx · Sheet 2</small>
          <div className="al-sheet-r is-h">
            <span />
            <span>SKU</span>
            <span>Item</span>
            <span>Qty</span>
            <span>Unit</span>
          </div>
          <div className="al-sheet-r">
            <span>{p.sheet.row}</span>
            <span>{p.sheet.sku}</span>
            <span>{p.sheet.item}</span>
            <span>{p.sheet.qty}</span>
            <span className={cx(p.why === "conflict" && "is-flag")}>{p.sheet.unit}</span>
          </div>
        </div>
      )}
    </div>
  );
}

type Ctx = {
  p: Plan;
  approvedA: boolean;
  approveA: () => void;
  choice: number | null;
  choose: (i: number) => void;
  approvedB: boolean;
  approveB: () => void;
};

function chosen(c: Ctx) {
  return c.p.readings.length > 1 ? (c.choice === null ? null : c.p.readings[c.choice]) : c.p.readings[0];
}

function View({ id, c }: { id: StepId; c: Ctx }) {
  const { p } = c;
  const prod = p.product;

  if (id === "intake")
    return (
      <>
        <In>
          <Email p={p} />
        </In>
        <In d={0.5} className="al-note">
          Saved as message bundle <code>mb-demo-3</code>
          {p.sheet ? " with its spreadsheet" : ""}. Agents read from this copy, never from the live inbox.
        </In>
      </>
    );

  if (id === "req") {
    const { parsed } = p;
    const rows: Array<[string, string, string, string]> = [];
    if (parsed.sku || parsed.qty)
      rows.push(["Email", parsed.sku ?? "not found", parsed.qty ? String(parsed.qty) : "not found", parsed.unit ? `${parsed.unit}s` : "not said"]);
    if (p.sheet) rows.push([`Sheet, row ${p.sheet.row}`, p.sheet.sku, String(p.sheet.qty), p.sheet.unit === "CS" ? "cases" : "rolls"]);
    const verdict =
      p.why === "conflict"
        ? { t: "The email and the sheet disagree on the unit", tone: "warn" }
        : !parsed.sku
          ? { t: "No product named", tone: "bad" }
          : !parsed.qty
            ? { t: "No quantity given", tone: "bad" }
            : !parsed.unit
              ? { t: "Quantity has no unit", tone: "warn" }
              : { t: "One clear request", tone: "ok" };
    return (
      <>
        <Actor who="Agent" name="Requirements agent" can="email + attachment" />
        <div className="al-calls">
          <Call fn="read_email(mb-demo-3)" out={parsed.phrase ? `“${parsed.phrase}${parsed.sku && !parsed.phrase.includes(parsed.sku) ? ` … ${parsed.sku}` : ""}”` : "no quantity found"} d={0.2} />
          {p.sheet && <Call fn={`read_attachment(row ${p.sheet.row})`} out={`${p.sheet.sku} · ${p.sheet.qty} · ${p.sheet.unit}`} d={0.9} />}
        </div>
        <In d={p.sheet ? 1.8 : 1.2} className="al-table">
          <div className="al-tr is-h">
            <span>Said in</span>
            <span>Product</span>
            <span>Qty</span>
            <span>Unit</span>
          </div>
          {rows.map((r) => (
            <div className="al-tr" key={r[0]}>
              {r.map((x, j) => (
                <span key={j} className={cx(p.why === "conflict" && j === 3 && "is-flag", x.startsWith("not") && "is-miss")}>
                  {x}
                </span>
              ))}
            </div>
          ))}
        </In>
        <In d={p.sheet ? 2.4 : 1.8}>
          <span className={`al-verdict is-${verdict.tone}`}>{verdict.t}</span>
        </In>
      </>
    );
  }

  if (id === "cat")
    return (
      <>
        <Actor who="Agent" name="Catalog agent" can="product catalog" />
        <div className="al-calls">
          <Call fn={`search_catalog("${p.parsed.sku ?? p.email.slice(0, 24)}")`} out={prod ? `${prod.sku} · ${prod.name}` : "no match"} bad={!prod} d={0.2} />
        </div>
        {prod ? (
          <In d={1.1} className="al-product">
            <b>
              {prod.sku} · {prod.name}
            </b>
            <span>Sold by the case</span>
            <span>{prod.pack} rolls per case</span>
          </In>
        ) : (
          <In d={1.1}>
            <span className="al-verdict is-bad">Nothing in the catalog matches, so nothing can be priced</span>
          </In>
        )}
      </>
    );

  if (id === "units" && prod) {
    const lines = p.readings.map((r) =>
      r.by === "roll" ? `${plural(r.rolls, "roll")} ÷ ${prod.pack} per case = ${plural(r.cases, "case")}` : `${plural(r.cases, "case")} × ${prod.pack} = ${plural(r.rolls, "roll")}`,
    );
    const ask = p.readings.length > 1;
    const [a, b] = p.readings.map((r) => r.cases);
    const ratio = ask && b && a ? Math.max(a, b) / Math.min(a, b) : 0;
    return (
      <>
        <Actor who="Code" name="Unit check" />
        <div className="al-math">
          {p.why === "partial" && (
            <In d={0.2} className="al-math-l is-muted">
              {plural(p.parsed.qty!, "roll")} ÷ {prod.pack} per case = {(p.parsed.qty! / prod.pack).toFixed(1)} cases, not a whole case
            </In>
          )}
          {lines.map((l, i) => (
            <In key={l} d={0.35 + i * 0.45} className="al-math-l">
              <span>{l}</span>
            </In>
          ))}
        </div>
        <In d={1.4}>
          <span className={cx("al-verdict", ask ? "is-warn" : "is-ok")}>
            {ask
              ? `Two different orders${Number.isInteger(ratio) && ratio > 1 ? `, one ${ratio}× the other` : ""}. Ask the customer before pricing.`
              : `One reading: ${p.readings[0].label}. No question needed.`}
          </span>
        </In>
      </>
    );
  }

  if (id === "gateA")
    return (
      <>
        <Actor who="Rep" name="Sales rep" />
        <In d={0.2} className="al-bubble al-bubble--out">
          <small>Draft to Purchasing · West site</small>
          {p.question}
        </In>
        <In d={0.6}>
          {c.approvedA ? (
            <span className="al-verdict is-ok">
              <CheckIcon /> Approved by the rep and sent
            </span>
          ) : (
            <button type="button" className="al-cta" onClick={c.approveA}>
              <CheckIcon />
              Approve and send this question
            </button>
          )}
        </In>
        {!c.approvedA && <p className="al-hint">You’re the rep. The workflow waits here until you approve.</p>}
      </>
    );

  if (id === "reply")
    return (
      <>
        <Actor who="Customer" name="Purchasing · West site" />
        {c.choice === null ? (
          <>
            <p className="al-hint al-hint--top">You’re the customer now. Pick a reply:</p>
            <div className="al-replies">
              {p.readings.map((r, i) => (
                <motion.button key={r.label} type="button" className="al-reply" onClick={() => c.choose(i)} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + i * 0.12 }}>
                  “{r.reply}”
                </motion.button>
              ))}
            </div>
          </>
        ) : (
          <>
            <In className="al-bubble al-bubble--in">“{p.readings[c.choice].reply}”</In>
            <div className="al-checks">
              {["Same thread", "Known sender", `Order set to ${plural(p.readings[c.choice].cases, "case")}`].map((k, i) => (
                <motion.span key={k} initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.4 + i * 0.15, type: "spring", stiffness: 420, damping: 24 }}>
                  <CheckIcon />
                  {k}
                </motion.span>
              ))}
            </div>
          </>
        )}
      </>
    );

  const r = chosen(c);
  if (id === "price" && prod && r)
    return (
      <>
        <Actor who="Code" name="Pricing" can="ERP prices" />
        <div className="al-calls">
          <Call fn={`erp.price("${prod.sku}", account)`} out={`${money(prod.price)} per case`} d={0.2} />
        </div>
        <In d={1.1} className="al-quote">
          <div className="al-ql">
            <span>
              {prod.sku} {prod.name}
              <small>{prod.pack} rolls per case · ship to West site</small>
            </span>
            <span className="num">
              {plural(r.cases, "case")} × {money(prod.price)}
            </span>
          </div>
          <div className="al-ql is-total">
            <span>Subtotal</span>
            <CountingNumber value={r.cases * prod.price} decimals={2} prefix="$" />
          </div>
          <div className="al-ql is-muted">
            <span>Tax and freight</span>
            <span>Not confirmed · stays labeled</span>
          </div>
        </In>
      </>
    );

  if (id === "gateB" && prod && r) {
    const rev = p.readings.length > 1 ? 2 : 1;
    return (
      <>
        <Actor who="Rep" name="Sales rep" />
        <In d={0.2} className="al-bubble al-bubble--out">
          <small>Revision {rev} · ready for approval</small>
          Quote for {plural(r.cases, "case")} ({plural(r.rolls, "roll")}) of {prod.sku} {prod.name.toLowerCase()}: {money(r.cases * prod.price)} before tax and freight.
        </In>
        <In d={0.6}>
          {c.approvedB ? (
            <span className="al-verdict is-ok">
              <CheckIcon /> Revision {rev} approved
            </span>
          ) : (
            <button type="button" className="al-cta" onClick={c.approveB}>
              <CheckIcon />
              Approve revision {rev}
            </button>
          )}
        </In>
        {!c.approvedB && <p className="al-hint">The approval is stored with a fingerprint of this exact text. Change a word and it needs approving again.</p>}
      </>
    );
  }

  if (id === "send")
    return (
      <>
        <Actor who="Worker" name="Delivery worker" can="send credential" />
        <ol className="al-ledger">
          {[
            ["Send record written", "intent-demo-2"],
            ["Mail provider accepted", "202 Accepted"],
            ["Receipt stored", "receipt-demo-8"],
          ].map(([k, v], i) => (
            <motion.li key={k} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 + i * 0.6, ease }}>
              <span className="al-tick">
                <CheckIcon />
              </span>
              <b>{k}</b>
              <code>{v}</code>
            </motion.li>
          ))}
        </ol>
        <In d={2.2} className="al-note">
          If the worker restarts here, it finds the send record first and doesn’t send again. The customer gets one email.
        </In>
      </>
    );

  if (id === "route")
    return (
      <>
        <Actor who="Rep" name="Sales rep" />
        <In d={0.2} className="al-handoff">
          <b>Handed to a rep</b>
          <p>{p.route}</p>
          <ul>
            <li>The original email</li>
            <li>What the requirements agent extracted</li>
            <li>The catalog searches it tried</li>
          </ul>
        </In>
        <In d={0.8}>
          <span className="al-verdict is-warn">Nothing was priced or sent</span>
        </In>
      </>
    );

  return null;
}

export function AgentLab() {
  const [text, setText] = useState(SAMPLES[0].email);
  const [input, setInput] = useState({ email: SAMPLES[0].email, sheet: SAMPLES[0].sheet as Row | undefined });
  const [run, setRun] = useState(0);
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [finished, setFinished] = useState(false);
  const [approvedA, setApprovedA] = useState(false);
  const [choice, setChoice] = useState<number | null>(null);
  const [approvedB, setApprovedB] = useState(false);
  const [quick, setQuick] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLOListElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.25 });
  const visible = useInView(ref, { amount: 0.15 });
  const reduce = useReducedMotion();

  const p = useMemo(() => plan(input.email, input.sheet), [input]);
  const steps: StepId[] = useMemo(
    () => (p.route ? ["intake", "req", "cat", "route"] : ["intake", "req", "cat", "units", ...(p.question ? (["gateA", "reply"] as StepId[]) : []), "price", "gateB", "send"]),
    [p],
  );
  const last = steps.length - 1;
  const blocked = (id: StepId) => (id === "gateA" && !approvedA) || (id === "reply" && choice === null) || (id === "gateB" && !approvedB);
  const wall = steps.findIndex(blocked);
  const reach = wall === -1 ? last : wall;
  const id = steps[Math.min(at, last)];

  useEffect(() => {
    setAt(0);
    setFinished(false);
    setPlaying(true);
    setApprovedA(false);
    setChoice(null);
    setApprovedB(false);
  }, [p, run]);

  const live = seen && visible && playing && !blocked(id);
  useEffect(() => {
    if (!live) return;
    const t = window.setTimeout(
      () => {
        setQuick(false);
        if (at < last) setAt(at + 1);
        else {
          setPlaying(false);
          setFinished(true);
        }
      },
      quick ? 1600 : reduce ? 1200 : PACE,
    );
    return () => window.clearTimeout(t);
  }, [live, at, last, reduce, quick]);

  const go = (n: number) => {
    const v = Math.max(0, Math.min(reach, n));
    setPlaying(false);
    setAt(v);
    if (v === last) setFinished(true);
  };
  const toggle = () => {
    if (playing) return setPlaying(false);
    if (finished && at === last) return setRun((r) => r + 1);
    setPlaying(true);
  };
  // A decision moves the workflow on, like the real one would.
  const after = (fn: () => void) => {
    fn();
    setQuick(true);
    setPlaying(true);
  };
  const runText = (email: string, sheet?: Row) => {
    setText(email);
    setInput({ email, sheet });
    setRun((r) => r + 1);
  };

  useEffect(() => {
    const rail = railRef.current;
    if (!rail || rail.scrollWidth <= rail.clientWidth) return;
    const el = rail.querySelector<HTMLElement>(".is-shown");
    if (el) rail.scrollTo({ left: el.offsetLeft - 12, behavior: reduce ? "auto" : "smooth" });
  }, [at, reduce]);

  const ctx: Ctx = {
    p,
    approvedA,
    approveA: () => after(() => setApprovedA(true)),
    choice,
    choose: (i) => after(() => setChoice(i)),
    approvedB,
    approveB: () => after(() => setApprovedB(true)),
  };
  const r = chosen(ctx);
  const sample = SAMPLES.find((s) => s.email === input.email);

  return (
    <div className="demo rl al" ref={ref}>
      <div className="al-in">
        <div className="al-samples" aria-label="Sample requests">
          {SAMPLES.map((s) => (
            <button key={s.k} type="button" className={cx("rl-sample", sample?.k === s.k && "is-on")} onClick={() => runText(s.email, s.sheet)}>
              {s.label}
            </button>
          ))}
        </div>
        <form
          className="al-form"
          onSubmit={(e) => {
            e.preventDefault();
            const v = text.trim();
            if (v) runText(v, SAMPLES.find((s) => s.email === v)?.sheet);
          }}
        >
          <label htmlFor="al-email" className="al-form-k">
            Customer email
          </label>
          <textarea id="al-email" rows={2} value={text} maxLength={220} onChange={(e) => setText(e.target.value)} />
          <div className="al-form-f">
            <small>Try your own: “quote 6 rolls of RB-7”, “3 cases of packing tape”, “20 labels”.</small>
            <button type="submit" className="rl-go" disabled={!text.trim()}>
              Run
            </button>
            <button type="button" className="demo-btn" onClick={() => setRun((x) => x + 1)}>
              <ReplayIcon />
              Replay
            </button>
          </div>
        </form>
      </div>

      <div className="rl-main">
        <ol className="rl-rail" ref={railRef} aria-label="Workflow steps">
          {steps.map((s, n) => (
            <li key={s}>
              <button
                type="button"
                className={cx("rl-step", (n < at || (finished && n === at)) && "is-done", n === at && !finished && "is-on", n === at && "is-shown")}
                onClick={() => go(n)}
                disabled={n > reach}
                aria-current={n === at ? "step" : undefined}
              >
                <span className="rl-step-n">{n < at || (finished && n === at) ? <CheckIcon /> : n + 1}</span>
                <span className="rl-step-t">
                  {STEP[s].t}
                  <small className={`al-who al-who--${STEP[s].who.toLowerCase()}`}>{STEP[s].who}</small>
                </span>
                {n === at && live && <span key={`${at}-${run}-${quick}`} className="rl-step-prog" style={{ animationDuration: `${quick ? 1600 : reduce ? 1200 : PACE}ms` }} />}
              </button>
            </li>
          ))}
        </ol>
        <div className="rl-canvas">
          <div className="rl-player" role="group" aria-label="Walkthrough controls">
            <button type="button" className="rl-pbtn" onClick={() => go(at - 1)} disabled={at === 0} aria-label="Previous step">
              <ChevronIcon style={{ transform: "scaleX(-1)" }} />
            </button>
            <button type="button" className="rl-pbtn rl-pbtn--main" onClick={toggle} aria-label={playing ? "Pause" : "Play"}>
              {playing ? <PauseIcon /> : <PlayIcon />}
              <span>{playing ? (blocked(id) ? "Waiting" : "Pause") : finished && at === last ? "Play again" : "Play"}</span>
            </button>
            <button type="button" className="rl-pbtn" onClick={() => go(at + 1)} disabled={at >= reach} aria-label="Next step">
              <ChevronIcon />
            </button>
          </div>
          <div aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`${id}-${run}`}
                initial={{ opacity: 0, y: 10, filter: "blur(6px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -8, filter: "blur(4px)", transition: { duration: 0.15 } }}
                transition={{ duration: 0.35, ease }}
              >
                <div className="rl-canvas-h">
                  <span>
                    Step {at + 1} of {steps.length}
                  </span>
                  <b>{STEP[id].t}</b>
                  <p>{STEP[id].d}</p>
                </div>
                {seen && <View id={id} c={ctx} />}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {finished && (
          <motion.div className="rl-result" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.45, ease }}>
            <span className="rl-final-k">The customer’s thread</span>
            <div className="al-thread">
              <div className="al-bubble al-bubble--in">“{p.email}”</div>
              {p.question && <div className="al-bubble al-bubble--out">{p.question}</div>}
              {p.question && choice !== null && <div className="al-bubble al-bubble--in">“{p.readings[choice].reply}”</div>}
              {p.route ? (
                <div className="al-bubble al-bubble--note">No reply yet. A rep has the request and will follow up.</div>
              ) : (
                r &&
                p.product && (
                  <div className="al-bubble al-bubble--out">
                    Quote for {plural(r.cases, "case")} ({plural(r.rolls, "roll")}) of {p.product.sku} {p.product.name.toLowerCase()}: {money(r.cases * p.product.price)} before tax and freight.
                  </div>
                )
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <p className="demo-foot">
        Runs in your browser on a synthetic catalog. In the real system the agents are model calls with one tool each; here
        they’re small parsers, so the flow and the guardrails are what you’re seeing.
      </p>
    </div>
  );
}
