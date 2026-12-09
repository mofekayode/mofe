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
    fix: "comparing each week with the store’s 8-week median, with a minimum size so small stores can’t trip it.",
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
                weeks but no cancellation disputes in five. About eight were expected at its own rate: under a 1-in-400
                chance of being luck.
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
                <b>Open the portal as the right login.</b> The covering login’s saved session, in its own Chrome profile
                on its usual IP, with no new sign-in. The account email is confirmed before anything is read.
              </li>
              <li>
                <b>Look at the store.</b> One cropped screenshot. A vision model reads a red banner, “This store has been
                deactivated.” The stores API returns status 4, DEACTIVATED.
              </li>
              <li>
                <b>Weigh the evidence.</b> Banner, status code and no “paused until” timer: deactivated by DoorDash, high
                confidence. Not a quiet store, and not a broken login, since the portal loaded under our own session.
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
            ["Weekly health sweep", "Every Monday, reads every store’s sales and disputes against its own last eight weeks and lists the ones that look wrong, with the reason", "Code"],
            ["Availability sweep", "Every 15 minutes, reads each store’s live status from the apps with saved sessions and no browser", "Code"],
            ["Investigator", "Takes each flagged store, opens the portal as the right login, weighs the evidence and writes one receipt", "One agent loop"],
            ["Browser layer", "Real Chrome profiles, one per client, each on its own IP and kept signed in, driven by scripted steps", "Code"],
            ["Vision read", "Reads the one screenshot that needs judgment", "A model, at most once per store"],
            ["Ops desk", "Reads the receipt and acts: tells the operator, re-authorizes a login, maps a store", "People"],
            ["On-call engineer", "Gets paged when a sweep stalls", "People"],
          ]}
        />
        <p>
          Three rules hold throughout. The agent never logs in during an investigation, never changes anything on a store,
          and never sends an alert without a screenshot. A wrong receipt costs a person a glance. A wrong action could take a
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
            ["Every store looks down early Monday", "The weekend’s data hasn’t finished loading", "Drop checks wait until the week has at least 80% of a normal week’s rows"],
            ["A small store goes quiet", "At 1 to 5 disputes a month, a quiet fortnight is normal", "Stores that small are left out of the coverage check"],
            ["Fresh sales, no disputes yet", "DoorDash’s money reports trail orders by 1 to 2 days", "Late is told apart from missing"],
            ["Deactivated overnight", "DoorDash switched off delivery for the whole area", "Its reason text is recognized and not flagged"],
            ["A store stopped reporting", "We stopped working it on purpose", "Offboarded stores are left out of every check"],
          ]}
        />
        <p>
          <StatusLabel kind="measured-prod" /> Before the small-store rule, 56 stores landed on a review tab that normally
          gets 2 to 5 a week.
        </p>
        <p>
          The agent adds one more bar. Before it calls a store broken, it needs positive proof: a banner, a status code, a
          login wall. No proof means “genuinely quiet, no action”, never “unknown, please check”.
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
        lead="Detection is plain code on a schedule. Each anomaly it flags goes to a single agent loop that looks, reasons, judges and writes a receipt, on the same saved sessions, pinned IPs, screenshot path and rate-limit scheduler the rest of PrepProof runs on."
      >
        <Code label="The scheduled investigator">{`weekly health sweep (Mondays)       availability sweep (every 15 min)
  dispute_data + sales CSVs in S3     saved cookies → stores API, no browser
  8 signals, two-sided floors         status 3 paused · 4 deactivated
          │                                      │
          └──────────────────┬───────────────────┘
                             ▼
filters ── ingest guard · low volume · settlement lag · area shutdown · offboarded
        │  anything inside its baseline is dropped as a quiet store
        ▼
work table ── key (store, anomaly, window)
        │     pending → claimed → investigating → done | unknown | error
        ▼
hypothesize ── rank: broken login · wrong mapping · paused · deactivated ·
        │      menu unpublished · device offline · genuinely quiet
        ▼
act ── covering login → saved session → stores API status code;
    │  headed Chrome on the login’s own proxy IP for the rendered page.
    │  Never logs in.
    ▼
see ── one cropped screenshot → vision read (banner, hours, menu, login wall)
    ▼
conclude ── screenshot + status code + baseline → verdict, cause, confidence
    ▼
receipt ── upsert on the key → Slack review queue + sheet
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
          caption="Detection signals and thresholds"
          rows={[
            ["Had sales, no disputes", <code key="s">v2.dispute_data + sales CSVs in S3</code>, "Zero for 2 weeks, and improbable: 6+ expected since the last one at the store’s prior 8-week rate (under 1 in 400), or none for 8+ weeks", "A small store can have a slow fortnight. Silence that’s improbable against its own history can’t be explained that way"],
            ["Never had disputes", "Same", "No sales in 2 weeks and no disputes in 8+", "Tells a dormant store from one selling in the dark"],
            ["Volume drop", "This week vs 8-week median", "Down 30%, with an absolute floor of 5", "5 to 3 is a 40% drop and means nothing. The median keeps one huge week from skewing the baseline"],
            ["Recovery-dollar drop", "Same", "Down 40%, with a floor of $500", "The same two-sided logic, in dollars"],
            ["Win-rate drop", "Same", "Down 15 points, with at least 20 adjudicated", "A two-dispute week can’t swing the rate"],
            ["Paused or deactivated", "Merchant stores API, every 15 minutes", "Status 3 or status 4", "Direct platform truth"],
            ["Cross-platform gap", <span key="g">DoorDash sweep vs Uber Eats <code>getStores</code></span>, "Live on one, off on the other", "Uber Eats sends no store-down email; this is the only way to see it"],
            ["Unmapped but selling", <span key="u">Sales CSV vs <code>store_name_mapping</code></span>, "A store ID in sales with no mapping row", "Pure lost coverage"],
          ]}
        />
        <p className="wide-note">
          The 1-in-400 bar is a Poisson tail: if disputes arrive at the store’s own rate, the chance of none when six were
          expected is e⁻⁶, about 1 in 403.
        </p>
      </Wide>

      <Block kicker="False-positive suppression" title="The suppressions are the real engineering.">
        <ul className="plain-list">
          <li>
            <b>Ingest guard.</b> The drop checks are skipped while this week’s fleet-wide row count is under 80% of a
            median week. Before the weekend ingest finishes, every store looks like a drop.
          </li>
          <li>
            <b>Low-volume exclusion.</b> Stores doing 1 to 5 disputes a month are left out of the coverage check.
          </li>
          <li>
            <b>Settlement lag.</b> DoorDash’s financial reports trail order date by 1 to 2 days, so fresh sales show zero
            disputes even on a perfect scrape. The check splits “present in prior weeks” (lag) from “absent from scope
            entirely” (a real bug).
          </li>
          <li>
            <b>Area shutdown.</b> Status 4 with the reason “Starting point killed” means DoorDash switched off delivery for a
            whole area overnight. The store is fine and nobody can reactivate it, so a literal regex keeps it off the list.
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
            find positive evidence (a banner, a status code, a wall) before it returns “broken”. No evidence returns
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
          So the browser is a managed, headed runtime, expanded: known flows (open the portal, resolve the store, reach its
          page) are content-script steps against stable selectors and the portal’s own API calls, the same layer that
          already handles logins, report downloads, cookie refresh and recon. Vision gets one job: reading an unfamiliar
          portal state to produce the verdict.
        </p>
        <p>
          <strong>Rule: reason with vision only on the unknown screen. Everything scripted stays deterministic and fast.</strong>
        </p>
      </Block>

      <Block alt kicker="Decision 03" title="The status code proposes. The picture disposes.">
        <p>
          The stores API returns a status code cheaply, and the agent always fetches it. But a code says “deactivated”. It
          can’t say whether the operator paused for a POS outage or DoorDash switched off a whole area overnight, and it
          can’t see an unpublished menu or a login wall at all.
        </p>
        <p>
          <strong>Rule: a verdict a person will see and act on needs a screenshot.</strong>
        </p>
      </Block>

      <Block kicker="Decision 04" title="Reuse the session. Never log in.">
        <p>
          A forced log-out and log-in proves identity, but it wears down the session’s standing with the platform and often
          triggers a 2FA challenge that stalls the investigation. PrepProof’s recon gate learned this the hard way. The
          tradeoff is that a reused session can be stale.
        </p>
        <p>
          <strong>
            Rule: the agent reuses the stored session and treats a login wall as a verdict, “lost access, re-auth needed”,
            never as a reason to log in. Re-auth is a separate flow a person starts.
          </strong>
        </p>
      </Block>

      <Block alt kicker="Browser layer" title="A real session, reused, on its own IP.">
        <p>
          DoorDash binds device attestation (<code>dd-att-key</code>) and Cloudflare clearance to a real browser, so a bare
          server can’t get in. PrepProof runs real ones: a Manifest V3 extension works inside a Chrome for Testing profile,
          one per client, each pinned to its own proxy IP and never logged out. A content script runs in every
          merchant-portal page, with a main-world script for the few reads that need page context, like captured
          attestation headers.
        </p>
        <p>
          For the cheap read there’s no browser at all: Node replays the login’s stored cookies against the merchant stores
          API, which is how the 15-minute sweep works. The headed session is only for pages that must be rendered: a banner,
          a menu state, a device-offline notice.
        </p>
        <p>
          Before any portal action, the login gate asks two questions: am I signed in, and as which client? The second one
          bit us. A content-script hiccup used to report “not signed in” while a stale session for a different account was
          live, so a read could land on the wrong restaurant. Now a session is trusted only when the account email is
          positively confirmed, and an unconfirmed account is itself a verdict: could not confirm access.
        </p>
        <DataTable
          head={["Guard", "What it stopped"]}
          caption="Reliability guards, each added after a production freeze"
          rows={[
            ["30-second fetch timeout, armed until the body is fully read", "A reply that started, then stalled, used to hang forever"],
            ["Hard cap on pagination", "A response that kept claiming “more” froze a whole run on one login"],
            ["90-second budget per login", "One stuck login freezing the fleet"],
            ["20-second timeout on every database call", "A slow query holding the sweep"],
            ["12-minute run guard", "A run silently killed by the next scheduled one; now it posts a partial summary and exits"],
          ]}
        />
      </Block>

      <Block kicker="Verdict and receipt" title="A picture, a code and a baseline become one row.">
        <p>
          The verdict weighs three inputs: the screenshot, read by vision; the page signals, meaning the status code and
          DoorDash’s own reason text (“Store marked paused by merchant: POS Integration”); and the baseline the detection
          layer expected. Screenshots go through the same capture path the workspace already uses, into S3.
        </p>
        <Code label="Receipt">{`Receipt {
  anomaly:   had_sales_no_disputes | volume_drop | store_down |
             cross_platform_gap | unmapped_selling | …
  verdict:   deactivated_by_platform | paused_by_operator | holiday_hours |
             lost_login_access | menu_unpublished | device_offline |
             genuinely_quiet | could_not_determine
  cause_detail:  text from the portal: banner, “paused until” time, reason code
  scope:     { client, restaurant, location_id, store_id, platform, login_email }
  evidence:  { screenshot_s3_url, api_status_code, api_reason_text, baseline_summary }
  recommended_action:
             operator must reactivate | refresh cookies / re-auth |
             map store to <restaurant> | none, within normal | human review
  confidence:  high | medium | low
  emitted_at, idempotency_key
}`}</Code>
        <p>
          The code gives a candidate. Vision confirms it (status 4 and a “deactivated” banner: high confidence) or overturns
          it (status 1, active, but a “menu unpublished” notice). The baseline sets the bar: a store that’s quiet within its
          baseline and shows a clean portal gets <code>genuinely_quiet</code>, no action. When the three disagree,
          confidence drops and the case goes to a person instead of a guess.
        </p>
        <p>
          Unknown is a state, not a shrug. A timed-out browser, a half-loaded page or an unsure read goes to{" "}
          <code>unknown</code>, retries a bounded number of times, then becomes a <code>could_not_determine</code> receipt
          with whatever screenshot it captured. It never quietly vanishes, and never quietly becomes “fine”.
        </p>
      </Block>

      <Wide
        alt
        kicker="Crash safety"
        title="One problem, one receipt, however often it restarts."
        lead="Workers die: the scheduler’s replace policy kills a run still going when the next one starts, a process runs out of memory, a deploy restarts mid-sweep. Two things must hold anyway: no ticket opened twice, and a killed sweep resumes where it stopped."
      >
        <div style={{ display: "grid", gap: 16 }}>
        <Code label="A sweep killed by a deploy, and resumed">{`key = (store_id, anomaly_type, detection_window)
      e.g. store 30418 · had_sales_no_disputes · window ending 2026-12-07

work table: pending → claimed → investigating → done | unknown | error

900 anomalies; a deploy kills the worker at #400
  1–399    done            receipts already emitted
  400      investigating   its browser session died with the process
  401–900  pending

new process boots
  recover  claimed | investigating with a stale claim → pending   (#400)
  claim    400–900; a conditional update, so racing workers can’t both win
  skip     1–399: done
  emit     keyed upsert; a re-run of a finished receipt is a no-op`}</Code>
        <Code label="Claim and emit, simplified">{`-- claim: only one worker can move a row out of 'pending'
UPDATE investigations
   SET status = 'claimed', claimed_at = now()
 WHERE key = $1 AND status = 'pending'
RETURNING key;

-- emit: unique constraint on the key; the alert fires on insert only
INSERT INTO receipts (idempotency_key, verdict, confidence, evidence, …)
VALUES (…)
ON CONFLICT (idempotency_key) DO NOTHING
RETURNING id;   -- no row back: already emitted, so no second Slack post`}</Code>
        </div>
        <p className="wide-note">
          If a worker dies after writing the receipt but before marking the row done, the resume pass re-runs the
          investigation, derives the same key, and the upsert changes nothing but the row’s status. The lesson, learned
          elsewhere in PrepProof’s fleet: <strong>dedupe the alert, not just the work.</strong>
        </p>
      </Wide>

      <Block kicker="Security and compliance" title="It can look. It can’t touch.">
        <DataTable
          head={["Risk", "Control"]}
          caption="Security controls"
          rows={[
            ["The agent changes a client’s store", "There is no code path that changes store state. It navigates and screenshots; people take client-facing action"],
            ["Reading the wrong client’s store", "A session is trusted only when the account email is confirmed; stores resolve through that restaurant’s mapping, never by store number"],
            ["Cookies or passwords leaking", "Read only from the vault and the cookie tables; never logged, never written into a receipt or a trace"],
            ["Customer data in screenshots", "Cropped to the store-status region and banner; any order-detail panel is blurred; the order feed is never stored"],
            ["Screenshots kept too long", "A rolling window of days, only while the receipt is open; private bucket, internal access only; the receipt stores a link, not the image"],
            ["Too much database reach", "Its role reads the detection tables and in-scope cookie tables, and writes only the work table and receipts. It can’t touch disputes, mappings or products"],
            ["Tripping platform rate limits", "Every portal read goes through the shared rate-limit scheduler (below)"],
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
        <Code label="One investigation’s trace, shape only">{`{
  "key": ["30418", "had_sales_no_disputes", "2026-12-07"],
  "baseline": { "orders_2w": 152, "cancellations_5w": 0, "expected": 8 },
  "hypotheses": ["broken_login", "wrong_mapping", "paused",
                 "deactivated", "menu_unpublished", "genuinely_quiet"],
  "steps": [
    { "step": "resolve",    "via": "login_locations",  "result": "covering login" },
    { "step": "login_gate", "result": "account email confirmed" },
    { "step": "stores_api", "status": 4, "reason": "DEACTIVATED" },
    { "step": "screenshot", "region": "store status", "url": "s3://<private>/…" },
    { "step": "vision",     "read": "This store has been deactivated." }
  ],
  "verdict": "deactivated_by_platform",
  "confidence": "high",
  "cost": { "vision_calls": 1, "tokens": "<n>", "latency_ms": "<n>" },
  "receipt": "inserted"
}`}</Code>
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
            <b>Waves.</b> Dead cookies produce correct “lost access” verdicts, but 40 at once is a cookie problem, not 40
            store problems. Those roll up into one alert for the on-call engineer.
          </li>
          <li>
            <b>Dashboards.</b> Verdict mix over time, the false-positive trend, median cost and latency per verdict, and how
            often vision contradicts the status code: the early sign that a portal changed its layout.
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
            ["API before browser", "The saved-session API read answers most questions with no browser and no model"],
            ["Scripted navigation", "Reaching the store page takes content-script steps that run in milliseconds and cost no tokens"],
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
            <p>OCR the banner, match “deactivated”, “paused until” and “temporarily closed”, add the status code. Vision has to beat that.</p>
          </li>
        </ol>
        <DataTable
          head={["Verdict class", "Gold-set source", "Primary metric", "Target"]}
          caption="Evaluation gates per verdict class"
          rows={[
            [<code key="1">deactivated_by_platform</code>, "Real status-4 captures", "Precision on money-losing causes", "≥ 0.95"],
            [<code key="2">paused_by_operator</code>, "Real status-3 captures with reason text", "Precision", "≥ 0.90"],
            [<code key="3">holiday_hours</code>, "Uber Eats learned-hours captures", "Recall into “no action”", "≥ 0.95"],
            [<code key="4">lost_login_access</code>, "Login-wall captures", "Recall", "≥ 0.95"],
            [<code key="5">menu_unpublished, device_offline</code>, "Hand-collected", "Precision", "≥ 0.85, else route to a person"],
            [<code key="6">genuinely_quiet</code>, "Healthy portal captures", "Flagged as broken: the never-cry-wolf rate", "≤ 2%"],
          ]}
        />
        <p className="wide-note">
          <strong>The never-cry-wolf rate is the headline.</strong> It’s the share of healthy, quiet stores given a
          “broken” verdict, weighted above raw accuracy, because one noisy week trains the ops desk to ignore the agent.
        </p>
      </Wide>

      <Block kicker="One failure, and what changed" title="56 stores on a list built for five.">
        <p>
          <StatusLabel kind="measured-prod" /> The “Missing coverage” tab normally gets 2 to 5 stores a week. When the
          low-volume rule was missing, 56 landed on it: stores doing 1 to 5 disputes a month, for which a quiet fortnight is
          normal, not broken.
        </p>
        <p>
          What changed: stores that small are left out of the coverage check. It’s one line of code, like every suppression
          above, and it’s what keeps the tab short enough that people still read it.
        </p>
        <Disclosure title="How I’d trace a wrong verdict">
          <ol className="transcript-list">
            <li>
              <b>Start from the complaint.</b> Suppose an associate reports a receipt saying store 7741 is deactivated, but
              they checked and it’s open and selling.
            </li>
            <li>
              <b>Open the trace for that key.</b> Status 4, a screenshot, a “deactivated” banner read by vision, high
              confidence. Internally consistent: the verdict matched its evidence.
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
            <li>One fleet-wide gate: at most five logins active at once, one per proxy IP.</li>
            <li>Per login, a random 600 to 1,500 ms between requests, and a 3 to 8 second pause every 20 to 40, so the traffic doesn’t tick like a metronome.</li>
            <li>Each login keeps its usual IP; logins sharing an IP wait at least 5 seconds apart. Concurrency comes from spreading over the pool.</li>
            <li>A 429 retries a few times, honoring retry-after. After three in a row on one login, one test call from a different login on the same IP tells a login limit (that login backs off 2, 4, 8, 16, 30 minutes) from an IP limit (every login on that IP waits; other IPs carry on).</li>
            <li>A login spanning several business IDs that gets a 403 falls back to one business at a time; three 403s in a row stop it as a real access problem instead of retrying into a ban.</li>
          </ul>
        </Disclosure>
        <Disclosure title="Why plain code fails here">
          <DataTable
            head={["Problem", "Plain code", "What does it"]}
            caption="Where deterministic code breaks"
            rows={[
              ["Why a store is down, from the page", "The portal says “deactivated” in a dozen layouts, sometimes as an icon or inside a modal. A selector breaks the week the portal reskins", "Vision on the rendered page, backed by OCR plus rules, so a redesign degrades to the baseline instead of to silence"],
              ["Quiet or broken", "“No disputes this week” is true of a healthy quiet store and a dead one", "The baseline raises the suspicion; the portal read settles it"],
              ["Reaching the right store", "Hardcoded paths rot, store numbers collide across brands, sessions go stale mid-walk", "A resolver keyed on restaurant, platform and mapped store ID, a login gate that confirms the account, and guards that turn a stall into a verdict"],
              ["A receipt someone can act on", "“down: true” isn’t actionable or auditable", "A structured verdict with the screenshot, status code, baseline, action and confidence"],
            ]}
          />
        </Disclosure>
        <Disclosure title="The same loop on AWS">
          <DataTable
            head={["Concern", "On Sevalla and Supabase", "On AWS"]}
            caption="The system mapped onto AWS managed services"
            rows={[
              ["Vision verdict", "A vision model call", "Bedrock, a vision-capable model; still on probation against OCR plus rules"],
              ["Headed Chrome worker", "Chrome for Testing and the extension", "ECS or Fargate tasks running headed Chrome; capped by the rate-limit scheduler, not by task count"],
              ["Cheap availability read", "Node fetch with stored cookies", "Lambda behind the schedule, no browser"],
              ["Screenshot trail", "S3", "S3 with lifecycle expiry: short retention is a bucket rule, not app code. Private, encrypted, internal-only"],
              ["Schedule", "Sevalla cron, 15-minute and weekly", "EventBridge Scheduler plus a concurrency lock, instead of killing the overrun"],
              ["Crash-safe orchestration", "Postgres work table, conditional claim, boot recovery", "The same Postgres pattern lifted as is; Step Functions only if the orchestration outgrows it"],
              ["Credentials", "Vault and cookie tables", "Secrets Manager for credentials; cookies stay in the row store"],
              ["Detection store", "Supabase Postgres", "RDS or Aurora Postgres"],
              ["Traces", "LangSmith or OpenTelemetry", "OpenTelemetry into CloudWatch and X-Ray, or LangSmith"],
              ["Stalled-sweep alarm", "Heartbeat and an out-of-process checker", "An EventBridge rule on a heartbeat metric, or pg_cron on RDS; either way outside the sweep"],
            ]}
          />
        </Disclosure>
        <Disclosure title="What will still break">
          <ul className="plain-list">
            <li>
              <b>Portal redesigns</b> will break vision reads. The OCR-plus-rules backstop and the contradiction rate on the
              dashboard flag the drift before it becomes silent rot.
            </li>
            <li>
              <b>Dead cookies</b> produce correct “lost access” verdicts, but a wave means a fleet cookie problem. The roll-up
              exists so it reads as one problem, not forty tickets.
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
          lead="Every Monday a sweep reads each client store’s sales and disputes against that store’s own history, and every 15 minutes another reads its live status. When a store looks wrong, an agent opens the merchant portal with the saved session, reads a screenshot and hands the team a receipt: the proof, the cause and one thing to do. It never touches the store."
          labels={["production", "measured-prod"]}
          facts={[
            ["Runs today", "A weekly health sweep, a 15-minute availability sweep and an agent that investigates what they flag"],
            ["Measured", "A review tab that normally holds 2 to 5 stores a week; a missing filter once put 56 there"],
            ["Every receipt has", "The screenshot, the status code, the cause, one recommended action and a confidence"],
            ["Runs on", "Node and TypeScript on Sevalla, Supabase Postgres, S3, Chrome for Testing with PrepProof’s extension, a vision model, Slack"],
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
