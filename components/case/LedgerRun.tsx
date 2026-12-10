"use client";

import { useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cx } from "@/lib/cx";
import { SiteLogo } from "@/components/site/Logos";
import { CheckIcon, ReplayIcon } from "@/components/site/Icons";
import s from "./LedgerRun.module.css";

/**
 * One owner question, retrieved step by step. The visitor settles the
 * conflict at step 6: the owner statement and the payout ledger disagree,
 * and only a figure that traces to a tool may be quoted.
 */

type Choice = "statement" | "ledger" | null;

type Ctx = {
  choice: Choice;
  choose: (c: Exclude<Choice, null>) => void;
  foreign: boolean;
  toggleForeign: () => void;
};

type Step = {
  key: string;
  title: string;
  owner: string;
  does: ReactNode;
  until: ReactNode;
  screen: (c: Ctx) => ReactNode;
};

const Ok = () => <CheckIcon className="obr-ok" aria-hidden />;

function HouseIcon() {
  return (
    <svg className={s.homeIc} viewBox="0 0 16 16" aria-hidden>
      <path d="M2.2 7.4 8 2.4l5.8 5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M3.9 6.1v7.6h8.2V6.1" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M6.7 13.7v-3.4h2.6v3.4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
    </svg>
  );
}

const STEPS: Step[] = [
  {
    key: "ask",
    title: "The question",
    owner: "An owner, through an agent",
    does: "An owner asks the question the team hears most: how much did my home earn, and where’s the proof. The agent signs in over OAuth, so every step after this knows exactly who is asking.",
    until: "The sign-in resolves to a person and a role.",
    screen: () => (
      <div className={s.ask}>
        <div className={s.bubble}>
          <span className={s.av} aria-hidden>
            O
          </span>
          <p>“How much did my Pinecrest cabin earn in October? Show me the proof.”</p>
        </div>
        <dl className={s.kv}>
          <div>
            <dt>Asked through</dt>
            <dd>An agent over MCP</dd>
          </div>
          <div>
            <dt>Signed in</dt>
            <dd>OAuth · owner role</dd>
          </div>
          <div>
            <dt>Wants</dt>
            <dd>A figure and its proof</dd>
          </div>
        </dl>
        <p className={s.before}>
          <b>By hand, this was:</b> open the dashboard, filter to the home, read the figure, then go hunting for the
          evidence.
        </p>
      </div>
    ),
  },
  {
    key: "scope",
    title: "Scope it to the asker",
    owner: "Scope guard",
    does: "Before anything is searched, the scope guard works out which homes this person may see from their login’s grants. “Pinecrest” is looked up only inside that list, so a Pinecrest home that belongs to someone else can’t even be found. If an agent asks for other homes, the list can only shrink.",
    until: "The question maps to homes the asker owns. If none, every tool returns zero rows.",
    screen: ({ foreign, toggleForeign }) => (
      <div className={s.scope}>
        <ul className={s.chain}>
          <li>
            <span>Role</span>
            <span>Owner</span>
          </li>
          <li>
            <span>May see</span>
            <span>Their own homes, from the login’s grants</span>
          </li>
        </ul>
        {foreign ? (
          <>
            <div className={s.call}>
              <b>find_homes</b>({"{"} name: <i>&quot;Bayview Loft&quot;</i> {"}"}){"\n"}
              <em>→</em> {"{"} count: 0, homes: [] {"}"}
            </div>
            <p className={s.zero}>
              <b>Zero rows.</b> Bayview Loft belongs to another owner. Every tool now returns nothing at all: not a polite
              refusal with a leaked snippet, nothing.
            </p>
          </>
        ) : (
          <div className={s.call}>
            <b>find_homes</b>({"{"} name: <i>&quot;Pinecrest&quot;</i> {"}"}){"\n"}
            <em>→</em> {"{"} count: 1 {"}"}
            <div className={s.home}>
              <HouseIcon />
              <b>Pinecrest cabin</b>
              <small>home 4136 · in scope</small>
              <span className={s.logos}>
                <SiteLogo site="Site A" />
                <SiteLogo site="Site B" />
                <SiteLogo site="Site C" />
              </span>
            </div>
          </div>
        )}
        <button type="button" className={s.try} onClick={toggleForeign} aria-pressed={foreign}>
          {foreign ? "Back to their own home" : "Try a home they don’t own"}
        </button>
      </div>
    ),
  },
  {
    key: "route",
    title: "Pick a source for each part",
    owner: "Router",
    does: "The router splits the question. “How much” is a number, so it must come from a tool that sums the ledger; text may explain a figure but never supply one. “Show me the proof” is evidence, so it goes to search. A booking code would go to an exact match, never a similarity search.",
    until: "Every part of the answer has a named source.",
    screen: () => (
      <ol className={s.route}>
        <li>
          <span className={s.phrase}>“How much … in October”</span>
          <span className={s.arrow} aria-hidden>
            →
          </span>
          <span>
            <span className={cx(s.kind, s.kNum)}>A number</span>
            <span className={s.src}>
              Ledger tool <code>get_totals</code>
              <small>Never from text</small>
            </span>
          </span>
        </li>
        <li>
          <span className={s.phrase}>“my Pinecrest cabin”</span>
          <span className={s.arrow} aria-hidden>
            →
          </span>
          <span>
            <span className={cx(s.kind, s.kScope)}>Scope</span>
            <span className={s.src}>
              The one home from step 2
              <small>Already inside the asker’s grants</small>
            </span>
          </span>
        </li>
        <li>
          <span className={s.phrase}>“Show me the proof”</span>
          <span className={s.arrow} aria-hidden>
            →
          </span>
          <span>
            <span className={cx(s.kind, s.kProof)}>Evidence</span>
            <span className={s.src}>
              Search
              <small>Payout notices, guest messages, the owner statement</small>
            </span>
          </span>
        </li>
      </ol>
    ),
  },
  {
    key: "tool",
    title: "Get the exact figure",
    owner: "Ledger tool, on the MCP server",
    does: "The figure comes from one of six retrieval tools on the team’s MCP server. The tool runs the scope check again, then sums the same payout ledger columns the team pays owners from. No language model touches the number.",
    until: "The tool returns a figure for exactly this scope.",
    screen: () => (
      <div className={s.tool}>
        <div className={s.call}>
          <b>get_totals</b>({"{"}
          {"\n"}
          {"  "}period: {"{"}{"\n"}
          {"    "}from: <i>&quot;2026-10-01&quot;</i>,{"\n"}
          {"    "}to: <i>&quot;2026-10-31&quot;</i> {"}"},{"\n"}
          {"  "}homes: [<i>&quot;Pinecrest&quot;</i>]{"\n"}
          {"}"}){"\n"}
          <em>// the scope guard ran first</em>
        </div>
        <div className={s.result}>
          <small>Earned in October · Pinecrest</small>
          <span className={s.amt}>$13,980</span>
          <small>Summed from the payout ledger, to the cent</small>
        </div>
      </div>
    ),
  },
  {
    key: "proof",
    title: "Find the proof",
    owner: "Hybrid search",
    does: "Search runs several ways at once: by meaning for the narrative, by keyword for exact terms and by exact match for booking codes, with the owner’s homes filtered inside every branch. Results are merged, re-ranked and numbered for citation. The October owner statement comes back too, and it has a dollar figure in it.",
    until: "The top results sit inside the asker’s scope and each one can be cited.",
    screen: () => (
      <div>
        <div className={s.branches}>
          <span className={s.branch}>By meaning</span>
          <span className={s.branch}>By keyword</span>
          <span className={s.branch}>Exact booking code</span>
          <span className={cx(s.branch, s.branchScope)}>Pinecrest · October only</span>
        </div>
        <ol className={s.hits}>
          <li className={s.hit}>
            <span className={s.hitN}>2</span>
            <span className={s.hitT}>
              <SiteLogo site="Site A" />
              <span>
                Payout notice <small>Booking 3F7B9C25</small>
              </span>
            </span>
            <span className={cx(s.hitTag, s.hitWon)}>Paid late</span>
          </li>
          <li className={s.hit}>
            <span className={s.hitN}>3</span>
            <span className={s.hitT}>
              <SiteLogo site="Site A" />
              <span>
                Guest message <small>“Could we stay through the 31st?” · 3F7B9C25</small>
              </span>
            </span>
            <span className={s.hitTag}>Evidence</span>
          </li>
          <li className={s.hit}>
            <span className={s.hitN}>4</span>
            <span className={s.hitT}>
              <SiteLogo site="Site C" />
              <span>
                Payout notice <small>Booking H6TQ2</small>
              </span>
            </span>
            <span className={cx(s.hitTag, s.hitWon)}>Paid late</span>
          </li>
          <li className={cx(s.hit, s.hitWarn)}>
            <span className={s.hitN}>5</span>
            <span className={s.hitT}>
              <span>
                October owner statement <small>“October earnings $12,430”</small>
              </span>
            </span>
            <span className={s.hitTag}>Has a figure</span>
          </li>
        </ol>
        <p className={s.cap}>Citation 1 is the ledger tool from step 4.</p>
      </div>
    ),
  },
  {
    key: "conflict",
    title: "Settle the disagreement",
    owner: "Cross-check, then you",
    does: "Some booking sites pay out days after a guest checks out, so stays at the end of a month are often paid after it closes. A reconciliation pass then records those payouts in the ledger. The statement was true when it was generated; the ledger has moved since. A figure must trace to a tool result, to the cent. The statement can explain the gap, but it can’t supply a number.",
    until: "Every number in the draft traces to a tool result. You decide this one.",
    screen: ({ choice, choose }) => (
      <div>
        <div className={s.vs}>
          <div className={cx(s.vsCard, choice === "ledger" && s.vsBad)}>
            <small>October statement</small>
            <span className={s.vsAmt}>$12,430</span>
            <p>Generated before the late payouts landed.</p>
          </div>
          <div className={s.vsGap} aria-hidden>
            <span>≠</span>
            $1,550
          </div>
          <div className={cx(s.vsCard, choice === "ledger" && s.vsGood)}>
            <small>Ledger tool</small>
            <span className={s.vsAmt}>$13,980</span>
            <p>Read now, from the columns the team pays owners from.</p>
          </div>
        </div>
        <div className={s.choices}>
          <button type="button" className={s.choice} aria-pressed={choice === "statement"} onClick={() => choose("statement")}>
            Quote the statement’s $12,430
          </button>
          <button type="button" className={s.choice} aria-pressed={choice === "ledger"} onClick={() => choose("ledger")}>
            Quote the ledger’s $13,980
          </button>
        </div>
        {choice === "statement" && (
          <p className={cx(s.verdict, s.verdictBad)} role="status">
            <b>Blocked by the cross-check</b>
            $12,430 doesn’t match any tool result for this scope. Text can explain a figure; it can’t supply one. Try the
            ledger.
          </p>
        )}
        {choice === "ledger" && (
          <p className={cx(s.verdict, s.verdictOk)} role="status">
            <b>Traces to the tool, to the cent</b>
            $13,980 is the figure. The statement stays in the answer as context, without its number.
          </p>
        )}
      </div>
    ),
  },
  {
    key: "answer",
    title: "Write the answer, then check it",
    owner: "Agent, checked before it sends",
    does: "The model writes the sentences, but only from what the tool and the search returned. Before it sends, a check pulls every dollar amount, count and rate out of the draft and matches each one to a tool result. An owner sees dollars, never the team’s claim win rates or lost claims: a rule the tools enforce.",
    until: "Every check passes.",
    screen: () => (
      <div>
        <div className={s.answer}>
          <p className={s.reply}>
            Your Pinecrest cabin earned <strong>$13,980</strong> in October.<sup>1</sup> Each late stay comes with its
            proof: the booking sites’ payout notices and the guest’s message.<sup>2,&nbsp;3,&nbsp;4</sup> Your October statement was
            generated before some late payouts landed, so its total was lower.
            <sup>5</sup>
          </p>
          <ol className={s.cites} aria-label="Sources">
            <li>
              <span>1</span>
              <span>
                <code>get_totals</code> · Pinecrest · Oct
              </span>
            </li>
            <li>
              <span>2</span>
              <span>Payout notice · 3F7B9C25</span>
            </li>
            <li>
              <span>3</span>
              <span>Guest message · 3F7B9C25</span>
            </li>
            <li>
              <span>4</span>
              <span>Payout notice · H6TQ2</span>
            </li>
            <li>
              <span>5</span>
              <span className={s.ctx}>October statement · context only</span>
            </li>
          </ol>
        </div>
        <ul className={s.checks}>
          <li>
            <Ok /> $13,980 traces to the ledger tool, to the cent
          </li>
          <li>
            <Ok /> No figure taken from the statement
          </li>
          <li>
            <Ok /> Dollars only: no claim win rates or lost claims
          </li>
          <li>
            <Ok /> Every source sits inside the asker’s scope
          </li>
        </ul>
      </div>
    ),
  },
  {
    key: "decide",
    title: "Decide what ships",
    owner: "Verify gate",
    does: "The evidence decides what may be said, not the model. Here the ledger figure goes out with its proof: nobody opens the dashboard to hunt for it, and the owner gets one number they can check stay by stay instead of two that disagree.",
    until: "Done. The answer, its sources and the resolved scope are kept together, so any answer can be traced later.",
    screen: () => (
      <div>
        <ul className={s.gate}>
          <li className={s.gateOn}>
            <b>Every number traces to a tool</b>
            <span aria-hidden>→</span>
            <span>Send it, with citations</span>
            <span className={s.gateHere}>This answer</span>
          </li>
          <li>
            <b>A number doesn’t trace</b>
            <span aria-hidden>→</span>
            <span>Go back to the tool once, then redraft</span>
          </li>
          <li>
            <b>Still doesn’t trace</b>
            <span aria-hidden>→</span>
            <span>Answer without the number and say what’s missing</span>
          </li>
        </ul>
        <p className={s.audit}>
          <b>Recorded with the answer:</b> who asked, the resolved scope, each tool call with its arguments, and the
          figures it returned. The same record is the security audit trail.
        </p>
      </div>
    ),
  },
];

const CONFLICT = STEPS.findIndex((x) => x.key === "conflict");

export function LedgerRun() {
  const reduce = useReducedMotion();
  const [at, setAt] = useState(0);
  const [choice, setChoice] = useState<Choice>(null);
  const [foreign, setForeign] = useState(false);
  const step = STEPS[at];
  const last = at === STEPS.length - 1;
  const settled = choice === "ledger";
  const blocked = (i: number) => i > CONFLICT && !settled;
  const gate = at === CONFLICT && !settled;

  const ctx: Ctx = {
    choice,
    choose: setChoice,
    foreign,
    toggleForeign: () => setForeign((f) => !f),
  };

  const next = () => {
    if (last) {
      setAt(0);
      setChoice(null);
      setForeign(false);
      return;
    }
    if (gate) setChoice("ledger");
    setAt(at + 1);
  };

  const label = last ? "Ask it again" : gate ? "Quote the ledger figure" : "Next step";

  return (
    <div className={cx("demo obr", s.root)}>
      <div className="demo-bar">
        <span className="demo-ctrl-k">
          Step {at + 1} of {STEPS.length}
        </span>
        <button type="button" className={cx("demo-btn", gate && s.cta)} onClick={next}>
          {last && <ReplayIcon />}
          {label}
        </button>
      </div>
      <div className="obr-body">
        <ol className="obr-list" aria-label="Steps in this retrieval">
          {STEPS.map((x, i) => (
            <li key={x.key}>
              <button
                type="button"
                className={cx("obr-item", i === at && "is-on", i < at && "is-done", i === CONFLICT && i === at && !settled && "is-wait")}
                aria-current={i === at ? "step" : undefined}
                disabled={blocked(i)}
                onClick={() => setAt(i)}
              >
                <span className="obr-n">{i < at ? <CheckIcon aria-hidden /> : i + 1}</span>
                <span className="obr-t">
                  {x.title}
                  <small>{x.owner}</small>
                </span>
              </button>
            </li>
          ))}
        </ol>
        <div className="obr-panel" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={step.key}
              initial={reduce ? false : { opacity: 0, y: 10, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={reduce ? undefined : { opacity: 0, y: -6, filter: "blur(4px)", transition: { duration: 0.12 } }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            >
              <p className="obr-owner">{step.owner}</p>
              <h3 className="obr-title">{step.title}</h3>
              <div className="obr-screen">{step.screen(ctx)}</div>
              <p className="obr-does">{step.does}</p>
              <p className="obr-until">
                <b>Continues when</b> {step.until}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
      <p className="demo-foot">
        This layer runs in production, and agents retrieve through it today. The question and figures are a worked
        example. Client and industry details are changed.
      </p>
    </div>
  );
}

const CALC_IN = [
  { k: "lookups", label: "Lookups a month, across the team", def: 2000, step: 100, pre: "" },
  { k: "minutes", label: "Minutes saved per lookup", def: 6, step: 1, pre: "" },
  { k: "rate", label: "Loaded labor rate, per hour", def: 40, step: 5, pre: "$" },
] as const;

type CalcKey = (typeof CALC_IN)[number]["k"];

/** The spec’s gross-time-value arithmetic, with editable inputs. Defaults are the spec’s illustrative figures. */
export function LedgerCalc() {
  const defaults = { lookups: 2000, minutes: 6, rate: 40 } satisfies Record<CalcKey, number>;
  const [v, setV] = useState<Record<CalcKey, number>>(defaults);
  const hours = (v.lookups * v.minutes) / 60;
  const value = hours * v.rate;
  const fmt = (n: number) => Math.round(n).toLocaleString("en-US");
  const changed = CALC_IN.some((c) => v[c.k] !== c.def);

  return (
    <div className={s.calc}>
      {CALC_IN.map((c) => (
        <label key={c.k} className={s.calcIn}>
          <span>{c.label}</span>
          <span className={s.calcField}>
            {c.pre && <i aria-hidden>{c.pre}</i>}
            <input
              type="number"
              inputMode="numeric"
              min={0}
              step={c.step}
              value={v[c.k]}
              onChange={(e) => setV((o) => ({ ...o, [c.k]: Math.max(0, Number(e.target.value) || 0) }))}
            />
          </span>
        </label>
      ))}
      <div className={s.calcOut} aria-live="polite">
        <span>Staff-hours a month</span>
        <b>{fmt(hours)}</b>
      </div>
      <div className={cx(s.calcOut, s.calcTotal)} aria-live="polite">
        <span>Gross time value a month</span>
        <b>${fmt(value)}</b>
      </div>
      {changed && (
        <button type="button" className={s.calcReset} onClick={() => setV(defaults)}>
          Reset to the estimate
        </button>
      )}
    </div>
  );
}
