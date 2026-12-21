import type { Metadata } from "next";
import { caseBySlug } from "@/lib/site";
import { caseMetadata } from "@/lib/caseMetadata";
import { CaseShell } from "@/components/case/CaseShell";
import { Block, CaseHero, Code, DataTable, Invite, NextCase, Wide } from "@/components/case/CaseParts";
import { PortfolioRun } from "@/components/case/PortfolioRun";
import { StatusLabel } from "@/components/case/StatusLabel";
import { Disclosure } from "@/components/motion/Disclosure";

const meta = caseBySlug("portfolio-health");

export const metadata: Metadata = caseMetadata(meta, `${meta.headline} In production: scheduled sweeps, a read-only browser investigator, a vision read and a receipt with a screenshot.`);

const LEAKS = [
  {
    t: "A login quietly lost one home",
    leak: "One login covers many homes. When it loses just one, say an owner moves the listing to their own account or removes the team as co-host, the rest keep reporting, so the login never looks broken.",
    fix: "a per-home check: the home has stays on the team’s calendar but never shows up in its login’s payout report.",
  },
  {
    t: "Live on Site A, off on Site B",
    leak: "Site B sends no listing-down email. Its only signal is a phone notification in Site B’s host app that nobody on the ops desk sees.",
    fix: "reading Site B’s status directly and lining it up against Site A.",
  },
  {
    t: "Snoozed or deactivated, and nobody told us",
    leak: "Owners snooze and deactivate their own listings all the time and rarely mention it.",
    fix: "the 15-minute sweep reading every listing’s status, before the owner would think to say.",
  },
  {
    t: "Missing from a report, actually live",
    leak: "A home drops out of a scraped report but is listed and booking. “We lost a live home” and “the home left” need opposite actions.",
    fix: "the agent reading the live listing list in the host dashboard before it concludes anything.",
  },
  {
    t: "Booking, but never linked",
    leak: "A listing in the bookings report with no link to a home takes guests, but its payouts never reach an owner statement and none of its damage claims are filed.",
    fix: "matching every listing in bookings against the home links. They surface as new homes to set up.",
  },
  {
    t: "A slow slide",
    leak: "Bookings, payouts or the claim win rate fall well below the home’s own normal, without ever hitting zero.",
    fix: "comparing each week with the home’s own recent median, with a minimum size so small homes can’t trip it.",
  },
];

function Business() {
  return (
    <>
      <Block kicker="The problem" title="A broken listing doesn’t throw an error. It goes quiet.">
        <p className="big">
          The rental manager runs short-term rental homes for their owners and lists every home on several booking sites.
          It earns when guests book, pays owners from the sites’ payouts and files damage claims when a stay goes wrong.
          All of that only works while each home stays bookable and its reports keep flowing out of the host dashboards,
          week after week.
        </p>
        <p>
          When a home breaks, nothing alarms. The login that covers it loses access. The listing gets linked to the wrong
          home. A site deactivates it and the owner never tells us. A calendar sync stops and every night shows as
          blocked. A new home starts taking bookings but was never linked. The listing still looks fine, and the money
          stops coming in, for weeks, until someone happens to notice an owner statement that looks low.
        </p>
        <p>
          Finding those homes used to mean reading a weekly spreadsheet, eyeballing each home’s bookings, then logging into
          host dashboards one at a time to see what went wrong. That last part was the slow, expensive step, and the
          easiest to put off.
        </p>
        <p>
          <strong>
            Now scheduled sweeps do the noticing, and an agent does the dashboard visit. The team gets a receipt with the
            proof and one thing to do.
          </strong>
        </p>
      </Block>

      <Wide
        id="run"
        kicker="One home"
        title="Home 6034 was listed on Site B. Nobody booked it for three weeks."
        lead="Step through one home the Monday sweep flagged, from the signal to the receipt. At the end, you’re the associate who picks it up."
        labels={["production"]}
      >
        <PortfolioRun />
        <div className="transcript">
          <Disclosure title="Text version of this run">
            <ol className="transcript-list">
              <li>
                <b>Read every home.</b> The Monday sweep finds that home 6034, which usually takes about two new bookings a
                week on Site B, has had none in three weeks. About six were expected at its own rate: far too unlikely to be
                luck. Similar homes nearby kept booking on Site B, so it isn’t the season.
              </li>
              <li>
                <b>Rule out false alarms.</b> The week’s data has landed, the home isn’t small, three weeks isn’t reporting
                lag and it wasn’t offboarded. It lands on the “Gone quiet” tab and joins the investigation queue.
              </li>
              <li>
                <b>Rank what could cause it.</b> A lost login, a wrong link, snoozed, deactivated, a broken calendar sync or
                a genuinely quiet home. The database can’t tell them apart; the host dashboard can.
              </li>
              <li>
                <b>Open the dashboard as the right login.</b> The agent reads Site B’s host dashboard through the existing,
                authorized login that covers the home, and never signs in for itself. The account is confirmed as the one
                that holds this owner’s listing before anything is read.
              </li>
              <li>
                <b>Look at the listing.</b> One cropped screenshot. A vision model reads a red banner, “Calendar sync
                stopped 3 weeks ago,” over a calendar with every night blocked. The dashboard’s own status says Listed, as
                the 15-minute sweep has seen all along.
              </li>
              <li>
                <b>Weigh the evidence.</b> Banner, blocked calendar and a Listed status: calendar sync broken on Site B,
                high confidence. Not a quiet home, not a lost login, and not a snooze or a deactivation, since the listing
                is up and simply can’t be booked.
              </li>
              <li>
                <b>Hand the team a receipt.</b> One receipt in the Slack review queue and the review sheet, with the
                screenshot and the action: reconnect the Site B calendar sync. A person takes it and acts. The agent never
                touches the listing.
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
            ["Weekly health sweep", "Every Monday, reads every home’s bookings, payouts and claims against its own recent history and lists the ones that look wrong, with the reason", "Code"],
            ["Availability sweep", "Every 15 minutes, reads each listing’s live status through existing, authorized logins, with no browser", "Code"],
            ["Investigator", "Takes each flagged home, opens the host dashboard as the right login, weighs the evidence and writes one receipt", "One agent loop"],
            ["Browser layer", "A managed, read-only browser that opens the host dashboard through the existing, authorized login, driven by scripted steps", "Code"],
            ["Vision read", "Reads the one screenshot that needs judgment", "A model, at most once per home"],
            ["Ops desk", "Reads the receipt and acts: reconnects a sync, re-authorizes a login, links a home, tells the owner", "People"],
            ["On-call engineer", "Gets paged when a sweep stalls", "People"],
          ]}
        />
        <p>
          Three rules hold throughout. The agent only uses access a person already set up, never changes anything on a
          listing, and never sends an alert without a screenshot. A wrong receipt costs a person a glance. A wrong action
          could take an owner’s home offline.
        </p>
      </Block>

      <Block alt kicker="How it knows it’s real" title="Quiet is the default. Broken has to be proven.">
        <p>
          The expensive mistake isn’t missing a broken listing once. It’s crying wolf: a team that learns the list is noisy
          stops reading it, and then nothing gets caught. So a home has to clear two bars before anyone sees it: a drop
          measured against its own history, and a minimum size so small numbers can’t trip it. Then it has to get past
          these:
        </p>
        <DataTable
          head={["Looks broken", "What’s really happening", "How the sweep tells"]}
          caption="False alarms the sweep filters out"
          rows={[
            ["Every home looks down early Monday", "The weekend’s data hasn’t finished loading", "Drop checks wait until the week’s data looks as complete as a normal week’s"],
            ["A small home goes quiet", "At a handful of bookings a month, a quiet fortnight is normal", "Homes below a minimum volume are left out of the quiet-home check"],
            ["Fresh stays, no payouts yet", "The site’s payout reports trail stays by a few days", "Late is told apart from missing"],
            ["Deactivated overnight", "Site B switched off listings for the whole area", "Its reason text is recognized and not flagged"],
            ["A home stopped reporting", "We stopped managing it on purpose", "Offboarded homes are left out of every check"],
          ]}
        />
        <p>
          <StatusLabel kind="measured-prod" /> The review tab normally gets 2 to 5 homes a week. Without the small-home
          rule, small homes that are simply quiet flood it.
        </p>
        <p>
          The agent adds one more bar. Before it calls a home broken, it needs positive proof: a banner, a dashboard
          status, a login wall. No proof means “genuinely quiet, no action”, never “unknown, please check”.
        </p>
      </Block>

      <Wide kicker="What it catches" title="Six ways a home stops earning without saying so." lead="Each one is a real shape the sweeps catch. The agent’s dashboard visit turns the catch into a closed case.">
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

      <Block kicker="Whose day gets better" title="The team reads a receipt instead of opening dashboards.">
        <ul className="plain-list">
          <li>
            <b>The ops desk.</b> Associates and VAs used to take a list and open each host dashboard by hand. Now they get
            the proof, the cause and one thing to do, so acting on it takes less time than second-guessing it.
          </li>
          <li>
            <b>Owner relations.</b> When an owner asks why their statement is down this month, the answer is a home, a
            cause and a screenshot.
          </li>
          <li>
            <b>The on-call engineer.</b> A sweep that runs out of time posts a partial summary and exits, and a stalled one
            pages them from outside its own process.
          </li>
          <li>
            <b>The owner.</b> They never see any of it. They see that their bookings didn’t quietly fall off because a
            listing went dark in week one and nobody noticed until week five.
          </li>
        </ul>
        <p>
          The honest arithmetic is an estimate, not a measurement. Investigating one flagged home by hand takes perhaps 10
          to 20 minutes, and the weekly sweep turns up a few dozen worth chasing. If the agent handles even half of them
          well, that’s a few hours of skilled ops time back each week, to be checked against a logged time study.
        </p>
        <p>
          A home dark for a month can mean a few hundred to low thousands of dollars in lost bookings and damage claims
          never filed. That’s money at risk, not money saved, and it’s an estimate too. The figure that counts is money won
          back only because a home was caught early, while its nights could still be sold and inside the site’s claim
          window, measured against a control. Until that’s measured, my claim is about time: weeks to notice and diagnose,
          down to one cycle.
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
        lead="Detection is plain code on a schedule. Each anomaly it flags goes to a single agent loop that looks, reasons, judges and writes a receipt, on the same browser layer, screenshot path and rate-limit scheduler the team’s other agents run on."
      >
        <Code label="The scheduled investigator, simplified">{`weekly health sweep (Mondays)       availability sweep (every 15 min)
  booking + payout reports in S3      live listing status, no browser
  8 signals, two-sided floors         snoozed · deactivated
          │                                      │
          └──────────────────┬───────────────────┘
                             ▼
filters ── ingest guard · low volume · payout lag · area shutdown · offboarded
        │  anything inside its baseline is dropped as a quiet home
        ▼
work queue ── one key per (home, problem, window)
        │     waiting → claimed → in progress → done | unknown | failed
        ▼
hypothesize ── rank: lost login · wrong link · snoozed · deactivated ·
        │      listing unpublished · calendar sync broken · genuinely quiet
        ▼
act ── covering login → dashboard status, through its authorized access;
    │  a managed browser for the page that must be rendered.
    │  Read-only. A login wall is a verdict.
    ▼
see ── one cropped screenshot → vision read (banner, calendar, listing, login wall)
    ▼
conclude ── screenshot + dashboard status + baseline → verdict, cause, confidence
    ▼
receipt ── written once per key → Slack review queue + sheet
           a person acts; the agent never touches the listing`}</Code>
        <p className="wide-note">
          One agent, deliberately not a swarm. The owner onboarding agents fan out because their jobs differ. Here every
          anomaly is the same job, and the hard part is the chain of evidence inside one investigation: splitting it across
          agents would scatter what the verdict has to weigh together. Concurrency is a scheduling problem, not an
          architecture one.
        </p>
      </Wide>

      <Wide
        alt
        kicker="Detection"
        title="Signals with floors, not hair triggers."
        lead="Eight signals, each measured against the home’s own history. Listing snoozes and deactivations are one row here; real-time outages belong to a separate, event-driven agent."
      >
        <DataTable
          head={["Signal", "Source", "Fires when", "Why this shape"]}
          caption="Detection signals and how each one fires"
          rows={[
            ["Open, no new bookings", "Booking reports and the team’s calendar", "None for a stretch while the team’s calendar shows nights open, and improbable against the home’s own prior rate, or none for a long stretch", "A home can have a slow fortnight. Silence that’s improbable against its own history can’t be explained that way"],
            ["Never booked", "Same", "No recent stays and no bookings over a long window", "Tells a dormant home from an open one that nobody can book"],
            ["Booking drop", "This week vs the home’s recent median", "A relative drop, with an absolute floor", "On small numbers a big percentage means nothing. The median keeps one huge week from skewing the baseline"],
            ["Payout drop", "Same", "A relative drop, with a dollar floor", "The same two-sided logic, in dollars"],
            ["Claim win-rate drop", "Same", "A drop in points, with a minimum number decided", "A week with only a few decided claims can’t swing the rate"],
            ["Snoozed or deactivated", "The host dashboard’s live listing status, every 15 minutes", "A snoozed or deactivated status", "Direct site truth"],
            ["Cross-site gap", "Site A status vs Site B status", "Live on one, off on the other", "Site B sends no listing-down email; this is the only way to see it"],
            ["Unlinked but booking", "Booking reports vs the home links", "A listing in bookings with no linked home", "Pure lost coverage"],
          ]}
        />
        <p className="wide-note">
          The improbability bar is a Poisson tail: if bookings arrive at the home’s own rate, the chance of none falls off
          exponentially with how many were expected. The cutoff is a floor tuned on history.
        </p>
      </Wide>

      <Block kicker="False-positive suppression" title="The suppressions are the real engineering.">
        <ul className="plain-list">
          <li>
            <b>Ingest guard.</b> The drop checks wait until this week’s portfolio-wide row count looks like a normal week’s.
            Before the weekend ingest finishes, every home looks like a drop.
          </li>
          <li>
            <b>Low-volume exclusion.</b> Homes below a minimum monthly volume are left out of the quiet-home check.
          </li>
          <li>
            <b>Payout lag.</b> The site’s payout reports trail the stay, so a fresh stay shows no payout even on a perfect
            scrape. The check splits “present in prior weeks” (lag) from “absent from scope entirely” (a real bug).
          </li>
          <li>
            <b>Area shutdown.</b> A deactivated status with one particular reason text means the site switched off listings
            for a whole area overnight, as when a city changes its short-term rental rules. The home is fine and nobody can
            reactivate it, so an exact match on that reason keeps it off the list.
          </li>
          <li>
            <b>Offboard filter.</b> Every check leaves out homes we stopped managing on purpose.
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
            find positive evidence (a banner, a dashboard status, a wall) before it returns “broken”. No evidence returns
            “genuinely quiet, no action”.
          </strong>
        </p>
      </Block>

      <Block kicker="Decision 02" title="Scripts for the known path. Vision for the unknown screen.">
        <p>
          Generic computer use hands a model a screenshot and lets it pick where to click, screen after screen. It’s
          flexible, but slow and brittle: every step is a model call that can misread a button, and across a whole
          portfolio the cost and latency don’t work. Pure scripting fails the other way: it can’t cope with a screen it has
          never seen.
        </p>
        <p>
          So the browser is a managed runtime: known flows (open the dashboard, find the listing, reach its page) are
          scripted steps against stable selectors, on the same layer that already handles report downloads. Vision gets
          one job: reading an unfamiliar dashboard state to produce the verdict.
        </p>
        <p>
          <strong>Rule: reason with vision only on the unknown screen. Everything scripted stays deterministic and fast.</strong>
        </p>
      </Block>

      <Block alt kicker="Decision 03" title="The status proposes. The picture disposes.">
        <p>
          The host dashboard’s status is cheap to read, and the agent reads it every time. But a status says
          “deactivated”. It can’t say whether the owner snoozed the home for a family visit or the site switched off a whole
          area overnight, and it can’t see a broken calendar sync or a login wall at all.
        </p>
        <p>
          <strong>Rule: a verdict a person will see and act on needs a screenshot.</strong>
        </p>
      </Block>

      <Block kicker="Decision 04" title="A login wall is a verdict, not a task.">
        <p>
          Signing in would prove identity, but it often triggers a 2FA challenge that stalls the investigation, and
          answering it on an owner’s account is a person’s call, not an agent’s. The tradeoff is that the access the agent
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
          Some answers only exist on a rendered page: a banner, a blocked calendar, a sync warning. For those, the system
          runs a managed browser that reads the host dashboard through each existing, authorized login, driven by scripted
          steps and kept within each site’s limits.
        </p>
        <p>
          For the cheap read there’s no browser at all: the 15-minute sweep reads each listing’s status directly. The
          browser is only for pages that must be rendered.
        </p>
        <p>
          Before any dashboard action, an access check asks two questions: am I signed in, and as which account? The
          second matters more. A read that lands on the wrong owner’s home is worse than no read. So access is trusted only
          when the account is positively confirmed as the one that holds the owner’s listing, and an unconfirmed account is
          itself a verdict: could not confirm access.
        </p>
        <DataTable
          head={["Guard", "What it stops"]}
          caption="Reliability guards, and the failure each one prevents"
          rows={[
            ["A fetch timeout, armed until the body is fully read", "A reply that starts, then stalls, hanging forever"],
            ["Hard cap on pagination", "A response that keeps claiming “more” freezing a whole run on one login"],
            ["A time budget per login", "One stuck login freezing the whole portfolio"],
            ["A timeout on every database call", "A slow query holding the sweep"],
            ["A run guard", "A run silently killed by the next scheduled one; instead it posts a partial summary and exits"],
          ]}
        />
      </Block>

      <Block kicker="Verdict and receipt" title="A picture, a status and a baseline become one row.">
        <p>
          The verdict weighs three inputs: the screenshot, read by vision; the page signals, meaning the dashboard’s status
          and the site’s own reason text; and the baseline the detection layer expected. Screenshots go through the same
          capture path the workspace already uses, into S3.
        </p>
        <Code label="What a receipt holds, simplified">{`receipt
  looked wrong   the anomaly, against the home’s own baseline
  verdict        deactivated by the site, snoozed by the owner, calendar sync broken,
                 lost access, genuinely quiet, could not determine, …
  evidence       cropped screenshot, dashboard status, the site’s reason text
  scope          owner, home, listing, site
  do             one recommended action for a person
  confidence     high, medium or low
  key            one per home, problem and window`}</Code>
        <p>
          The status gives a candidate. Vision confirms it (a deactivated status and a “deactivated” banner: high
          confidence) or overturns it (a “listed” status that looks healthy, over a calendar with every night blocked). The
          baseline sets the bar: a home that’s quiet within its baseline and shows a clean dashboard is “genuinely quiet”,
          no action. When the three disagree, confidence drops and the case goes to a person instead of a guess.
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
        <Code label="A sweep killed by a deploy, and resumed, simplified">{`key = (home, problem, window)   e.g. 6034 · open, no new bookings · this week

a deploy kills the worker partway through the queue
  before it   done          receipts already sent
  at it       in progress   its browser died with the process
  after it    waiting

new process boots
  recover   a stale claim goes back to waiting
  claim     the rest; only one worker can win each item
  pass      everything done
  send      keyed on the receipt; a re-run of a finished one is a no-op`}</Code>
        <Code label="Claim and send, simplified pseudocode">{`claim(item):
  move item from waiting to claimed, only if it is still waiting
  if another worker got there first, leave it

send(receipt):
  save it under its key, unless that key already exists
  post the alert only when a new receipt went in`}</Code>
        </div>
        <p className="wide-note">
          If a worker dies after writing the receipt but before marking the item done, the resume pass re-runs the
          investigation, derives the same key, and the write changes nothing but the item’s status. The lesson, learned
          elsewhere in the same stack: <strong>dedupe the alert, not just the work.</strong>
        </p>
      </Wide>

      <Block kicker="Security and compliance" title="It can look. It can’t touch.">
        <DataTable
          head={["Risk", "Control"]}
          caption="Security controls"
          rows={[
            ["The agent changes an owner’s listing", "There is no code path that changes listing state. It navigates and screenshots; people take owner-facing action"],
            ["Reading the wrong owner’s home", "Access is trusted only when the account is confirmed as the one that holds the owner’s listing; homes resolve through that owner’s home links, never by home number"],
            ["Credentials leaking", "Kept in a secrets vault; never logged, never written into a receipt or a trace"],
            ["Guest data in screenshots", "Cropped to the listing status, banner and calendar; any reservation-detail panel is blurred; the reservations list is never stored"],
            ["Screenshots kept too long", "A short rolling window, only while the receipt is open; private storage, internal access only; the receipt keeps a link, not the image"],
            ["Too much database reach", "Least privilege: it reads what detection needs and writes only its own queue and receipts. It can’t touch claims, home links or owner statements"],
            ["Tripping site rate limits", "Every dashboard read goes through a shared scheduler that stays within each site’s limits (below)"],
          ]}
        />
        <p>
          The rule for screenshots: capture the smallest region that proves the verdict, keep it only while the receipt is
          open, and never keep a guest’s reservation details. The blast radius of a confused agent is a bad receipt, never
          a home taken offline.
        </p>
      </Block>

      <Block alt kicker="Logging and monitoring" title="Every verdict is a trace you can open.">
        <p>
          The system writes service heartbeats and a structured event row for each monitoring step, so what a sweep did and
          when is answerable afterwards, not lost to stdout. Each investigation is one trace, keyed like its receipt:
        </p>
        <Code label="One investigation’s trace, simplified">{`key          6034 · open, no new bookings · this week
baseline     0 new Site B bookings in 3 weeks · ≈6 expected · nearby homes booking
hypotheses   lost login, wrong link, snoozed, deactivated, calendar sync, quiet
steps        find the covering login → confirm the account → read the status: listed
             → cropped screenshot → vision read: “Calendar sync stopped.”, nights blocked
verdict      calendar sync broken on Site B · high confidence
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
            not dozens of home problems. Those roll up into one alert for the on-call engineer.
          </li>
          <li>
            <b>Dashboards.</b> Verdict mix over time, the false-positive trend, median cost and latency per verdict, and how
            often vision contradicts the dashboard status: the early sign that a site changed its layout.
          </li>
        </ul>
      </Block>

      <Block kicker="Tokens and cost" title="Most homes never cost a token.">
        <p>
          The sweeps are plain code: queries, thresholds and API reads. A model is used in one place, the vision read, and at
          most once per investigation. Everything before it is a funnel that keeps it rare.
        </p>
        <DataTable
          head={["Lever", "Effect"]}
          caption="How cost is kept down and watched"
          rows={[
            ["The funnel", "Most homes are fine and are never investigated. Detection is SQL and code"],
            ["Status before browser", "A plain status read answers most questions with no browser and no model"],
            ["Scripted navigation", "Reaching the listing page takes scripted steps that run in milliseconds and cost no tokens"],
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
            <p>Screenshots with full anomaly context and the expected verdict, drawn from the real mix, with a large block of healthy, quiet homes.</p>
          </li>
          <li className="leak">
            <p className="leak-n">02</p>
            <h3>Resolution tests</h3>
            <p>The same home number under two owners. The resolver must find the linked home or pass on it, never guess from the number.</p>
          </li>
          <li className="leak">
            <p className="leak-n">03</p>
            <h3>A regression gate in CI</h3>
            <p>Any change that pushes healthy homes flagged as broken above the line is blocked, even if overall accuracy improves.</p>
          </li>
          <li className="leak">
            <p className="leak-n">04</p>
            <h3>A cheaper baseline to beat</h3>
            <p>OCR the banner, match the dashboard’s known status phrases, add the dashboard status. Vision has to beat that.</p>
          </li>
        </ol>
        <DataTable
          head={["Verdict class", "Gold-set source", "Primary metric", "Target"]}
          caption="Evaluation gates per verdict class"
          rows={[
            ["Deactivated by the site", "Real deactivated-listing captures", "Precision on money-losing causes", "≥ 0.95"],
            ["Snoozed by the owner", "Real snoozed-listing captures with reason text", "Precision", "≥ 0.90"],
            ["Nights blocked for the owner’s own stay", "Site B calendar captures", "Recall into “no action”", "≥ 0.95"],
            ["Lost login access", "Login-wall captures", "Recall", "≥ 0.95"],
            ["Listing unpublished, calendar sync broken", "Hand-collected", "Precision", "≥ 0.85, else route to a person"],
            ["Genuinely quiet", "Healthy dashboard captures", "Flagged as broken: the never-cry-wolf rate", "≤ 2%"],
          ]}
        />
        <p className="wide-note">
          <strong>The never-cry-wolf rate is the headline.</strong> It’s the share of healthy, quiet homes given a
          “broken” verdict, weighted above raw accuracy, because one noisy week trains the ops desk to ignore the agent.
        </p>
      </Wide>

      <Block kicker="One failure, and what changed" title="Quiet small homes, flooding a list built to be short.">
        <p>
          The failure mode: the “Gone quiet” tab only works while it’s short. Without a low-volume rule, it fills with small
          homes that take only a handful of bookings a month, for which a quiet fortnight is normal, not broken.
        </p>
        <p>
          What changed: homes below a minimum volume are left out of the quiet-home check. It’s one line of code, like every
          suppression above, and it’s what keeps the tab short enough that people still read it.
        </p>
        <Disclosure title="How I’d trace a wrong verdict">
          <ol className="transcript-list">
            <li>
              <b>Start from the report.</b> Suppose an associate flags a receipt saying home 6143 is deactivated, but they
              checked and it’s listed and booking.
            </li>
            <li>
              <b>Open the trace for that key.</b> A deactivated status, a screenshot, a “deactivated” banner read by
              vision, high confidence. Internally consistent: the verdict matched its evidence.
            </li>
            <li>
              <b>Check the scope.</b> The receipt names the right owner, but the screenshot, read closely, is a different
              owner’s listing. The evidence was about the wrong home.
            </li>
            <li>
              <b>Trace the resolution step.</b> Home numbers repeat across owners. Another owner has an offboarded 6143, and
              the resolver matched the number before confirming the owner and the home link, a shortcut the team’s live
              listing monitor already learned not to take.
            </li>
            <li>
              <b>Fix and lock it in.</b> A home resolves only through its link for that owner; an unresolved home is logged
              and set aside, never guessed. The pair joins the gold set as a resolution test, not a vision test. A wrong
              verdict isn’t always a wrong model.
            </li>
          </ol>
        </Disclosure>
      </Block>

      <Block alt kicker="On demand" title="Deeper detail.">
        <Disclosure title="Rate limits: thousands of listings, no tripped limits">
          <ul className="plain-list">
            <li>One portfolio-wide gate caps how many logins are active at once.</li>
            <li>Each login paces its own requests and stays within each site’s limits.</li>
            <li>A rate-limit reply retries a few times, honoring retry-after, then backs off with growing waits.</li>
            <li>Repeated access errors stop a login as a real access problem instead of retrying.</li>
          </ul>
        </Disclosure>
        <Disclosure title="Why plain code fails here">
          <DataTable
            head={["Problem", "Plain code", "What does it"]}
            caption="Where deterministic code breaks"
            rows={[
              ["Why a listing is down, from the page", "The dashboard says “deactivated” in a dozen layouts, sometimes as an icon or inside a modal. A selector breaks the week the site reskins", "Vision on the rendered page, backed by OCR plus rules, so a redesign degrades to the baseline instead of to silence"],
              ["Quiet or broken", "“No bookings this week” is true of a healthy quiet home and a dead one", "The baseline raises the suspicion; the dashboard read settles it"],
              ["Reaching the right listing", "Hardcoded paths rot, home numbers collide across owners, access goes stale mid-walk", "A resolver keyed on owner, site and linked home, an access check that confirms the account, and guards that turn a stall into a verdict"],
              ["A receipt someone can act on", "“down: true” isn’t actionable or auditable", "A structured verdict with the screenshot, dashboard status, baseline, action and confidence"],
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
              ["Credentials", "A secrets vault", "Secrets Manager"],
              ["Detection data", "Postgres", "RDS or Aurora Postgres"],
              ["Traces", "LangSmith or OpenTelemetry", "OpenTelemetry into CloudWatch and X-Ray, or LangSmith"],
              ["Stalled-sweep alarm", "Heartbeat and an out-of-process checker", "An EventBridge rule on a heartbeat metric, or pg_cron on RDS; either way outside the sweep"],
            ]}
          />
        </Disclosure>
        <Disclosure title="Failure modes it’s built around">
          <ul className="plain-list">
            <li>
              <b>Dashboard redesigns</b> can break vision reads. The OCR-plus-rules backstop and the contradiction rate on
              the dashboard flag the drift before it becomes silent rot.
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
            <b>Nothing ships that makes it noisier.</b> If a change pushes healthy homes flagged as broken above 2% on the
            gold set, it doesn’t merge, whatever it does for accuracy.
          </li>
          <li>
            <b>Dollar figures wait for a control.</b> Money recovered because a home was caught early gets measured against
            a control before a dollar figure goes in front of an owner.
          </li>
          <li>
            <b>The hours stay estimates</b> until a logged time study measures attended minutes per flagged home.
          </li>
        </ul>
        <p>
          What I learned: the receipt is the product, not the detection and not the browser. An associate doesn’t want to be
          told a home is broken. They want the proof, the cause and the one thing to do, so completely that acting on it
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
          title="Portfolio health agent"
          lead="Every Monday a sweep reads each home’s bookings, payouts and claims against that home’s own history, and every 15 minutes another reads its live listing status. When a home looks wrong, an agent opens the booking site’s host dashboard through the existing, authorized login, reads a screenshot and hands the team a receipt: the proof, the cause and one thing to do. It never touches the listing."
          labels={["production", "measured-prod"]}
          facts={[
            ["Runs today", "A weekly health sweep, a 15-minute availability sweep and an agent that investigates what they flag"],
            ["Measured", "A review tab that normally holds 2 to 5 homes a week"],
            ["Every receipt has", "The screenshot, the dashboard status, the cause, one recommended action and a confidence"],
            ["Runs on", "Node and TypeScript, Postgres, S3, a managed browser, a vision model, Slack"],
          ]}
        />
      }
      business={<Business />}
      technical={<Technical />}
      after={
        <>
          <Invite subject="Portfolio health: a monitoring workflow" />
          <NextCase current={meta.slug} />
        </>
      }
    />
  );
}
