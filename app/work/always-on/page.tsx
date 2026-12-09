import type { Metadata } from "next";
import { caseBySlug } from "@/lib/site";
import { CaseShell } from "@/components/case/CaseShell";
import { Block, CaseHero, Code, DataTable, Invite, NextCase, Wide } from "@/components/case/CaseParts";
import { AlwaysOnRun } from "@/components/case/AlwaysOnRun";
import { StatusLabel } from "@/components/case/StatusLabel";
import { Disclosure } from "@/components/motion/Disclosure";

const meta = caseBySlug("always-on");

export const metadata: Metadata = {
  title: meta.card,
  description: `${meta.headline} A monitoring agent in production at PrepProof: a 15-minute status sweep, a safe-fix gate, a scripted browser and a live check on every fix.`,
  alternates: { canonical: `/work/${meta.slug}` },
};

const CATCHES = [
  {
    t: "Paused in a rush, never un-paused",
    leak: "A shift lead taps pause to stop tickets piling up, then forgets. From the kitchen, everything looks fine.",
    fix: "the 15-minute sweep, with DoorDash’s reason attached. A clean pause inside opening hours is turned back on automatically.",
  },
  {
    t: "The app switched the store off",
    leak: "A POS integration drops, a tablet dies or loses Wi-Fi, a menu sync fails. The store goes offline with no warning.",
    fix: "the same sweep. The platform’s own reason, like “POS Integration - Store Availability Webhook”, tells a person what to fix.",
  },
  {
    t: "Nobody acted on the alert",
    leak: "The alert is posted, but the store is still off five minutes later and nobody has touched it.",
    fix: "a check at 5 minutes that nudges the on-call teammate and one at 10 that escalates to me, each only after a live read.",
  },
  {
    t: "“I clicked it, I think it worked”",
    leak: "A fix is marked done, by a person or the agent, but the store never actually came back.",
    fix: "a live read one minute after every fix. If the platform disagrees, it says “NOT ON” and tags people.",
  },
  {
    t: "Back on, then off again",
    leak: "The store comes back, then drops again a few minutes later, after everyone has moved on.",
    fix: "the 5- and 10-minute checks after every fix, which escalate if it’s off again.",
  },
  {
    t: "The monitor itself went quiet",
    leak: "A crashed or stuck monitor sends nothing, which looks exactly like a healthy fleet.",
    fix: "a watchdog that runs inside the database, keeps going when the service is down, and pages me directly.",
  },
];

function Business() {
  return (
    <>
      <Block kicker="The problem" title="A paused store makes no noise.">
        <p className="big">
          A restaurant on DoorDash makes money only while its storefront is switched on. When a store flips to paused or
          deactivated, orders stop. No error screen, no email, no phone call. The orders go elsewhere, and the owner finds
          out when the nightly numbers look thin.
        </p>
        <p>
          The causes are ordinary. A shift lead pauses during a rush and forgets to un-pause. A POS integration drops and
          DoorDash switches the store off. A tablet dies or loses Wi-Fi. A menu sync fails. DoorDash flags a store for a
          compliance or quality issue. Across dozens or hundreds of locations, at least one of these is happening on any
          given day.
        </p>
        <p>
          A single-store owner can glance at the tablet. A group running forty, eighty or two hundred storefronts across
          several DoorDash and Uber Eats logins can’t, and there’s no built-in alert that spans every login and both apps,
          filters out the noise and names the one store to go fix.
        </p>
        <p>
          <strong>
            The fix usually takes thirty seconds once someone knows. The money is lost in the gap before anyone knows,
            and closing that gap is the whole job.
          </strong>
        </p>
      </Block>

      <Wide
        alt
        id="run"
        kicker="One event"
        title="A paused store, found, turned back on and verified."
        lead="Step through one event the way the live system handles it. At steps 4 and 7, try the other answers to see when it stops and hands over to a person."
        labels={["production"]}
      >
        <AlwaysOnRun />
        <div className="transcript">
          <Disclosure title="Text version of this event">
            <ol className="transcript-list">
              <li>
                <b>The store goes dark.</b> At 2:00 pm a manager pauses the DoorDash storefront during a rush and nobody
                un-pauses it. DoorDash tells no one.
              </li>
              <li>
                <b>The sweep reads DoorDash.</b> At 2:07 the 15-minute sweep reads status 3 (paused) with DoorDash’s reason,
                “Store marked paused by merchant.”, and matches the store by its DoorDash ID.
              </li>
              <li>
                <b>Alert.</b> It writes one incident row and posts one Slack message. A database trigger books response
                checks at 5 and 10 minutes.
              </li>
              <li>
                <b>The gate.</b> A clean merchant pause, inside opening hours, with a clean store match and no failed
                attempt, is known-safe. An unknown reason goes to a person; a screen it can’t explain gets a screenshot,
                a vision read, and a person.
              </li>
              <li>
                <b>The fix.</b> The browser layer opens the client’s signed-in Chrome profile and runs the scripted
                reactivation flow. The fix is recorded as a claim.
              </li>
              <li>
                <b>A second clock.</b> Recording the fix fires a second trigger that books verification checks at 1, 5 and
                10 minutes.
              </li>
              <li>
                <b>Verify.</b> At 1 minute a live read says active, and it posts “Verified ON by bot”. Had it said paused,
                it would post “NOT ON”, tag the teammate and me, and stop retrying.
              </li>
              <li>
                <b>Close.</b> The 5- and 10-minute reads agree, so it stays silent. The response checks find the incident
                handled, and every step is saved as an ordered event.
              </li>
            </ol>
          </Disclosure>
        </div>
      </Wide>

      <Block kicker="Who owns what" title="Code finds it. A gate decides. A live read checks every fix.">
        <p>
          Each part has one job. Finding and checking only ever read from DoorDash and Uber Eats. The one change the agent
          makes, turning a store back on, sits behind a gate, and everything the gate won’t clear goes to a person.
        </p>
        <DataTable
          head={["Part", "Owns", "Never does"]}
          caption="What each part of Always-On owns"
          rows={[
            ["Status sweep", "Reads every enrolled store’s status on DoorDash and Uber Eats every 15 minutes, opens incidents, posts the first alert", "Alerts on a store it can’t match to exactly one enrolled location"],
            ["Safe-fix gate", "Decides, for each outage, whether it’s a known-safe fix or a person’s call", "Lets an unknown reason, a possible hold or a failed attempt through"],
            ["Browser layer", "Turns known-safe stores back on with a scripted flow; screenshots anything the API can’t explain", "Lets a model click around a merchant portal"],
            ["Follow-up checks", "Read one store live at set times, then confirm, nudge or escalate", "Guess when they can’t read the platform"],
            ["On-call teammate", "Everything the gate hands over, fixed in the PrepProof workspace, which screenshots the portal as proof", "Prove their own fix: the checks do that"],
            ["Watchdog", "Checks that the checks run and the alerts land, from outside the service", "Depend on the service it watches being up"],
            ["Me", "Ten-minute escalations, fixes that didn’t take, and any sign the monitor itself is broken", "Get paged twice for the same problem"],
          ]}
        />
        <p>
          Enrollment is per store. Turning Always-On on for a restaurant enrolls each of its locations in one record that
          both monitoring and billing read. A store that’s monitored is billed, and a store that leaves drops out of both
          the same day.
        </p>
      </Block>

      <Block alt kicker="How it knows it’s done" title="Done means the platform agrees, not that someone said so.">
        <DataTable
          head={["Step", "Not done until"]}
          caption="The check that ends each step"
          rows={[
            ["Outage found", "The platform reports the store paused or deactivated, its own reason is saved, and the store matches exactly one enrolled location"],
            ["Safe to fix", "Paused for a reason known to be safe, inside opening hours, a clean store match, the normal resume control on screen, and no failed attempt"],
            ["Alert sent", "Slack accepted the post. Whether it landed is recorded separately from the decision to send it"],
            ["Store back on", "A live read one minute after the fix says active, whoever made the fix"],
            ["Incident closed", "The 5- and 10-minute reads still say active, and every step is saved in order"],
            ["Monitor healthy", "A heartbeat every 60 seconds, checked every 2 minutes from inside the database"],
          ]}
        />
        <p>
          When it can’t read the platform at all, because a saved session expired or the app returned an error, it doesn’t
          guess. It tells me something is broken and tells the restaurant nothing. A blind monitor and a down store are
          different problems, and they go to different people.
        </p>
      </Block>

      <Wide kicker="What it catches" title="Six ways a store goes dark, or stays dark." lead="Across a fleet, at least one of these is happening on any given day.">
        <ol className="leaks">
          {CATCHES.map((l, i) => (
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

      <Block alt kicker="What it stays quiet about" title="A monitor that cries wolf is worse than none.">
        <p>
          Every false alarm spends someone’s attention and teaches them to ignore the next one. So the number this product
          lives on is the false-alarm rate, not the catch rate. Four kinds of “down” are deliberately not alerts.
        </p>
        <ul className="plain-list">
          <li>
            <b>The whole area is off.</b> DoorDash sometimes switches off delivery for an entire area, overnight or for
            weather. The store is fine and nobody can turn it on, so that reason is filtered out.
          </li>
          <li>
            <b>Closed for the night.</b> <StatusLabel kind="measured-prod" /> About 90% of early Uber Eats alerts were
            stores that were simply closed. Uber Eats doesn’t report opening hours, so the sweep learns each store’s hours
            over time and treats a store outside them as closed, not down. That one change removed the biggest source of
            false alarms.
          </li>
          <li>
            <b>Dark for more than a week.</b> An Uber Eats store offline for over seven days isn’t an incident. It’s listed
            on the summary instead of being paged every 15 minutes.
          </li>
          <li>
            <b>The wrong store.</b> Store numbers repeat across brands, and an offboarded store once alerted as a
            same-numbered store from another brand. Now a store is matched by its platform ID, then its exact platform
            name, and skipped if it can’t be matched cleanly.
          </li>
        </ul>
      </Block>

      <Block kicker="Whose day gets better" title="Outages become short tickets, not end-of-day surprises.">
        <ul className="plain-list">
          <li>
            <b>The multi-location operator.</b> Stops finding outages in the rear-view mirror. Each alert names the store
            and the reason, and a confirmation follows when it’s back. Downtime goes from untracked to a logged ticket that
            closes.
          </li>
          <li>
            <b>The PrepProof ops team.</b> Stops hunting, and stops doing the obvious 2 am reactivations. They get the
            cases that need judgment, with the store, the app, the reason and a link. Then their fix is graded within a
            minute, so “I clicked it, I think it worked” goes away.
          </li>
          <li>
            <b>Me.</b> I can trust the monitoring is running, because it monitors itself. If the loop stalls, a watchdog
            that doesn’t depend on the service pages me directly. Silence means healthy, not broken.
          </li>
        </ul>
      </Block>

      <Block alt kicker="The honest arithmetic" title="Sizing one outage, with every number an estimate.">
        <p>
          These are illustrative estimates, not measured averages. Per-store volume varies tenfold across the fleet, and
          many outages land off-peak on slow stores where the loss is small.
        </p>
        <DataTable
          head={["Line", "Estimate"]}
          caption="Estimated value of catching one outage"
          rows={[
            ["A busy store’s DoorDash day", "About $1,800 over a 12-hour service window, so about $150 an hour, more at lunch and dinner"],
            ["One unnoticed daytime outage", "$150 an hour × 3 hours = $450 of orders at risk"],
            ["How long it runs unmonitored", "Often 2 to 4 hours, until the next manager check"],
            ["What monitoring recovers", "Not the first few minutes before detection, and not outages someone would have caught anyway: 50 to 70% of the avoidable tail, not 100%"],
            ["What the operator keeps", "The margin on the food, not the order value. Counting order value oversells by about 3×"],
            ["Minus", "The cost of every false alarm, which is why the quiet rules above matter"],
          ]}
        />
        <p>
          <strong>
            The honest one-liner: Always-On doesn’t add revenue. It stops a recurring, invisible leak, and the leak grows
            with how long your stores sit dark before anyone notices.
          </strong>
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
        title="Two halves that meet in the database."
        lead="A scheduled sweep finds outages across the whole fleet. An event-driven loop handles one store at a time, in real time. They never call each other: the sweep writes a row, and the row is the event. Shown as I first built it on Sevalla and Supabase; the AWS-native build is further down."
      >
        <Code label="Scheduled detection, event-driven verification">{`SCHEDULED · every 15 min                    EVENT-DRIVEN · real time
────────────────────────                    ────────────────────────

DoorDash and Uber Eats sweeps
  saved cookies → merchant API
  classify: status code + reason text
  drop: area shutdown, closed hours,
        dark more than 7 days
  match: store ID → exact name → else skip
        │
        ▼
INSERT v2.alwayson_data ──── fires ───────▶ ┌ trg_alwayson_alert_insert
+ Slack #alwayson-automation                │   book response checks +5, +10
        │                                   │   (none if an open alert < 20 min)
        ▼                                   │
GATE  known-safe pause?                     │
  yes → browser layer: scripted fix         │
  no  → a person; response checks chase     │
  can’t explain → screenshot + vision       │
        │                                   │
        ▼                                   │
fix recorded ──── fires ──────────────────▶ ├ trg_alwayson_reactivation_claim
                                            │   log the claim, book checks +1, +5, +10
                                            ▼
                                            pg_net POST /v2/alwayson/claimed
                                            │   x-alwayson-secret, else 401
                                            ▼
                                            scheduleRechecks()
                                            │   one timer per due_at
                                            ▼
                                            claimAndRun()
                                                conditional claim · read ONE store live
                                                post the result · log alwayson_events

WATCHDOG · pg_cron every 2 min, inside Postgres
  overdue checks · failed Slack posts · stale heartbeats · recovery
  → me, on a separate webhook, once per problem`}</Code>
        <p className="wide-note">
          Every read runs one loop: reason about the state, verify it against the platform, then act or escalate. The
          interesting code isn’t the happy path. It’s what keeps that loop correct when events fire twice, the service
          restarts and the state is ambiguous.
        </p>
      </Wide>

      <Block alt kicker="Decision 01" title="Scheduled detection, event-driven verification.">
        <p>
          Pure polling is simple, but it’s either too slow or too expensive. Poll every store every minute and you hammer
          two rate-limited APIs across thousands of storefronts around the clock. Poll every 15 minutes and the
          confirmation that a fix worked is up to 15 minutes stale, at the exact moment someone is asking “is it back
          yet?”
        </p>
        <p>
          So the cheap, coarse signal finds outages, and the precise signal runs only where it matters. The sweep is one
          fleet pass, so its cost per store is spread thin and bounded. A follow-up check touches exactly one store, and
          only because something actually changed.
        </p>
        <p>
          <strong>Rule: detection is scheduled and fleet-wide; verification is event-driven and single-store.</strong>
        </p>
        <p>
          It’s also the line between Always-On and PrepProof’s fleet health agent, which sweeps everything on a cadence
          and reports drift that’s fine to learn about on Monday. “Your store is dark” and “the fix didn’t take” are not
          Monday facts.
        </p>
      </Block>

      <Block kicker="Decision 02" title="Escalate on time and on live contradiction, never on a retry count.">
        <DataTable
          head={["Check", "Asks", "Then"]}
          caption="The escalation ladder"
          rows={[
            ["Fix + 1 min", "Did the fix take?", "Active: “Verified ON by bot”, close. Off: “NOT ON”, tag the teammate and me. Closed: a note, no tag."],
            ["Fix + 5 min", "Did it stay on?", "Active or closed: silent. Off: escalate and tag both."],
            ["Fix + 10 min", "Has it refused for ten minutes?", "Hold the incident open, hand it to me, stop automatic attempts."],
            ["Alert + 5 min", "Has anyone acted?", "Not handled and still off: nudge the on-call teammate."],
            ["Alert + 10 min", "Has anyone acted yet?", "Not handled and still off: escalate to me. Handled at any point: close quietly."],
          ]}
        />
        <p>
          The gaps widen because a recheck’s value decays: the first read is worth a lot, a tenth would be worth almost
          nothing, so there is no tenth. The loop ends on a resolved state (active, closed or handled), not when retries
          run out.
        </p>
        <p>
          Loud messages need a live read. “NOT ON” isn’t sent because a row looked stale; it’s sent because the agent just
          asked DoorDash and DoorDash said paused. When it can’t read at all (expired cookies, the store missing from the
          list, an API error), it logs <code>recheck_failed</code> and tells me something is broken. It never tells an
          operator a store is down on a guess.
        </p>
        <p>
          <strong>
            Rule: escalate on elapsed time and on contradiction with the platform, never on a fixed retry count, and never
            tag a person without a fresh read.
          </strong>
        </p>
      </Block>

      <Block alt kicker="Decision 03" title="A scripted browser, not generic computer use.">
        <p>
          Reading a store’s status is an API call with a saved session. Logging in, turning a store back on and capturing
          proof need a real browser: the merchant portals have device checks, bot defenses and no server-to-server path.
        </p>
        <p>
          Generic computer use (screenshot, let a vision model pick where to click, click, repeat) handles screens nobody
          scripted. It’s also slow, varies from run to run and costs money per step. That’s wrong for minute-level checks
          across thousands of stores that must behave the same way every time to count as proof.
        </p>
        <p>
          So the browser layer is a headed Chrome under Xvfb with a Manifest V3 extension: a content script plus page
          scripts injected at runtime, talking to a background worker by message. Each portal action is a named message on
          known selectors, so it runs the same way every time and can be replayed as evidence. One persistent profile per
          client keeps the merchant sessions signed in for weeks, which skips logins and keeps sessions strong; repeated
          logins are what trip bot defenses. Status reads replay those cookies into plain fetch calls and never open a
          browser.
        </p>
        <p>
          A vision model earns its place in one spot: a screen the script didn’t expect, or a free-form banner that decides
          the verdict. When an API read can’t be explained, the agent opens the portal, screenshots the real state and
          reads the banner, and the image is attached to the incident.
        </p>
        <p>
          <strong>Rule: reason with vision only on the unknown screen; everything scripted is deterministic and fast.</strong>
        </p>
      </Block>

      <Block kicker="Decision 04" title="Act on the known-safe path. Escalate the moment it’s ambiguous.">
        <p>
          The headline the product wants is a store that comes back on by itself. The risk is switching on a store the
          platform turned off for a reason. So there’s one explicit boundary.
        </p>
        <p>
          <b>Known-safe, so the agent acts.</b> The store is paused (status 3) for a reason it recognizes as
          merchant-recoverable, like “Store marked paused by merchant” or a stale manual pause. It’s inside its hours, the
          portal shows the normal resume control, and the store match is clean. The agent runs the scripted flow, then
          enters the same +1, +5, +10 checks a person’s fix gets, and hands back to a person the moment the fix doesn’t
          verify.
        </p>
        <p>
          <b>Ambiguous, so a person decides.</b> A deactivation for an unknown reason, or one that implies a compliance or
          quality hold. A reactivation that already failed. A screen the script didn’t expect. Or any case where turning it
          on could be wrong: a store that’s closed, offboarded or mid-maintenance.
        </p>
        <p>
          <strong>Rule: act autonomously on the known-safe path; escalate to a person the moment the state is ambiguous.</strong>
        </p>
        <p>
          The conservatism is the product, not a limit on it. The known-safe set is small and exact, so the agent can do
          the obvious 2 am reactivation and still know when it doesn’t know. It got that job last, after verification and
          false-alarm suppression had proven trustworthy.
        </p>
      </Block>

      <Block alt kicker="Crash safety" title="Events fire twice. Services restart. One outage is still one incident.">
        <p>
          Events fire more than once. pg_net can deliver a POST twice, a trigger can fire on a double-click, and deploys
          land mid-outage. If any of that spawns a second loop, double-alerts a person or loses a check in flight, trust is
          gone. So each one is treated as expected, not exceptional.
        </p>
        <ul className="plain-list">
          <li>
            <b>One outage, one incident.</b> A new alert for a store that already has an unhandled alert from the last 20
            minutes books no new checks. A store that flickers paused, active, paused in that window is one incident.
          </li>
          <li>
            <b>Exactly one runner per check.</b> A due check is claimed with a conditional update. Several instances, a
            re-delivered POST and a boot-time re-arm can race for it, and the database picks one winner. No distributed
            lock.
          </li>
          <li>
            <b>Durable loop state.</b> Timers are a cache; the check rows are the truth. On boot,{" "}
            <code>recoverRechecks()</code> re-arms every pending check and resets one caught mid-run to pending for one
            clean re-run. A check more than 10 minutes overdue is skipped, not run late.
          </li>
          <li>
            <b>Never trust memory.</b> Every check re-reads the live platform. The agent’s belief about a store comes from
            DoorDash or Uber Eats, never from “we queued a fix earlier”.
          </li>
        </ul>
        <Code label="Exactly one runner per check">{`UPDATE v2.alwayson_rechecks
   SET status = 'running', claimed_at = now()
 WHERE id = $1 AND status = 'pending'
RETURNING id, alwayson_data_id, delay_minutes, kind;
-- zero rows returned  =>  someone else owns it  =>  do nothing`}</Code>
        <p>
          In the AWS-native build, Step Functions carries the same guarantees: Wait states are durable timers, and the
          execution name is the outage identity, so the service itself allows one execution per outage.
        </p>
        <Disclosure title="A redeploy in the middle of an outage, minute by minute">
          <Code label="The +5 check survives a restart">{`2:00  outage alert · +5 response check saved: pending, due_at 2:05
2:03  redeploy · the process dies · its in-memory timer is gone
      the row still says: pending, due_at 2:05
      a gap past 3 minutes pages me: the watchdog runs inside Postgres
2:04  new process boots with ALWAYSON_RECHECK=on
      recoverRechecks() finds the pending 2:05 check, still ahead
      → re-arms its timer · heartbeat resumes
2:05  the check fires on time, reads the store live, acts

Restart at 2:16 instead: the check is over 10 minutes overdue
→ marked skipped, no late message. The watchdog already owned the gap.`}</Code>
        </Disclosure>
      </Block>

      <Wide
        kicker="The AWS-native build"
        title="Every hand-built piece has a managed counterpart."
        lead="I built it first on Sevalla and Supabase, then built the AWS-native version. The biggest win: Step Functions’ durable Wait states make the +1, +5, +10 cadence declarative, so “survives a restart” is a platform guarantee instead of code I have to get right."
      >
        <DataTable
          head={["Hand-built (Sevalla, Supabase)", "AWS-native", "What it buys"]}
          caption="Hand-built pieces and their AWS-native counterparts"
          rows={[
            ["15-minute Sevalla cron running the sweep", "EventBridge Scheduler → Lambda or Fargate task", "Managed schedule, retries, dead-letter on failure"],
            ["Trigger plus pg_net POST on the incident write", "An event on the write (DynamoDB stream or EventBridge)", "Native fan-out, no pg_net delivery edge cases"],
            ["In-memory timers plus recoverRechecks()", "Step Functions state machine with Wait states", "Durable timers; no re-arm-on-boot code"],
            ["Conditional claim in Postgres", "Execution name = outage identity", "One execution per outage, enforced by the service"],
            ["Store reads with saved cookies", "Lambda for light reads, Fargate for the browser", "Horizontal scale, per-task isolation"],
            ["Headed Chrome, Xvfb runner, MV3 scripts", "Managed headed-browser runtime on Fargate, same scripted flows", "Real sessions and device checks, without a per-step vision loop"],
            ["Check and event tables", "DynamoDB for loop state, Postgres for incident history", "Fast state, queryable audit trail"],
            ["pg_cron watchdog", "CloudWatch alarms on heartbeats and state-machine metrics", "A dead watchdog is itself an alarm"],
            ["Slack webhook and bot posts", "SNS → Slack, plus the bot for threads", "Fan-out, retry, delivery tracking"],
            ["Vault secrets", "Secrets Manager", "Rotation, audit, least-privilege IAM"],
          ]}
        />
        <p className="wide-note">
          The honest counterpoint: the hand-built version already worked, and its durability code passes the restart
          scenarios below. The case for AWS is operational leverage as the fleet grows, not a bug fix.
        </p>
      </Wide>

      <Wide
        alt
        kicker="Security and compliance"
        title="What could go wrong, and what stops it."
        lead="Finding and checking only read. The one write the agent makes, turning a store back on, runs only on the known-safe path and is checked by live reads like any other fix."
      >
        <DataTable
          head={["Risk", "Control"]}
          caption="Risks and the controls that stop them"
          rows={[
            ["Session cookies leak", "Read from the vault (Secrets Manager in the AWS build) and attached as request headers. Never logged, never echoed into Slack, never written to an alert."],
            ["Screenshots show customer details", "Evidence goes to a dedicated S3 bucket under a per-incident prefix, kept briefly and open only to internal users. It’s attached to the incident, never pasted into a channel."],
            ["The agent turns on a store it shouldn’t", "A small, exact known-safe set; everything else goes to a person. Automatic attempts stop after a fix that doesn’t verify, and every fix gets the +1, +5, +10 checks."],
            ["A monitoring bug changes a store", "Finding and checking only read. A bug there can at worst send a wrong alert; it can never pause or switch off a store."],
            ["An alert about the wrong store", "Match on platform store ID, then exact store name, else skip. A number shared across brands never decides."],
            ["A forged event arms checks", "The pg_net call carries a shared secret checked against a vault-stored value. Wrong or missing: 401, nothing armed."],
            ["Repeated logins trip bot defenses", "One persistent Chrome profile per client; reads replay saved cookies; actions run in a real Chrome, so device checks pass."],
            ["The platform learns who’s operating", "Nothing sent to DoorDash or Uber Eats, and no bucket or identifier they could see, carries the PrepProof name."],
            ["A developer’s laptop joins the loop", "The check loop and its heartbeat arm only where ALWAYSON_RECHECK=on."],
            ["Monitoring and billing drift apart", "One enrollment record per store drives both, so a store that leaves drops out of both the same day."],
          ]}
        />
      </Wide>

      <Block kicker="Logging" title="Every incident is a trace you can replay.">
        <p>
          Each incident is one <code>alwayson_data</code> row. Every step after it is an ordered{" "}
          <code>alwayson_events</code> row keyed to it: claimed, screenshot, recheck_on, recheck_off, recheck_closed,
          recheck_failed, response_nudged, response_escalated, response_resolved. The dashboard’s history view replays any
          incident from detection to close.
        </p>
        <Code label="The incident from the run above, as stored">{`incident   v2.alwayson_data  <row id>
  platform   doordash · Sunset Wings 2186
  reason     "paused: Store marked paused by merchant."
  added_by   doordash-status-check
  booked     response +5, +10

events     v2.alwayson_events, in order per check
  claimed            by the agent · known-safe path
                     booked verification +1, +5, +10
  recheck_on    +1   live read: active → "Verified ON by bot"
                     notified_at set · notify_error empty
  recheck_on    +5   active · silent
  recheck_on    +10  active · silent
  response_resolved  handled · closed quietly`}</Code>
        <p>The targets are times, not counts:</p>
        <ul className="plain-list">
          <li>
            <b>Time to detect.</b> Bounded by the sweep: about 15 minutes at worst, about 7 expected.
          </li>
          <li>
            <b>Time to a person.</b> The 5-minute response check is a hard ceiling on “nobody has acted”.
          </li>
          <li>
            <b>Time to verified.</b> The 1-minute check targets about a minute from fix to confirmation.
          </li>
          <li>
            <b>Outage-minutes caught.</b> The headline business number, summed across incidents.
          </li>
        </ul>
        <p>
          Each Slack post records its success or failure on its check row (<code>notified_at</code>,{" "}
          <code>notify_error</code>), so “we decided to alert” and “the alert landed” are separate, measurable facts. The
          gap between them is one of the things the watchdog pages on.
        </p>
      </Block>

      <Block alt kicker="Alerting" title="Who gets told what, and who watches the watcher.">
        <DataTable
          head={["Signal", "Goes to"]}
          caption="Alert paths"
          rows={[
            ["New outage", "#alwayson-automation, with the store and the platform’s reason"],
            ["Not handled at 5 minutes", "The on-call teammate, tagged, with a link to the store"],
            ["Not handled at 10 minutes", "Me"],
            ["Fix didn’t take, or went off again", "The teammate and me: “NOT ON”"],
            ["Still off 10 minutes after a fix", "Me; the incident is held open"],
            ["Store closed at the 1-minute check", "A note in the thread, no tag"],
            ["Can’t read the platform", "Me: “something is broken”. Never the operator"],
            ["Watchdog", "Me, on a separate webhook, once per problem"],
          ]}
        />
        <p>
          A monitor that can die silently is worse than none, because it sells confidence it isn’t delivering. The service
          writes a heartbeat every 60 seconds, and each sweep writes its own at the end of a good run. A{" "}
          <code>pg_cron</code> job inside Postgres checks every 2 minutes, so it keeps working when the service is down.
          It pages me on four conditions: checks more than 3 minutes overdue, Slack posts that failed, a stale heartbeat
          (the service silent for over 3 minutes, the sweep for over 22) and recovery. Each problem alerts once, so a long
          outage isn’t a Slack flood.
        </p>
        <p>
          And what watches the watchdog? On Supabase, managed Postgres is the trust anchor: if the database is down,
          everything is loudly down. In the AWS-native build, CloudWatch alarms on the heartbeats and state-machine
          metrics, so a dead watchdog is itself an alarm. Silence means healthy, not unknown.
        </p>
      </Block>

      <Block kicker="Tokens and cost" title="A model only where a rule can’t be written.">
        <p>
          Almost every decision is code: the status code, the platform’s own reason text, the area-shutdown filter,
          learned hours, the store match, the gate and the live checks. Those states are known, so code is cheaper, faster
          and the same every time. They spend no model tokens.
        </p>
        <DataTable
          head={["Question", "Answered by", "Why"]}
          caption="Where a model is used and where code is used instead"
          rows={[
            ["Is the store down?", "Code: status code and the platform’s reason text", "The platform already says so, in words"],
            ["Real outage, or noise?", "Code: area-shutdown filter, learned hours, the seven-day rule", "The noise has known shapes"],
            ["Which store is it?", "Code: platform ID, then exact name, else skip", "A guess here is the worst false alarm"],
            ["Safe to turn back on?", "Code: the known-safe gate", "An explicit boundary you can test"],
            ["Did the fix take?", "Code: live reads at +1, +5 and +10", "The platform is the judge"],
            ["What is this screen?", "A vision model, on the screenshot", "The one case no rule was written for"],
          ]}
        />
        <p>
          The real cost is API calls against two rate-limited platforms, not compute, so that’s where the budget goes: one
          fleet pull every 15 minutes, rechecks that page only until the store appears (one or two requests), saved
          sessions instead of logins, a browser only for the few actions that need a page, and time budgets per login, per
          database call and per run.
        </p>
        <p>
          <b>Design.</b> Two controls I’d hold the vision step to: at most one vision read per unexplained state before it
          goes to a person, and every read logged as an event on its incident with a daily count that pages me if it
          jumps. A jump usually means a portal changed its layout, which is a script fix, not a reason to spend more on
          the model.
        </p>
      </Block>

      <Block alt kicker="One failure, and what changed" title="The sweep that froze after one restaurant.">
        <p>
          On November 12, 2026, a sweep run froze after one restaurant, and its summary never posted. Nothing bounded a
          single login or a single database call, so one stuck step could hold up the whole fleet pass.
        </p>
        <p>
          What changed: each DoorDash login in the sweep gets 90 seconds, each database call 20, and the whole run 12
          minutes. A stuck login is marked failed and the run moves on. At the 12-minute ceiling the run posts a partial
          summary that tags me with the restaurant it stuck on and the ones it never reached, then exits cleanly instead of
          being killed by the next scheduled run. A frozen run also stops the sweep’s heartbeat, which the watchdog pages
          on after 22 minutes.
        </p>
        <Disclosure title="How I’d debug a false alert">
          <ol className="transcript-list">
            <li>
              <b>Pull the incident, not opinions.</b> Suppose a teammate says: Always-On reports store 7041 deactivated on
              DoorDash, but the tablet is taking orders. Read the incident’s reason and timestamp. “Starting point killed”
              is an area shutdown the filter should have caught, so check whether DoorDash changed its wording.
            </li>
            <li>
              <b>If the reason is real, check the match.</b> Compare the store ID on the mapping with the storefront the
              sweep read. A number shared by two brands, or an ambiguous name, is the classic wrong-store bug.
            </li>
            <li>
              <b>Make sure everyone means the same store.</b> A fleet has several logins and merged restaurants. More than
              once, “the bot is wrong” has been the bot being right about a store the person wasn’t looking at.
            </li>
            <li>
              <b>Replay the checks.</b> If the 1-minute check logged recheck_on, the store really did come back between
              detection and verification: a short real outage, not a false alarm. If it logged recheck_failed, the agent
              was blind, not wrong: a session to refresh, not alert logic to fix.
            </li>
            <li>
              <b>Name the bucket and add the row.</b> A suppression slip, a matching bug, a short real outage or a blind
              monitor. Every confirmed false alarm becomes a test row before the fix is called done.
            </li>
          </ol>
        </Disclosure>
      </Block>

      <Wide
        kicker="Tests and evals"
        title="Real status transitions, graded on the lifecycle they should produce."
        lead="A labeled set of real transitions, each one a replayable scenario. CI asserts the last column. Store details changed."
      >
        <DataTable
          head={["Layer", "Scenario", "Expected", "Guards"]}
          caption="Regression set"
          rows={[
            ["Lifecycle", "Merchant pause at peak, stays off", "Alert, nudge at +5, escalate at +10", "Time to alert, missed outages"],
            ["", "A person fixes it at +2, truly back", "Claim, +1 verified ON, close", "Confirmation accuracy"],
            ["", "Marked fixed, still paused", "Claim, +1 OFF, tag both", "False “fixed” catch rate"],
            ["", "Back on, off again within 5 minutes", "+1 ON, +5 OFF, escalate", "Went-off-again detection"],
            ["", "Claimed fix still off at +10", "Top-of-ladder escalation, held open", "Ladder completeness"],
            ["Suppression", "DoorDash “Starting point killed”", "No alert", "False-alarm suppression"],
            ["", "Uber Eats store offline overnight, inside closed hours", "Classified closed, no alert", "Learned hours"],
            ["", "Uber Eats store offline over 7 days", "No alert, summary only", "Chronic-noise suppression"],
            ["Matching", "Store number shared by two brands", "Resolves to the right enrolled store only", "Wrong-store rate"],
            ["Isolation", "Cookies expired on the only covering login", "recheck_failed, tag me, nothing to the operator", "Monitor failure kept separate"],
            ["Durability", "Restart mid-outage, check still ahead", "Recovered on boot, fires on time", "Resume correctness"],
            ["", "Restart, check over 10 minutes overdue", "Skipped, no late message", "Stale-check suppression"],
            ["", "Duplicate claimed POST for one row", "One set of checks, one alert", "Exactly-once"],
            ["Autonomy", "Clean merchant pause, inside hours", "Agent reactivates, +1 ON, close", "No wrong turn-ons"],
            ["", "Deactivated, unknown or compliance reason", "Agent doesn’t act, escalates", "Gate correctness"],
            ["", "Agent’s fix claimed, store still off", "+1 OFF, tag people, stop retrying", "Act-then-verify safety"],
            ["", "An API state it can’t explain", "Browser, screenshot, no guess", "Proof over silence"],
          ]}
        />
        <p className="wide-note">
          The non-negotiable metric is the false-alarm rate. A change that turns an area shutdown or a store closed for the
          night back into an alert fails CI, even if detection is otherwise perfect.
        </p>
      </Wide>

      <Block alt kicker="On demand" title="Deeper detail.">
        <Disclosure title="Rate limits: never trip a delivery app">
          <ul className="plain-list">
            <li>The full fleet status pull happens once every 15 minutes, not per store per minute.</li>
            <li>A recheck pages a login’s store list only until the one store appears, then stops: usually one or two requests.</li>
            <li>Each DoorDash login in the sweep gets 90 seconds, each database call 20, the whole run 12 minutes. One stuck login can’t freeze the fleet.</li>
            <li>Reads reuse stored session cookies instead of logging in, which avoids login friction and keeps request patterns ordinary.</li>
            <li>The tight-cadence traffic goes only to stores in an active incident, so it’s spent exactly where it matters.</li>
          </ul>
        </Disclosure>
        <Disclosure title="Known gaps, still live">
          <ul className="plain-list">
            <li>Cookies expire, and that login goes blind until they’re refreshed. It surfaces as recheck_failed to me, not a false alert, but coverage has a gap while it lasts.</li>
            <li>DoorDash and Uber Eats change their reason wording, and a suppression pattern drifts.</li>
            <li>A brand-new Uber Eats store has no learned hours yet, so it falls back to the noisier rule.</li>
            <li>Workspace screenshots only land from workspace versions new enough to answer the capture request; older ones leave status proof but no image.</li>
          </ul>
          <p>None of these are theoretical. They’re in the operational notes because they all happened.</p>
        </Disclosure>
        <Disclosure title="Why a plain cron or a straight-line script struggles here">
          <DataTable
            head={["Need", "Cron or plain script", "What this does"]}
            caption="Where a plain cron breaks"
            rows={[
              ["React in real time", "A cron is only as fast as its interval, and tightening it hammers rate limits", "The sweep detects; an event starts the single-store loop at once"],
              ["Escalating checks", "Nested timeouts vanish on any restart", "Saved check rows, re-armed on boot; Step Functions Wait states on AWS"],
              ["Survive a crash mid-outage", "A dead process drops its in-flight work silently", "Recovery from saved state; the watchdog owns the gap"],
              ["No false alarms", "Naive checks alert on closed stores and area shutdowns", "Reason text, the area-shutdown filter, learned hours"],
              ["Alert exactly once", "Re-fired events spawn duplicate loops and double alerts", "Conditional claim, outage-identity dedupe, per-row delivery tracking"],
              ["Know the monitor is alive", "A crashed cron sends no signal at all", "Heartbeats and a watchdog that runs without the service"],
            ]}
          />
        </Disclosure>
      </Block>

      <Block kicker="What would prove me wrong" title="Conditions, stated on purpose.">
        <ul className="plain-list">
          <li>
            <b>The event half exists because rate limits bind.</b> If the platforms’ limits were effectively free, I’d poll
            every store every minute and delete the event loop.
          </li>
          <li>
            <b>The known-safe set shrinks on the first wrong turn-on.</b> If the agent ever switches on a store it
            shouldn’t have, in the test set or in production, that case leaves the set and goes back to a person.
          </li>
          <li>
            <b>If people start ignoring the alerts, it has failed.</b> An alert stream people learn to skip is a product
            that’s broken while it still appears to run, so the false-alarm rate is the first number I watch.
          </li>
          <li>
            <b>The AWS build has to earn its keep.</b> The hand-built durability already passes its restart scenarios.
            The managed version is worth it only if it keeps those guarantees with less code to get right as the fleet
            grows.
          </li>
        </ul>
        <p>
          If I started over: the sweep and the durable incident row first, then the watchdog, then the check cadence, and
          autonomy last. A plain detector you can prove is alive beats a clever one that might be silently dead.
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
          title="Always-on store monitoring"
          lead="A restaurant on DoorDash earns only while its storefront is switched on. When a store is paused or switched off, orders stop and nobody is told. This system reads every enrolled store’s status on DoorDash and Uber Eats every 15 minutes, turns clean pauses back on through a scripted browser, hands anything unclear to a person, and checks every fix against the live platform."
          labels={["production", "measured-prod"]}
          facts={[
            ["Runs today", "A 15-minute status sweep, a safe-fix gate, a scripted browser that turns stores back on, and live checks at 1, 5 and 10 minutes"],
            ["Measured", "About 90% of early Uber Eats alerts were stores closed for the night; learning each store’s hours removed that noise"],
            ["Confirms", "Every fix, by a person or the agent, against the live platform a minute later"],
            ["Runs on", "Sevalla and AWS (EventBridge, Step Functions, DynamoDB, CloudWatch), Supabase Postgres, Slack, S3, headed Chrome"],
          ]}
        />
      }
      business={<Business />}
      technical={<Technical />}
      after={
        <>
          <Invite subject="Always-on monitoring: a client workflow" />
          <NextCase current={meta.slug} />
        </>
      }
    />
  );
}
