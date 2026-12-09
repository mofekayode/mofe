"use client";

import { useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cx } from "@/lib/cx";
import { AppLogo } from "@/components/site/Logos";
import { CheckIcon, ReplayIcon } from "@/components/site/Icons";

/**
 * One onboarding run, step by step. The visitor plays the person at the login
 * hand-off: the run cannot get past step 5 until they "enter the code".
 */

type Step = {
  key: string;
  title: string;
  owner: string;
  does: ReactNode;
  until: ReactNode;
  later?: ReactNode;
  screen: ReactNode;
};

const Ok = () => <CheckIcon className="obr-ok" aria-hidden />;

const STEPS: Step[] = [
  {
    key: "read",
    title: "Read the row",
    owner: "Supervisor",
    does: "Reads the whole sheet and keeps the rows still pending. It remembers each row by what it says, not where it sits, because people keep editing and re-sorting the sheet while it works.",
    until: "The row’s content and the sheet’s version are recorded.",
    later: "Today I start each run. Next, a supervisor picks up every pending row on a schedule.",
    screen: (
      <div className="obr-sheet">
        <div className="obr-sheet-h">
          <span>Client</span>
          <span>Note</span>
          <span>Store</span>
          <span>Status</span>
        </div>
        <div className="obr-sheet-r">
          <span>Corner Burger</span>
          <span className="obr-note">“please add store 4127 for DoorDash and Uber Eats”</span>
          <span>4127</span>
          <span className="obr-pend">Pending</span>
        </div>
        <p className="obr-cap">Saved: row content 9f3c… · sheet version 1182</p>
      </div>
    ),
  },
  {
    key: "classify",
    title: "Work out what the note asks",
    owner: "Supervisor",
    does: "Turns the free-text note into an intent, the stores it covers and the apps it names. The note is treated as data, never as instructions. A new client, a missing login email or an unsure read goes to a person instead.",
    until: "It is confident, and the intent is one an agent is allowed to run.",
    screen: (
      <dl className="obr-kv">
        <div>
          <dt>Intent</dt>
          <dd>Add stores</dd>
        </div>
        <div>
          <dt>Store</dt>
          <dd>4127</dd>
        </div>
        <div>
          <dt>Apps</dt>
          <dd className="obr-apps">
            <AppLogo app="DoorDash" /> DoorDash <AppLogo app="Uber Eats" /> Uber Eats
          </dd>
        </div>
        <div>
          <dt>Confidence</dt>
          <dd>0.94</dd>
        </div>
        <div className="obr-kv-route">
          <dt>Goes to</dt>
          <dd>Add-stores agent</dd>
        </div>
      </dl>
    ),
  },
  {
    key: "exists",
    title: "Check what already exists",
    owner: "Add-stores agent",
    does: "Looks for store 4127 under this client on every app. It already exists, live on DoorDash and Grubhub. The note asked for DoorDash and Uber Eats as if both were new; creating a new location here is how five duplicates were made in September 2026.",
    until: "No other client already owns this store on any app.",
    screen: (
      <div className="obr-loc">
        <p className="obr-loc-h">Location · store 4127</p>
        <ul>
          <li>
            <AppLogo app="DoorDash" /> DoorDash <span className="obr-yes">Mapped</span>
          </li>
          <li>
            <AppLogo app="Grubhub" /> Grubhub <span className="obr-yes">Mapped</span>
          </li>
          <li className="is-miss">
            <AppLogo app="Uber Eats" /> Uber Eats <span className="obr-no">Not mapped</span>
          </li>
        </ul>
        <p className="obr-decide">Add one Uber Eats mapping to this location. Don’t create a new one.</p>
        <p className="obr-cap">Owned by another client? No</p>
      </div>
    ),
  },
  {
    key: "portal",
    title: "Open the Uber Eats portal",
    owner: "Browser layer",
    does: "The Uber Eats payments export doesn’t list 4127, but that export only shows stores with recent orders, so it proves nothing. The agent asks the portal itself, replaying the saved session through scripted browser steps: no screenshots, no model guessing where to click. The session has expired.",
    until: "The portal answers with the client’s store list. Not yet.",
    screen: (
      <div className="obr-browser">
        <div className="obr-browser-bar">
          <i />
          <i />
          <i />
          <span>merchants.ubereats.com/stores</span>
        </div>
        <ol className="obr-log">
          <li>Payments export: 4127 not listed</li>
          <li>Replaying the saved session…</li>
          <li className="is-bad">401 · session expired</li>
          <li className="is-warn">Login needed · the code goes to a phone</li>
        </ol>
      </div>
    ),
  },
  {
    key: "handoff",
    title: "Hand the login to a person",
    owner: "Credentials agent, then you",
    does: "The code goes to a phone, so no agent can finish this login. It opens a browser window and holds it, saves the run and tells the team. Had the code gone to an inbox the system is connected to, it would have finished alone: one measured refresh took 46 seconds with no human steps.",
    until: "A person enters the code and resumes. If nobody does within 30 minutes, it asks again.",
    later: "Today the run waits in a live session. Next, a saved checkpoint lets the wait survive a restart or a redeploy.",
    screen: (
      <div className="obr-wait">
        <div className="obr-notif">
          <b>Waiting on you</b>
          <span>Corner Burger · Uber Eats login. Enter the code in the held window.</span>
        </div>
        <div className="obr-states">
          <span className="is-done">Running</span>
          <span aria-hidden>→</span>
          <span className="is-on">Paused, saved</span>
          <span aria-hidden>→</span>
          <span>Reminder at 30:00</span>
        </div>
      </div>
    ),
  },
  {
    key: "resume",
    title: "Resume where it stopped",
    owner: "Credentials agent",
    does: "The run picks up after the login, not from the beginning: steps 1 to 5 are not repeated. It refreshes the saved session and asks the portal again. Store 4127 is live on this account.",
    until: "The portal returns the client’s store names, and 4127 is among them.",
    screen: (
      <ol className="obr-log obr-log--card">
        <li>Resumed at step 6 · nothing before it repeated</li>
        <li>Session refreshed</li>
        <li className="is-ok">Portal check · 14 stores returned</li>
        <li className="is-ok">Store 4127 · live</li>
      </ol>
    ),
  },
  {
    key: "map",
    title: "Map the store, queue its reports",
    owner: "Add-stores agent",
    does: "Adds one Uber Eats mapping to the existing location and turns Uber Eats on for it, in one database transaction that also queues the five Uber Eats reports. It only queues them; the existing scraper picks them up on its own. The write is refused if the location changed since the agent read it.",
    until: "The transaction commits.",
    later: "Today I approve this write before it runs. Next, the queued work goes through an outbox, so a crash can’t leave it half done.",
    screen: (
      <div className="obr-txn">
        <p className="obr-cap">One transaction</p>
        <ul>
          <li>
            <AppLogo app="Uber Eats" /> Mapping added to location 4127
          </li>
          <li>Uber Eats turned on for this location</li>
          <li>5 Uber Eats reports queued</li>
        </ul>
        <p className="obr-commit">Committed together</p>
      </div>
    ),
  },
  {
    key: "verify",
    title: "Verify, then mark the row",
    owner: "Supervisor",
    does: "Re-checks every write it claims to have made, then marks the row done, finding it by its content. If someone re-sorted the sheet meanwhile, it finds the row again first.",
    until: "Every check passes. Otherwise the row goes to a review queue and the sheet is left alone.",
    screen: (
      <ul className="obr-checks">
        <li>
          <Ok /> 3 mappings = 1 store × 3 apps
        </li>
        <li>
          <Ok /> Portal session check passes
        </li>
        <li>
          <Ok /> 5 reports queued
        </li>
        <li>
          <Ok /> Row unchanged since it was read
        </li>
        <li className="obr-done">Row marked done</li>
      </ul>
    ),
  },
];

const HANDOFF = STEPS.findIndex((s) => s.key === "handoff");

export function OnboardRun() {
  const reduce = useReducedMotion();
  const [at, setAt] = useState(0);
  const [entered, setEntered] = useState(false);
  const step = STEPS[at];
  const last = at === STEPS.length - 1;
  const blocked = (i: number) => i > HANDOFF && !entered;

  const next = () => {
    if (last) {
      setAt(0);
      setEntered(false);
      return;
    }
    if (at === HANDOFF) setEntered(true);
    setAt(at + 1);
  };

  const label = last ? "Run it again" : at === HANDOFF ? "Enter the code and resume" : "Next step";

  return (
    <div className="demo obr">
      <div className="demo-bar">
        <span className="demo-ctrl-k">
          Step {at + 1} of {STEPS.length}
        </span>
        <button type="button" className={cx("demo-btn", at === HANDOFF && "obr-cta")} onClick={next}>
          {last && <ReplayIcon />}
          {label}
        </button>
      </div>
      <div className="obr-body">
        <ol className="obr-list" aria-label="Steps in this run">
          {STEPS.map((s, i) => (
            <li key={s.key}>
              <button
                type="button"
                className={cx(
                  "obr-item",
                  i === at && "is-on",
                  i < at && "is-done",
                  i === HANDOFF && i === at && "is-wait",
                )}
                aria-current={i === at ? "step" : undefined}
                disabled={blocked(i)}
                onClick={() => setAt(i)}
              >
                <span className="obr-n">{i < at ? <CheckIcon aria-hidden /> : i + 1}</span>
                <span className="obr-t">
                  {s.title}
                  <small>{s.owner}</small>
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
              <div className="obr-screen">{step.screen}</div>
              <p className="obr-does">{step.does}</p>
              <p className="obr-until">
                <b>Continues when</b> {step.until}
              </p>
              {step.later && <p className="obr-later">{step.later}</p>}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
      <p className="demo-foot">
        Today these agents run as Claude Code skills and a person approves every production write. Client name and store
        number are changed.
      </p>
    </div>
  );
}
