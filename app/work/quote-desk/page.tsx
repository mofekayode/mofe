import type { Metadata } from "next";
import { cases } from "@/lib/site";
import { CaseShell } from "@/components/case/CaseShell";
import { Block, CaseHero, Code, DataTable, Invite, NextCase, Wide } from "@/components/case/CaseParts";
import { QuoteDemo } from "@/components/case/QuoteDemo";
import { AgentLab } from "@/components/case/AgentLab";
import { Picker } from "@/components/case/Picker";
import { Calculator } from "@/components/case/Calculator";
import { FlowChart } from "@/components/case/FlowChart";
import { KillSwitch } from "@/components/case/KillSwitch";
import { Checklist } from "@/components/case/Checklist";
import { StatusLabel } from "@/components/case/StatusLabel";
import { CloudFit, Failures, Measures, PermissionMatrix, SharedControls } from "@/components/case/Shared";
import { Disclosure } from "@/components/motion/Disclosure";
import { CountingNumber } from "@/components/motion/CountingNumber";
import { Reveal } from "@/components/motion/Reveal";

const meta = cases[1];

export const metadata: Metadata = {
  title: meta.title,
  description: `${meta.headline} A reference architecture for an event-driven quote workflow with specialist agents, human approval and crash recovery.`,
  alternates: { canonical: `/work/${meta.slug}` },
};

function Business() {
  return (
    <>
      <Block kicker="The buyer’s problem" title="The typing isn’t the expensive part.">
        <p className="big">
          Reps retype customer requests from emails, sheets and PDFs. Clarifications, catalog lookups and approvals
          delay the first usable quote.
        </p>
        <p>
          The costly work sits between receiving an email and producing a quote that can actually be sent: identifying
          the account, telling a customer nickname from a SKU, confirming units, finding the right price book and
          noticing whether stock or terms have changed.
        </p>
        <p>
          <strong>Automating the easy typing while hiding these exceptions would just let the team make mistakes faster.</strong>
        </p>
      </Block>

      <Wide
        id="demo"
        kicker="Worked example"
        title="Twelve rolls, or twelve cases?"
        lead="A synthetic request with a very real trap. Step through it, then try to break delivery."
        labels={["illustrative"]}
      >
        <QuoteDemo />
        <div className="transcript">
          <Disclosure title="Text transcript of this demo">
            <ol className="transcript-list">
              <li>
                <b>Intake.</b> The customer emails: “Please quote twelve rolls of LS-42 label stock for our West site.” The
                attached sheet says 12 CS. The catalog sells LS-42 by the case, 4 rolls per case. The account’s ERP price
                is $48 per case. The inbox shows Needs clarification with two interpretations: 3 cases for $144 or 12
                cases for $576, before tax or freight. The system does not choose.
              </li>
              <li>
                <b>Clarify.</b> The rep approves one clarification question. A reply from the verified contact confirms 12
                rolls, attaches to the same request and wakes the paused workflow.
              </li>
              <li>
                <b>Price.</b> The ERP confirms the account price and availability. The review screen shows 3 cases × $48 =
                $144, the ship-to site and the exact customer-facing text. Tax and freight stay labeled as unconfirmed.
                The rep approves that exact revision.
              </li>
              <li>
                <b>Deliver.</b> The delivery worker sends the approved quote and records the receipt. Restarting the worker
                and replaying the original inbound event leave the history at one request and one outbound quote.
              </li>
            </ol>
          </Disclosure>
        </div>
      </Wide>

      <Wide
        id="lab"
        kicker="Agent lab"
        title="Run an order through the agents."
        lead="Pick a request or write your own. Watch each agent do its one job, see where plain code takes over, and step in as the rep when the workflow stops for a person."
        labels={["illustrative", "reference"]}
      >
        <AgentLab />
      </Wide>

      <section className="case-section">
        <div className="container">
          <div className="stats">
            <Reveal>
              <div className="card stat" style={{ "--c1": meta.c1, "--c2": meta.c2 } as React.CSSProperties}>
                <CountingNumber value={432} prefix="$" className="stat-v" />
                <span className="stat-l">The difference a rep catches in this fictional quote before it reaches a customer.</span>
              </div>
            </Reveal>
            <Reveal delay={1}>
              <div className="card stat" style={{ "--c1": meta.c1, "--c2": meta.c2 } as React.CSSProperties}>
                <span className="stat-v">
                  <CountingNumber value={3} />
                  <span className="stat-u">cases</span>
                </span>
                <span className="stat-l">Twelve rolls at four rolls per case. Three cases at $48 is $144 before tax and freight.</span>
              </div>
            </Reveal>
            <Reveal delay={2}>
              <div className="card stat" style={{ "--c1": meta.c1, "--c2": meta.c2 } as React.CSSProperties}>
                <span className="stat-v">
                  <CountingNumber value={2} />
                  <span className="stat-u">decisions</span>
                </span>
                <span className="stat-l">A customer clarification and a rep approval: separate actions, by separate people.</span>
              </div>
            </Reveal>
          </div>
          <p className="wide-note center">
            <StatusLabel kind="illustrative" compact /> Worked arithmetic, not a claim about actual losses prevented.
          </p>
        </div>
      </section>

      <Wide alt kicker="What changes" title="Whose day gets better." lead="Pick a person.">
        <Picker
          id="q-roles"
          label="People affected"
          items={[
            {
              key: "rep",
              kicker: "Sales rep",
              title: "Focuses on exceptions",
              content: (
                <p className="pick-p">
                  Opens one review screen with the original email and sheet, the proposed SKU, the discrepancy, the ERP
                  price and an editable draft. Works the exceptions instead of copying every line.
                </p>
              ),
            },
            {
              key: "mgr",
              kicker: "Sales manager",
              title: "Sees what’s stuck",
              content: (
                <p className="pick-p">
                  Sees which requests have no owner or are waiting on a clarification, what’s approaching its service
                  deadline, and which decisions need approval.
                </p>
              ),
            },
            {
              key: "fin",
              kicker: "Pricing and finance",
              title: "Keeps control",
              content: (
                <p className="pick-p">
                  Retains control of contract prices, unit conversions, discount floors, credit flags and quote validity.
                  Every material change is attributable.
                </p>
              ),
            },
            {
              key: "cust",
              kicker: "Customer",
              title: "Answers one question",
              content: (
                <p className="pick-p">
                  Receives a consistent quote or one specific clarification question, without repeating the whole
                  request when a single field is missing.
                </p>
              ),
            },
            {
              key: "it",
              kicker: "IT and delivery partner",
              title: "Can trace and pause",
              content: (
                <p className="pick-p">
                  Traces one request end to end, replays an interrupted run, inspects a tool failure, and suspends sending
                  while intake and review stay available.
                </p>
              ),
            },
          ]}
        />
      </Wide>

      <Block kicker="What we would measure" title="Protocols, not promises.">
        <p>No results are claimed here. These are the measurements a pilot would run, agreed with the buyer up front.</p>
        <Measures
          items={[
            {
              t: "Time to first usable quote",
              d: "From first inbound request to the first commercially valid draft. p50 and p90 by line count and complexity, with customer wait and approval wait reported separately.",
            },
            {
              t: "Rep time and correction rate",
              d: "Active handling minutes and material edits per quote, against a manual cohort of similar complexity, including reviewing, clarifying and correcting.",
            },
            {
              t: "Commercial accuracy",
              d: "SKU, quantity, unit, unit price, discount and total reconciled against the approved source snapshot. Errors in sent quotes counted apart from issues caught in review.",
            },
            {
              t: "Lost or duplicate work",
              d: "Requests left unassigned past deadline, duplicate customer sends, ambiguous sends awaiting reconciliation, and cases stuck beyond SLA.",
            },
          ]}
        />
      </Block>

      <Wide kicker="For a discovery meeting" title="The arithmetic, adjustable." lead="Start from the brief’s example." labels={["illustrative"]}>
        <Calculator
          preset="quote"
          note="Gross staff-hours only. Quote conversion and revenue uplift need a separate comparison that controls for pricing and customer mix."
        />
      </Wide>

      <Block kicker="A pilot an agency can sell" title="Shadow first. Sends last.">
        <p>One mailbox, one ERP catalog, one customer segment and a reviewer.</p>
        <ul className="case-list">
          <li>Start in shadow mode on historical requests</li>
          <li>Generate internal drafts for live traffic</li>
          <li>Enable external sends only after the reviewer workflow, approval rules and crash-recovery tests pass</li>
        </ul>
        <p>Account changes, order placement and payment collection are outside this example’s scope.</p>
      </Block>
    </>
  );
}

function Technical() {
  return (
    <>
      <Wide
        id="lab"
        kicker="Agent lab"
        title="Run an order through the agents."
        lead="Pick a request or write your own. Watch each agent do its one job, see where plain code takes over, and step in as the rep when the workflow stops for a person."
        labels={["illustrative", "reference"]}
      >
        <AgentLab />
      </Wide>

      <Wide
        kicker="Architecture"
        title="Two specialist agents. One durable workflow."
        lead="The agents choose among a small set of read tools. The graph controls their handoffs, limits and access. Each resource has exactly one owner."
        labels={["reference"]}
      >
        <PermissionMatrix />
        <p className="wide-note">
          The split stays only if it beats a single-agent baseline with the same tools and test cases: better grounded
          matches, cheaper inference, clearer failure isolation or a demonstrable permission advantage.
        </p>
        <div className="spacer" />
        <Picker
          id="q-comp"
          label="Components"
          items={[
            {
              key: "req",
              kicker: "Agent",
              title: "Requirements agent",
              content: (
                <dl className="pick-dl">
                  <dt>Responsibility and tools</dt>
                  <dd>Reads a sanitized message bundle. Can open an allowed attachment, inspect a spreadsheet range or request OCR for an authorized page. Extracts literal quantities and units with source locations.</dd>
                  <dt>Returns</dt>
                  <dd>Typed candidate lines, conflicts, missing fields and evidence IDs. Preserves competing values. Can’t search unrelated mail, change the catalog or send messages.</dd>
                </dl>
              ),
            },
            {
              key: "cat",
              kicker: "Agent",
              title: "Catalog agent",
              content: (
                <dl className="pick-dl">
                  <dt>Responsibility and tools</dt>
                  <dd>Receives normalized lines and a scoped catalog handle. Exact SKU or alias lookup, product search, pack sizes, approved substitutes; alternatives only when exact resolution fails.</dd>
                  <dt>Returns</dt>
                  <dd>Candidate SKU, approved unit conversions and the supporting catalog record and version. An unverified substitute goes to review.</dd>
                </dl>
              ),
            },
            {
              key: "price",
              kicker: "Code",
              title: "Pricing and validation",
              content: (
                <dl className="pick-dl">
                  <dt>Responsibility</dt>
                  <dd>Deterministic code queries the authorized ERP for customer, currency, terms and stock. Decimal arithmetic or minor units, versioned rounding, approved discount policy.</dd>
                  <dt>Returns</dt>
                  <dd>A priced draft or a structured exception: UOM_CONFLICT, PRICE_EXPIRED, CREDIT_HOLD, NO_ACCOUNT_PRICE. No LLM calculates or overrides commercial terms.</dd>
                </dl>
              ),
            },
            {
              key: "orch",
              kicker: "Graph",
              title: "Orchestrator and review",
              content: (
                <dl className="pick-dl">
                  <dt>Responsibility</dt>
                  <dd>LangGraph accepts typed agent outputs. Deterministic edges route to clarification, repricing, review or stop. A renderer fills an approved template; optional prose rewriting preserves locked fields.</dd>
                  <dt>Decides</dt>
                  <dd>The review queue, with evidence and proposed edits. The reviewer approves, amends, rejects or requests clarification.</dd>
                </dl>
              ),
            },
            {
              key: "del",
              kicker: "Worker",
              title: "Delivery worker",
              content: (
                <dl className="pick-dl">
                  <dt>Responsibility</dt>
                  <dd>Resolves the destination from the account and contact record, checks the approved snapshot and calls the ERP or mail adapter through a durable send intent.</dd>
                  <dt>Returns</dt>
                  <dd>An external receipt, a reconciliation task or a terminal failure. Neither specialist agent holds this credential.</dd>
                </dl>
              ),
            },
          ]}
        />
      </Wide>

      <Wide
        kicker="Your stack"
        title="Runs in the cloud you already have."
        lead="Most teams already have a cloud, an identity provider, an ERP and a mail system. The design fits into those. The default stack is only where I start when there’s nothing to fit into."
        labels={["reference"]}
      >
        <CloudFit defaults={["TypeScript", "LangGraph JS orchestration", "Postgres with a transactional outbox", "BullMQ workers on Redis"]} />
      </Wide>

      <Wide
        alt
        kicker="State transitions"
        title="Every path is explicit."
        lead="Click a state, or play the worked example through the graph."
      >
        <FlowChart />
        <p className="wide-note">
          Scheduled paths: an inbox reconciliation job recovers missed events from a durable cursor; a due-case sweep
          alerts the owner once per escalation window; a pending-send sweep investigates uncertain sends before any retry;
          an expiry or price change voids the approval and returns the case to pricing.{" "}
          <strong>A schedule never supplies a missing customer answer or substitutes for approval.</strong>
        </p>
      </Wide>

      <Block kicker="Decision 01" title="Tools and trust boundaries.">
        <p className="big">Prompts constrain form. Authorization, numeric rules and side effects belong to executable code.</p>
        <DataTable
          mono
          head={["Tool contract", "Invariant enforced by the service"]}
          rows={[
            ["readAttachment({ evidenceId, range })", "Resolves the ID under the current case and tenant; reads a sanitized rendition with limits; ignores caller-supplied paths or URLs."],
            ["searchCatalog({ lineId, query, filters })", "Searches only the tenant’s authorized, active catalog; every candidate is validated against the master."],
            ["priceQuote({ caseId, revision })", "Resolves identity, customer and currency server-side; fails closed on an unavailable or expired price."],
            ["proposeClarification({ caseId, lineIds, draft })", "Creates a reviewer task. Cannot send email. Records which ambiguity each question resolves."],
            ["approveQuote({ caseId, revision, decision, expectedStateVersion })", "Human-authenticated. Checks role, discount authority, scope, version and expiry; hashes the exact outbound representation."],
            ["dispatchApprovedQuote({ sendIntentId })", "Worker-only. Binds the intent to the approved hash and rechecks destination, holds and expiry. A mismatch returns the case to review."],
          ]}
        />
        <p>
          LangChain tool wrappers, direct SDK calls and MCP servers are all adapters around the same authorization
          boundary. MCP fits when the client already runs a governed tool service; for a single ERP, a typed internal
          adapter can be simpler.
        </p>
      </Block>

      <Block kicker="Decision 02" title="A real human checkpoint.">
        <p className="big">Ordinary quotes go to a rep. A below-floor discount goes to a pricing manager.</p>
        <p>
          <strong>The reviewer sees:</strong>
        </p>
        <Checklist
          items={[
            "Original evidence, side by side",
            "Unresolved differences and the SKU and pack mapping",
            "Money, currency and how old the pricing source is",
            "The stock caveat and proposed recipients",
            "Exactly what the customer will receive",
          ]}
        />
        <p>
          Any edit by a reviewer, or any change of terms by the customer, creates a new revision, voids the prior approval,
          reprices and requires a fresh decision. Optimistic concurrency stops two browser tabs from approving different
          versions of the same quote. If no eligible approver exists, the case stays on hold with an owner and a deadline.
        </p>
      </Block>

      <Wide
        kicker="Decision 03"
        title="Crash recovery, even on one server with one worker."
        lead="A durable checkpoint isn’t an atomic transaction with the ERP, so every irreversible effect sits behind its own idempotent operation. Pick a moment and kill the worker."
      >
        <KillSwitch />
      </Wide>

      <Wide
        alt
        kicker="Evaluation and release"
        title="What a serious buyer should ask to see."
        lead="De-identified or synthetic requests labeled by sales ops, with a frozen catalog, price book, clock and customer hierarchy for deterministic replay."
        labels={["target"]}
      >
        <DataTable
          head={["Test layer", "What it covers"]}
          rows={[
            ["Intake quality", "Exact line count, quantity and unit extraction, evidence locations, recall for conflicting quantities. Valid JSON can still omit half a sheet."],
            ["Catalog quality", "Exact-match precision and recall by SKU type, unit mapping, false confident matches, unsupported substitutions."],
            ["Commercial integrity", "Deterministic tests for pack conversion, rounding, customer pricing, tax and freight, margin thresholds and expired prices."],
            ["Agent behavior", "Two agents vs one agent vs rules-only on the same fixtures, budget and tools: final state, wasted tool calls, cost, latency."],
            ["Approval and recovery", "No send without valid approval, none to an unverified address, no reuse after repricing, no duplicate confirmed sends."],
            ["Human usefulness", "Can reps verify the source, understand the exception and approve or correct it? A fast draft that doubles review time is a regression."],
          ]}
        />
        <div className="gates">
          {[
            "≥95% correct SKU matches on unambiguous eligible lines",
            "100% of seeded quantity and unit conflicts routed to review",
            "Every blocked send stays blocked, including after a restart",
            "Exactly $144 before tax and freight for the resolved demo request",
          ].map((g, i) => (
            <Reveal key={g} delay={i}>
              <div className="card gate">
                <StatusLabel kind="target" compact />
                <p>{g}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <p className="wide-note">
          Proposed gates on a held-out set of 100 requests, reported with exact counts per slice and every material error
          case. Starting negotiations with the buyer, not measured results.
        </p>
      </Wide>

      <Block kicker="On demand" title="Deeper detail.">
        <Disclosure title="Where parallelism helps">
          <p>
            After intake, catalog lookups for independent, resolved lines run in bounded parallel batches. Ambiguous lines
            are parked while the rest continue, then everything joins on stable line IDs into one review packet. A
            500-line request gets a budget and an explicit partial-progress state. No free-running manager agent
            arbitrates price or customer authorization.
          </p>
        </Disclosure>
        <Disclosure title="Minimum persistent records">
          <Code label="Postgres, linked by tenant and case">{`inbound_events     quote_cases     quote_versions
line_evidence      review_tasks    approvals
outbox             delivery_attempts

-- unique (tenant_id, connector_id, provider_event_id)
-- distinct from the business rule that groups replies into one quote`}</Code>
          <p>
            Concurrent emails can share a subject line, so threading needs verified case tokens and customer/tenant
            checks. Ambiguous links go to a rep.
          </p>
        </Disclosure>
        <Disclosure title="Crash recovery, step by step">
          <ol className="steps-list">
            <li>
              <b>Configure the machinery.</b> Self-hosted LangGraph JS compiled with a persistent Postgres checkpointer and a
              stable, tenant-authorized thread ID per case. No in-memory storage for durable work.
            </li>
            <li>
              <b>Respect the checkpoint boundary.</b> State persists at super-step boundaries; code before an interrupt can
              run again on resume. Irreversible effects get their own idempotent operations.
            </li>
            <li>
              <b>Create a way to wake work.</b> The API transaction records the case and an outbox item; a dispatcher
              publishes a BullMQ job; the worker claims the case with a lease; a reconciler republishes missing intents.
            </li>
            <li>
              <b>Resume after a human reply.</b> Persist the decision and its expected revision before queueing the resume.
              A duplicate approval hits a unique review-decision key.
            </li>
            <li>
              <b>Handle the ambiguous external write.</b> A unique send-intent key, passed to providers that support
              idempotency. If the outcome can’t be proven, mark delivery_unknown and suspend automatic resends.
            </li>
          </ol>
        </Disclosure>
        <Disclosure title="Illustrative trace fragments">
          <Code label="Event shape only; no measured performance implied">{`{"case":"quote-demo-01","event":"review_requested","reason":"UNIT_CONFLICT","line":"L1","sources":["email:1","sheet:2:D7"]}
{"case":"quote-demo-01","event":"quote_priced","revision":2,"packs":3,"unit_minor":4800,"subtotal_minor":14400,"currency":"USD"}
{"case":"quote-demo-01","event":"approval_recorded","revision":2,"approval_ref":"approval-demo-7"}
{"case":"quote-demo-01","event":"delivery_confirmed","send_intent":"intent-demo-2","receipt":"receipt-demo-8"}`}</Code>
        </Disclosure>
        <Disclosure title="Shared controls buyers can inspect">
          <SharedControls />
        </Disclosure>
        <Disclosure title="When dependencies fail">
          <Failures />
        </Disclosure>
      </Block>
    </>
  );
}

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  return (
    <CaseShell
      short={meta.short}
      accent={[meta.c1, meta.c2]}
      initialView={sp.view === "technical" ? "technical" : "business"}
      hero={
        <CaseHero
          meta={meta}
          title="Quote desk"
          lead="A customer emails a supply list with the quantity in a spreadsheet and a unit that disagrees with the email; the quote desk pulls it together, matches what it can, prices from the distributor’s own systems and shows the rep exactly what needs a decision."
          facts={[
            ["Buyer", "Sales operations director with reps retyping requests"],
            ["Deliverable", "Event-driven workflow, specialist agents, ERP integration, reviewer inbox, delivery ledger"],
            ["The demo shows", "Ambiguity caught, priced from the ERP, one quote sent even after a restart"],
            ["Runs on", "Your AWS, Azure or Google Cloud, wired into your ERP, CRM and email"],
          ]}
        />
      }
      business={<Business />}
      technical={<Technical />}
      after={
        <>
          <Invite subject="Quote desk: a client workflow" />
          <NextCase current={meta.slug} />
        </>
      }
    />
  );
}
