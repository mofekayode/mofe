import type { Metadata } from "next";
import { caseBySlug } from "@/lib/site";
import { CaseShell } from "@/components/case/CaseShell";
import { Block, CaseHero, Code, DataTable, Invite, NextCase, Wide } from "@/components/case/CaseParts";
import { FleetHealthRun } from "@/components/case/FleetHealthRun";
import { StatusLabel } from "@/components/case/StatusLabel";
import { Disclosure } from "@/components/motion/Disclosure";

const meta = caseBySlug("fleet-health");

export const metadata: Metadata = {
  title: meta.card,
  description: `${meta.headline} In production at PrepProof: scheduled sweeps, a read-only browser investigator, a vision read and a receipt with a screenshot.`,
  alternates: { canonical: `/work/${meta.slug}` },
};

const LEAKS = [
  {
    t: "A login quietly lost one store",
    leak: "One login covers many stores. When it loses just one, in a franchise handoff or a move to another business account, the rest keep reporting, so the login never looks broken.",
    fix: "a per-store check: the store shows up in sales but never in its login’s dispute report.",
  },
  {
    t: "Live on DoorDash, off on Uber Eats",
    leak: "Uber Eats sends no store-down email. Its only signal is a phone notification in Uber Eats Manager that nobody on the ops desk sees.",
    fix: "reading Uber Eats status directly and lining it up against DoorDash.",
  },
  {
    t: "Paused or deactivated, and nobody told us",
    leak: "Operators pause and deactivate stores all the time and rarely mention it.",
    fix: "the 15-minute sweep reading every store’s status, before the client would think to say.",
  },
  {
    t: "Missing from a report, actually live",
    leak: "A store drops out of a scraped report but is open and selling. “We lost a live store” and “the store closed” need opposite actions.",
    fix: "the agent reading the live store list in the portal before it concludes anything.",
  },
  {
    t: "Selling, but never mapped",
    leak: "A store in the sales report with no mapping takes orders and gets wrongly charged, and none of its disputes are captured.",
    fix: "matching every store in sales against the mapping table. They surface as sales leads.",
  },
  {
    t: "A slow slide",
    leak: "Disputes, dollars won or the win rate fall well below the store’s own normal, without ever hitting zero.",
    fix: "comparing each week with the store’s own recent median, with a minimum size so small stores can’t trip it.",
  },
];

function Business() {
  return (
    <>
      <Block kicker="The problem" title="A broken store doesn’t throw an error. It goes quiet.">
        <p className="big">
          PrepProof recovers money restaurants lose on DoorDash, Uber Eats and Grubhub: wrong error charges,
          cancellations, avoidable wait-time penalties. That only works while each store’s reports keep flowing out of the
          merchant portals, week after week.
        </p>
        <p>
          When a store breaks, nothing alarms. The login that covers it loses access. The store gets mapped to the wrong
          restaurant. The platform deactivates it and the operator never tells us. A new store starts selling but was never
          mapped. The restaurant keeps selling and keeps getting wrongly charged, and the money stops coming back, for
          weeks, until someone happens to notice a number that looks low.
        </p>
        <p>
          Finding those stores used to mean reading a weekly spreadsheet, eyeballing each store’s volume, then logging into
          portals one at a time to see what went wrong. That last part was the slow, expensive step, and the easiest to
          skip.
        </p>
        <p>
          <strong>
            Now scheduled sweeps do the noticing, and an agent does the portal visit. The team gets a receipt with the proof
            and one thing to do.
          </strong>
        </p>
      </Block>

      <Wide
        id="run"
        kicker="One store"
        title="Store 30418 sold 152 orders. Its disputes stopped."
        lead="Step through one store the Monday sweep flagged, from the signal to the receipt. At the end, you’re the associate who picks it up."
        labels={["production"]}
      >
        <FleetHealthRun />
        <div className="transcript">
          <Disclosure title="Text version of this run">
            <ol className="transcript-list">
              <li>
                <b>Read every store.</b> The Monday sweep finds that store 30418 took 152 DoorDash orders in the last two
                weeks but no cancellation disputes in five. About eight were expected at its own rate: far too unlikely to
                be luck.
              </li>
              <li>
                <b>Rule out false alarms.</b> The week’s data has landed, the store isn’t small, five weeks isn’t reporting
                lag and it wasn’t offboarded. It lands on the “Missing coverage” tab and joins the investigation queue.
              </li>
              <li>
                <b>Rank what could cause it.</b> Broken login, wrong mapping, paused, deactivated, menu unpublished or a
                genuinely quiet store. The database can’t tell them apart; the portal can.
              </li>
              <li>
                <b>Open the portal as the right login.</b> The agent reads the portal through the existing, authorized
                login that covers the store, and never signs in for itself. The account is confirmed as this client’s
                before anything is read.
              </li>
              <li>
                <b>Look at the store.</b> One cropped screenshot. A vision model reads a red banner, “This store has been
                deactivated.” The portal’s own status agrees: deactivated.
              </li>
              <li>
                <b>Weigh the evidence.</b> Banner, portal status and no “paused until” timer: deactivated by DoorDash,
                high confidence. Not a quiet store, and not a broken login, since the portal opened under the right
                account.
              </li>
              <li>
                <b>Hand the team a receipt.</b> One receipt in the Slack review queue and the review sheet, with the
                screenshot and the action: the operator must reactivate the store; PrepProof can’t from its seat. A person
                takes it and acts. The agent never touches the store.
              </li>
            </ol>
          </Disclosure>
        </div>
      </Wide>

      <Block kicker="Who does what" title="Code finds it. A model reads one screen. A person acts.">
        <DataTable
          head={["Part", "What it does", "Runs as"]}
          caption="Who or what owns each part"
          rows={[
            ["Weekly health sweep", "Every Monday, reads every store’s sales and disputes against its own recent history and lists the ones that look wrong, with the reason", "Code"],
            ["Availability sweep", "Every 15 minutes, reads each store’s live status through existing, authorized logins, with no browser", "Code"],
            ["Investigator", "Takes each flagged store, opens the portal as the right login, weighs the evidence and writes one receipt", "One agent loop"],
            ["Browser layer", "A managed, read-only browser that opens the portal through the client’s authorized login, driven by scripted steps", "Code"],
            ["Vision read", "Reads the one screenshot that needs judgment", "A model, at most once per store"],
            ["Ops desk", "Reads the receipt and acts: tells the operator, re-authorizes a login, maps a store", "People"],
            ["On-call engineer", "Gets paged when a sweep stalls", "People"],
          ]}
        />
        <p>
          Three rules hold throughout. The agent only uses access a person already set up, never changes anything on a
          store, and never sends an alert without a screenshot. A wrong receipt costs a person a glance. A wrong action could take a
          client’s store offline.
        </p>
      </Block>

      <Block alt kicker="How it knows it’s real" title="Quiet is the default. Broken has to be proven.">
        <p>
          The expensive mistake isn’t missing a broken store once. It’s crying wolf: a team that learns the list is noisy
          stops reading it, and then nothing gets caught. So a store has to clear two bars before anyone sees it: a drop
          measured against its own history, and a minimum size so small numbers can’t trip it. Then it has to get past these:
        </p>
        <DataTable
          head={["Looks broken", "What’s really happening", "How the sweep tells"]}
          caption="False alarms the sweep filters out"
          rows={[
            ["Every store looks down early Monday", "The weekend’s data hasn’t finished loading", "Drop checks wait until the week’s data looks as complete as a normal week’s"],
            ["A small store goes quiet", "At a handful of disputes a month, a quiet fortnight is normal", "Stores below a minimum volume are left out of the coverage check"],
            ["Fresh sales, no disputes yet", "The platform’s money reports trail orders by a few days", "Late is told apart from missing"],
            ["Deactivated overnight", "DoorDash switched off delivery for the whole area", "Its reason text is recognized and not flagged"],
            ["A store stopped reporting", "We stopped working it on purpose", "Offboarded stores are left out of every check"],
          ]}
        />
        <p>
          <StatusLabel kind="measured-prod" /> The review tab normally gets 2 to 5 stores a week. Without the small-store
          rule, small stores that are simply quiet flood it.
        </p>
        <p>
          The agent adds one more bar. Before it calls a store broken, it needs positive proof: a banner, a portal status,
          a login wall. No proof means “genuinely quiet, no action”, never “unknown, please check”.
        </p>
      </Block>

      <Wide kicker="What it catches" title="Six ways a store stops earning without saying so." lead="Each one is a real shape the sweeps catch. The agent’s portal visit turns the catch into a closed case.">
        <ol className="leaks">
          {LEAKS.map((l, i) => (
            <li key={l.t} className="leak">
              <p className="leak-n">{String(i + 1).padStart(2, "0")}</p>
              <h3>{l.t}</h3>
              <p>{l.leak}</p>
              <p className="leak-fix">
                <b>Caught by</b> {l.fix}
              </p>
            </li>
          ))}
        </ol>
      </Wide>

      <Block kicker="Whose day gets better" title="The team reads a receipt instead of opening portals.">
        <ul className="plain-list">
          <li>
            <b>The ops desk.</b> Associates and VAs used to take a list and open each portal by hand. Now they get the proof,
            the cause and one thing to do, so acting on it takes less time than second-guessing it.
          </li>
          <li>
            <b>Client success.</b> When a client asks why recovery is down this month, the answer is a store, a cause and a
            screenshot.
          </li>
          <li>
            <b>The on-call engineer.</b> A sweep that runs out of time posts a partial summary and exits, and a stalled one
            pages them from outside its own process.
          </li>
          <li>
            <b>The client.</b> They never see any of it. They see that their recovery didn’t quietly fall off because a
            store went dark in week one and nobody noticed until week five.
          </li>
        </ul>
        <p>
          The honest arithmetic is an estimate, not a measurement. Investigating one flagged store by hand takes perhaps 10
          to 20 minutes, and the weekly sweep turns up a few dozen worth chasing. If the agent handles even half of them
          well, that’s a few hours of skilled ops time back each week, to be checked against a logged time study.
        </p>
        <p>
          A store dark for a month can mean a few hundred to low thousands of dollars in disputes never filed. That’s money
          at risk, not money saved, and it’s an estimate too. The figure that counts is disputes won back only because a
          store was caught early, inside the platform’s dispute window, measured against a control. Until that’s measured,
          my claim is about time: weeks to notice and diagnose, down to one cycle.
        </p>
      </Block>
    </>
  );
}

function Technical() {
  return (
    <>
      <Wide
        kicker="Architecture"
        title="Two sweeps notice. One agent investigates."
        lead="Detection is plain code on a schedule. Each anomaly it flags goes to a single agent loop that looks, reasons, judges and writes a receipt, on the same browser layer, screenshot path and rate-limit scheduler the rest of PrepProof runs on."
      >
        <Code label="The scheduled investigator, simplified">{`weekly health sweep (Mondays)       availability sweep (every 15 min)
  disputes + sales reports in S3      live store status, no browser
  8 signals, two-sided floors         paused · deactivated
          │                                      │
          └──────────────────┬───────────────────┘
                             ▼
filters ── ingest guard · low volume · settlement lag · area shutdown · offboarded
        │  anything inside its baseline is dropped as a quiet store
        ▼
work queue ── one key per (store, problem, window)
        │     waiting → claimed → in progress → done | unknown | failed
        ▼
hypothesize ── rank: broken login · wrong mapping · paused · deactivated ·
        │      menu unpublished · device offline · genuinely quiet
        ▼
act ── covering login → portal status, through its authorized access;
    │  a managed browser for the page that must be rendered.
    │  Read-only. A login wall is a verdict.
    ▼
see ── one cropped screenshot → vision read (banner, hours, menu, login wall)
    ▼
conclude ── screenshot + portal status + baseline → verdict, cause, confidence
    ▼
receipt ── written once per key → Slack review queue + sheet
           a person acts; the agent never touches the store`}</Code>
        <p className="wide-note">
          One agent, deliberately not a swarm. PrepProof’s onboarding agents fan out because their jobs differ. Here every
          anomaly is the same job, and the hard part is the chain of evidence inside one investigation: splitting it across
          agents would scatter what the verdict has to weigh together. Concurrency is a scheduling problem, not an
          architecture one.
        </p>
      </Wide>

      <Wide
        alt
        kicker="Detection"
        title="Signals with floors, not hair triggers."
        lead="Eight signals, each measured against the store’s own history. Store pause and deactivation is one row here; real-time outages belong to a separate, event-driven agent."
      >
        <DataTable
          head={["Signal", "Source", "Fires when", "Why this shape"]}
          caption="Detection signals and how each one fires"
          rows={[
            ["Had sales, no disputes", "Dispute and sales reports", "None for a stretch while selling, and improbable against the store’s own prior rate, or none for a long stretch", "A small store can have a slow fortnight. Silence that’s improbable against its own history can’t be explained that way"],
            ["Never had disputes", "Same", "No recent sales and no disputes over a long window", "Tells a dormant store from one selling in the dark"],
            ["Volume drop", "This week vs the store’s recent median", "A relative drop, with an absolute floor", "On small numbers a big percentage means nothing. The median keeps one huge week from skewing the baseline"],
            ["Recovery-dollar drop", "Same", "A relative drop, with a dollar floor", "The same two-sided logic, in dollars"],
            ["Win-rate drop", "Same", "A drop in points, with a minimum number decided", "A week with only a few decided disputes can’t swing the rate"],
            ["Paused or deactivated", "The portal’s live store status, every 15 minutes", "A paused or deactivated status", "Direct platform truth"],
            ["Cross-platform gap", "DoorDash status vs Uber Eats status", "Live on one, off on the other", "Uber Eats sends no store-down email; this is the only way to see it"],
            ["Unmapped but selling", "Sales reports vs the store mapping", "A store in sales with no mapping", "Pure lost coverage"],
          ]}
        />
        <p className="wide-note">
          The improbability bar is a Poisson tail: if disputes arrive at the store’s own rate, the chance of none falls off
          exponentially with how many were expected. The cutoff is a floor tuned on history.
        </p>
      </Wide>

      <Block kicker="False-positive suppression" title="The suppressions are the real engineering.">
        <ul className="plain-list">
          <li>
            <b>Ingest guard.</b> The drop checks are skipped until this week’s fleet-wide row count looks like a normal
            week’s. Before the weekend ingest finishes, every store looks like a drop.
          </li>
          <li>
            <b>Low-volume exclusion.</b> Stores below a minimum monthly volume are left out of the coverage check.
          </li>
          <li>
            <b>Settlement lag.</b> The platform’s financial reports trail the order date, so fresh sales show zero disputes
            even on a perfect scrape. The check splits “present in prior weeks” (lag) from “absent from scope entirely” (a
            real bug).
          </li>
          <li>
            <b>Area shutdown.</b> A deactivated status with one particular reason text means the platform switched off
            delivery for a whole area overnight. The store is fine and nobody can reactivate it, so an exact match on that
            reason keeps it off the list.
          </li>
          <li>
            <b>Offboard filter.</b> Every check skips stores we stopped scraping on purpose.
          </li>
        </ul>
        <p>
          Each looks like one trivial line. Each stands for a production week when the system cried wolf, and the list is
          only worth reading because they exist.
        </p>
      </Block>

      <Block alt kicker="Decision 01" title="Quiet is the default. Broken must be proven.">
        <p>
          A conservative detector will sometimes let a real failure sit one more cycle. A noisy one teaches the ops desk to
          ignore it, and then it catches nothing. I chose the first, on purpose.
        </p>
        <p>
          <strong>
            Rule: an anomaly must clear a relative and an absolute floor before it’s investigated, and an investigation must
            find positive evidence (a banner, a portal status, a wall) before it returns “broken”. No evidence returns
            “genuinely quiet, no action”.
          </strong>
        </p>
      </Block>

      <Block kicker="Decision 02" title="Scripts for the known path. Vision for the unknown screen.">
        <p>
          Generic computer use hands a model a screenshot and lets it pick where to click, screen after screen. It’s
          flexible, but slow and brittle: every step is a model call that can misread a button, and at fleet scale the cost
          and latency don’t work. Pure scripting fails the other way: it can’t cope with a screen it has never seen.
        </p>
        <p>
          So the browser is a managed runtime: known flows (open the portal, resolve the store, reach its page) are
          scripted steps against stable selectors, on the same layer that already handles report downloads. Vision gets
          one job: reading an unfamiliar portal state to produce the verdict.
        </p>
        <p>
          <strong>Rule: reason with vision only on the unknown screen. Everything scripted stays deterministic and fast.</strong>
        </p>
      </Block>

      <Block alt kicker="Decision 03" title="The status proposes. The picture disposes.">
        <p>
          The portal’s status is cheap to read, and the agent always reads it. But a status says “deactivated”. It can’t
          say whether the operator paused for a POS outage or DoorDash switched off a whole area overnight, and it can’t
          see an unpublished menu or a login wall at all.
        </p>
        <p>
          <strong>Rule: a verdict a person will see and act on needs a screenshot.</strong>
        </p>
      </Block>

      <Block kicker="Decision 04" title="A login wall is a verdict, not a task.">
        <p>
          Signing in would prove identity, but it often triggers a 2FA challenge that stalls the investigation, and
          answering it on a client’s account is a person’s call, not an agent’s. The tradeoff is that the access the agent
          finds can be stale.
        </p>
        <p>
          <strong>
            Rule: the agent works only through access a person already set up, and treats a login wall as a verdict, “lost
            access, re-auth needed”, never as a reason to sign in. Re-auth is a separate flow a person starts.
          </strong>
        </p>
      </Block>

      <Block alt kicker="Browser layer" title="A managed browser that can only look.">
        <p>
          Some answers only exist on a rendered page: a banner, a menu state, a device-offline notice. For those, PrepProof
          runs a managed browser that reads the merchant portal through each client’s existing, authorized login, driven by
          scripted steps and kept within each platform’s limits.
        </p>
        <p>
          For the cheap read there’s no browser at all: the 15-minute sweep reads each store’s status directly. The browser
          is only for pages that must be rendered.
        </p>
        <p>
          Before any portal action, an access check asks two questions: am I signed in, and as which client? The second
          matters more. A read that lands on the wrong restaurant is worse than no read. So access is trusted only when the
          account is positively confirmed as the client’s, and an unconfirmed account is itself a verdict: could not
          confirm access.
        </p>
        <DataTable
          head={["Guard", "What it stops"]}
          caption="Reliability guards, and the failure each one prevents"
          rows={[
            ["A fetch timeout, armed until the body is fully read", "A reply that starts, then stalls, hanging forever"],
            ["Hard cap on pagination", "A response that keeps claiming “more” freezing a whole run on one login"],
            ["A time budget per login", "One stuck login freezing the fleet"],
            ["A timeout on every database call", "A slow query holding the sweep"],
            ["A run guard", "A run silently killed by the next scheduled one; instead it posts a partial summary and exits"],
          ]}
        />
      </Block>

      <Block kicker="Verdict and receipt" title="A picture, a status and a baseline become one row.">
        <p>
          The verdict weighs three inputs: the screenshot, read by vision; the page signals, meaning the portal’s status
          and the platform’s own reason text; and the baseline the detection layer expected. Screenshots go through the
          same capture path the workspace already uses, into S3.
        </p>
        <Code label="What a receipt holds, simplified">{`receipt
  looked wrong   the anomaly, against the store’s own baseline
  verdict        deactivated by the platform, paused by the operator, lost access,
                 genuinely quiet, could not determine, …
  evidence       cropped screenshot, portal status, the portal’s reason text
  scope          client, restaurant, store, platform
  do             one recommended action for a person
  confidence     high, medium or low
  key            one per store, problem and window`}</Code>
        <p>
          The status gives a candidate. Vision confirms it (a deactivated status and a “deactivated” banner: high
          confidence) or overturns it (an active status, but a “menu unpublished” notice). The baseline sets the bar: a
          store that’s quiet within its baseline and shows a clean portal is “genuinely quiet”, no action. When the three
          disagree, confidence drops and the case goes to a person instead of a guess.
        </p>
        <p>
          Unknown is a state, not a shrug. A timed-out browser, a half-loaded page or an unsure read is marked unknown,
          retries a bounded number of times, then becomes a “could not determine” receipt with whatever screenshot it
          captured. It never quietly vanishes, and never quietly becomes “fine”.
        </p>
      </Block>

      <Wide
        alt
        kicker="Crash safety"
        title="One problem, one receipt, however often it restarts."
        lead="Workers die: a scheduler replaces a run still going when the next one starts, a process runs out of memory, a deploy restarts mid-sweep. Two things must hold anyway: no ticket opened twice, and a killed sweep resumes where it stopped."
      >
        <div style={{ display: "grid", gap: 16 }}>
        <Code label="A sweep killed by a deploy, and resumed, simplified">{`key = (store, problem, window)   e.g. 30418 · had sales, no disputes · this week

a deploy kills the worker partway through the queue
  before it   done          receipts already sent
  at it       in progress   its browser died with the process
  after it    waiting

new process boots
  recover   a stale claim goes back to waiting
  claim     the rest; only one worker can win each item
  skip      everything done
  send      keyed on the receipt; a re-run of a finished one is a no-op`}</Code>
        <Code label="Claim and send, simplified pseudocode">{`claim(item):
  move item from waiting to claimed, only if it is still waiting
  if another worker got there first, leave it

send(receipt):
  store it under its key, unless that key already exists
  post the alert only when a new receipt went in`}</Code>
        </div>
        <p className="wide-note">
          If a worker dies after writing the receipt but before marking the item done, the resume pass re-runs the
          investigation, derives the same key, and the write changes nothing but the item’s status. The lesson, learned
          elsewhere in PrepProof’s fleet: <strong>dedupe the alert, not just the work.</strong>
        </p>
      </Wide>

      <Block kicker="Security and compliance" title="It can look. It can’t touch.">
        <DataTable
          head={["Risk", "Control"]}
          caption="Security controls"
          rows={[
            ["The agent changes a client’s store", "There is no code path that changes store state. It navigates and screenshots; people take client-facing action"],
            ["Reading the wrong client’s store", "Access is trusted only when the account is confirmed as the client’s; stores resolve through that restaurant’s mapping, never by store number"],
            ["Credentials leaking", "Kept in a secrets store; never logged, never written into a receipt or a trace"],
            ["Customer data in screenshots", "Cropped to the store-status region and banner; any order-detail panel is blurred; the order feed is never stored"],
            ["Screenshots kept too long", "A short rolling window, only while the receipt is open; private storage, internal access only; the receipt stores a link, not the image"],
            ["Too much database reach", "Least privilege: it reads what detection needs and writes only its own queue and receipts. It can’t touch disputes, mappings or products"],
            ["Tripping platform rate limits", "Every portal read goes through a shared scheduler that stays within each platform’s limits (below)"],
          ]}
        />
        <p>
          The rule for screenshots: capture the smallest region that proves the verdict, keep it only while the receipt is
          open, and never store a customer’s order feed. The blast radius of a confused agent is a bad receipt, never a
          client outage.
        </p>
      </Block>

      <Block alt kicker="Logging and monitoring" title="Every verdict is a trace you can open.">
        <p>
          The fleet writes service heartbeats and a structured event row for each monitoring step, so what a sweep did and
          when is answerable afterwards, not lost to stdout. Each investigation is one trace, keyed like its receipt:
        </p>
        <Code label="One investigation’s trace, simplified">{`key          30418 · had sales, no disputes · this week
baseline     152 orders · 0 cancellation disputes in 5 weeks · ≈8 expected
hypotheses   broken login, wrong mapping, paused, deactivated, menu, quiet
steps        find the covering login → confirm the account → read the status
             → cropped screenshot → vision read: “This store has been deactivated.”
verdict      deactivated by the platform · high confidence
cost         one vision call, its tokens and latency
receipt      sent once`}</Code>
        <ul className="plain-list">
          <li>
            <b>Receipts.</b> Posted to the Slack review queue and the review sheet, on insert only.
          </li>
          <li>
            <b>Stalled sweeps.</b> The sweep writes a heartbeat; a checker outside its process pages the on-call engineer
            when it goes stale. A sweep that silently stops produces nothing and complains about nothing, so the alarm can’t
            live inside it.
          </li>
          <li>
            <b>Waves.</b> Expired logins produce correct “lost access” verdicts, but dozens at once is one access problem,
            not dozens of store problems. Those roll up into one alert for the on-call engineer.
          </li>
          <li>
            <b>Dashboards.</b> Verdict mix over time, the false-positive trend, median cost and latency per verdict, and how
            often vision contradicts the portal status: the early sign that a portal changed its layout.
          </li>
        </ul>
      </Block>

      <Block kicker="Tokens and cost" title="Most stores never cost a token.">
        <p>
          The sweeps are plain code: queries, thresholds and API reads. A model is used in one place, the vision read, and at
          most once per investigation. Everything before it is a funnel that keeps it rare.
        </p>
        <DataTable
          head={["Lever", "Effect"]}
          caption="How cost is kept down and watched"
          rows={[
            ["The funnel", "Most stores are fine and are never investigated. Detection is SQL and code"],
            ["Status before browser", "A plain status read answers most questions with no browser and no model"],
            ["Scripted navigation", "Reaching the store page takes scripted steps that run in milliseconds and cost no tokens"],
            ["One vision call, one screen", "Only the screen that needs judgment goes to the model"],
            ["Cropped images", "Cropping to the status region for privacy also keeps the image small"],
            ["On probation", "If OCR plus rules matches the model on the gold set, the model is removed as unjustified cost"],
            ["Watched", "Cost and latency on every trace; median cost per verdict on the dashboard"],
            ["A cap per sweep (design)", "A ceiling on vision calls per sweep; past it, the remaining anomalies wait for the next cycle with their evidence so far"],
          ]}
        />
      </Block>

      <Wide
        alt
        kicker="Tests and evals"
        title="A gold set, and a metric that punishes crying wolf."
        lead="The gate that decides whether the vision read stays at all. A change that misses a target is blocked in CI."
      >
        <ol className="leaks leaks--4">
          <li className="leak">
            <p className="leak-n">01</p>
            <h3>A gold set of real captures</h3>
            <p>Screenshots with full anomaly context and the expected verdict, drawn from the real mix, with a large block of healthy, quiet stores.</p>
          </li>
          <li className="leak">
            <p className="leak-n">02</p>
            <h3>Resolution tests</h3>
            <p>The same store number under two brands. The resolver must find the mapped store or skip it, never guess from the number.</p>
          </li>
          <li className="leak">
            <p className="leak-n">03</p>
            <h3>A regression gate in CI</h3>
            <p>Any change that pushes healthy stores flagged as broken above the line is blocked, even if overall accuracy improves.</p>
          </li>
          <li className="leak">
            <p className="leak-n">04</p>
            <h3>A cheaper baseline to beat</h3>
            <p>OCR the banner, match the portal’s known status phrases, add the portal status. Vision has to beat that.</p>
          </li>
        </ol>
        <DataTable
          head={["Verdict class", "Gold-set source", "Primary metric", "Target"]}
          caption="Evaluation gates per verdict class"
          rows={[
            ["Deactivated by the platform", "Real deactivated-store captures", "Precision on money-losing causes", "≥ 0.95"],
            ["Paused by the operator", "Real paused-store captures with reason text", "Precision", "≥ 0.90"],
            ["Holiday hours", "Uber Eats hours captures", "Recall into “no action”", "≥ 0.95"],
            ["Lost login access", "Login-wall captures", "Recall", "≥ 0.95"],
            ["Menu unpublished, device offline", "Hand-collected", "Precision", "≥ 0.85, else route to a person"],
            ["Genuinely quiet", "Healthy portal captures", "Flagged as broken: the never-cry-wolf rate", "≤ 2%"],
          ]}
        />
        <p className="wide-note">
          <strong>The never-cry-wolf rate is the headline.</strong> It’s the share of healthy, quiet stores given a
          “broken” verdict, weighted above raw accuracy, because one noisy week trains the ops desk to ignore the agent.
        </p>
      </Wide>

      <Block kicker="One failure, and what changed" title="Quiet small stores, flooding a list built to be short.">
        <p>
          The failure mode: the “Missing coverage” tab only works while it’s short. Without a low-volume rule, it fills
          with small stores that do only a handful of disputes a month, for which a quiet fortnight is normal, not broken.
        </p>
        <p>
          What changed: stores below a minimum volume are left out of the coverage check. It’s one line of code, like every
          suppression above, and it’s what keeps the tab short enough that people still read it.
        </p>
        <Disclosure title="How I’d trace a wrong verdict">
          <ol className="transcript-list">
            <li>
              <b>Start from the complaint.</b> Suppose an associate reports a receipt saying store 7741 is deactivated, but
              they checked and it’s open and selling.
            </li>
            <li>
              <b>Open the trace for that key.</b> A deactivated status, a screenshot, a “deactivated” banner read by
              vision, high confidence. Internally consistent: the verdict matched its evidence.
            </li>
            <li>
              <b>Check the scope.</b> The receipt names the right client, but the screenshot, read closely, is a different
              brand’s store page. The evidence was about the wrong store.
            </li>
            <li>
              <b>Trace the resolution step.</b> Store numbers repeat across brands. Another client has an offboarded 7741,
              and the resolver matched the number before confirming the restaurant and mapping, a shortcut PrepProof’s
              live availability code already learned not to take.
            </li>
            <li>
              <b>Fix and lock it in.</b> A store resolves only through its mapping for that restaurant; an unresolved store
              is logged and skipped, never guessed. The pair joins the gold set as a resolution test, not a vision test.
              A wrong verdict isn’t always a wrong model.
            </li>
          </ol>
        </Disclosure>
      </Block>

      <Block alt kicker="On demand" title="Deeper detail.">
        <Disclosure title="Rate limits: thousands of stores, no tripped limits">
          <ul className="plain-list">
            <li>One fleet-wide gate caps how many logins are active at once.</li>
            <li>Each login paces its own requests and stays within each platform’s limits.</li>
            <li>A rate-limit reply retries a few times, honoring retry-after, then backs off with growing waits.</li>
            <li>Repeated access errors stop a login as a real access problem instead of retrying.</li>
          </ul>
        </Disclosure>
        <Disclosure title="Why plain code fails here">
          <DataTable
            head={["Problem", "Plain code", "What does it"]}
            caption="Where deterministic code breaks"
            rows={[
              ["Why a store is down, from the page", "The portal says “deactivated” in a dozen layouts, sometimes as an icon or inside a modal. A selector breaks the week the portal reskins", "Vision on the rendered page, backed by OCR plus rules, so a redesign degrades to the baseline instead of to silence"],
              ["Quiet or broken", "“No disputes this week” is true of a healthy quiet store and a dead one", "The baseline raises the suspicion; the portal read settles it"],
              ["Reaching the right store", "Hardcoded paths rot, store numbers collide across brands, access goes stale mid-walk", "A resolver keyed on restaurant, platform and mapped store, an access check that confirms the account, and guards that turn a stall into a verdict"],
              ["A receipt someone can act on", "“down: true” isn’t actionable or auditable", "A structured verdict with the screenshot, portal status, baseline, action and confidence"],
            ]}
          />
        </Disclosure>
        <Disclosure title="The same loop on AWS">
          <DataTable
            head={["Concern", "As built", "On AWS"]}
            caption="The system mapped onto AWS managed services"
            rows={[
              ["Vision verdict", "A vision model call", "Bedrock, a vision-capable model; still on probation against OCR plus rules"],
              ["Browser worker", "A managed browser runtime", "ECS or Fargate tasks running the browser; capped by the rate-limit scheduler, not by task count"],
              ["Cheap availability read", "A plain status read in Node", "Lambda behind the schedule, no browser"],
              ["Screenshot trail", "S3", "S3 with lifecycle expiry: short retention is a storage rule, not app code. Private, encrypted, internal-only"],
              ["Schedule", "A cron scheduler, 15-minute and weekly", "EventBridge Scheduler plus a concurrency lock, instead of killing the overrun"],
              ["Crash-safe orchestration", "A Postgres work queue, conditional claim, boot recovery", "The same Postgres pattern lifted as is; Step Functions only if the orchestration outgrows it"],
              ["Credentials", "A secrets store", "Secrets Manager"],
              ["Detection store", "Postgres", "RDS or Aurora Postgres"],
              ["Traces", "LangSmith or OpenTelemetry", "OpenTelemetry into CloudWatch and X-Ray, or LangSmith"],
              ["Stalled-sweep alarm", "Heartbeat and an out-of-process checker", "An EventBridge rule on a heartbeat metric, or pg_cron on RDS; either way outside the sweep"],
            ]}
          />
        </Disclosure>
        <Disclosure title="Failure modes it’s built around">
          <ul className="plain-list">
            <li>
              <b>Portal redesigns</b> can break vision reads. The OCR-plus-rules backstop and the contradiction rate on the
              dashboard flag the drift before it becomes silent rot.
            </li>
            <li>
              <b>Expired logins</b> produce correct “lost access” verdicts, but a wave means one access problem. The roll-up
              exists so it reads as one problem, not dozens of tickets.
            </li>
            <li>
              <b>Ambiguous pages</b> go to a person with the screenshot. A “could not determine” receipt with a picture is
              useful; a confident wrong one is poison.
            </li>
          </ul>
        </Disclosure>
      </Block>

      <Block kicker="What would prove me wrong" title="Conditions, stated on purpose.">
        <ul className="plain-list">
          <li>
            <b>Vision stays only if it beats OCR plus rules.</b> If the cheaper baseline matches the model on precision and
            the never-cry-wolf rate on the gold set, the model goes, as unjustified cost and latency.
          </li>
          <li>
            <b>Nothing ships that makes it noisier.</b> If a change pushes healthy stores flagged as broken above 2% on the
            gold set, it doesn’t merge, whatever it does for accuracy.
          </li>
          <li>
            <b>Dollar claims wait for a control.</b> Disputes recovered because a store was caught early get measured
            against a control before a dollar figure goes in front of a client.
          </li>
          <li>
            <b>The hours stay estimates</b> until a logged time study measures attended minutes per flagged store.
          </li>
        </ul>
        <p>
          What I learned: the receipt is the product, not the detection and not the browser. An associate doesn’t want to be
          told a store is broken. They want the proof, the cause and the one thing to do, so completely that acting on it
          takes less time than doubting it.
        </p>
      </Block>
    </>
  );
}

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  return (
    <CaseShell
      short={meta.short}
      status="production"
      accent={[meta.c1, meta.c2]}
      initialView={sp.view === "technical" ? "technical" : "business"}
      hero={
        <CaseHero
          meta={meta}
          title="Fleet health agent"
          lead="Every Monday a sweep reads each client store’s sales and disputes against that store’s own history, and every 15 minutes another reads its live status. When a store looks wrong, an agent opens the merchant portal through the client’s existing, authorized login, reads a screenshot and hands the team a receipt: the proof, the cause and one thing to do. It never touches the store."
          labels={["production", "measured-prod"]}
          facts={[
            ["Runs today", "A weekly health sweep, a 15-minute availability sweep and an agent that investigates what they flag"],
            ["Measured", "A review tab that normally holds 2 to 5 stores a week"],
            ["Every receipt has", "The screenshot, the portal status, the cause, one recommended action and a confidence"],
            ["Runs on", "Node and TypeScript, Postgres, S3, a managed browser, a vision model, Slack"],
          ]}
        />
      }
      business={<Business />}
      technical={<Technical />}
      after={
        <>
          <Invite subject="Fleet health: a monitoring workflow" />
          <NextCase current={meta.slug} />
        </>
      }
    />
  );
}
