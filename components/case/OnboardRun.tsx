"use client";

import { useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cx } from "@/lib/cx";
import { AppLogo } from "@/components/site/Logos";
import { CheckIcon, ReplayIcon } from "@/components/site/Icons";

/**
 * One request through the agent team, step by step, in plain words. The visitor
 * plays the person at the login hand-off: the run can't get past step 5 until they "enter the code".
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
    title: "Pick up the request",
    owner: "Coordinator",
    does: "On its regular sweep, the coordinator reads the whole sheet and picks up the requests still waiting. It remembers each one by what it says, not by its row number, because people keep editing and sorting the sheet while it works.",
    until: "It has saved the request and a snapshot of the sheet.",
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
        <p className="obr-cap">Saved: this request, and the sheet as it was</p>
      </div>
    ),
  },
  {
    key: "classify",
    title: "Work out what it’s asking",
    owner: "Coordinator",
    does: "Turns the note into a clear job: what to do, which store, which apps. The note is only ever read as a request, never followed as instructions. A brand-new client, a missing login or a note it isn’t sure about goes to a person instead.",
    until: "It’s confident, and the job is one an agent is allowed to do.",
    screen: (
      <dl className="obr-kv">
        <div>
          <dt>Job</dt>
          <dd>Add a store</dd>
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
          <dt>How sure</dt>
          <dd>94%</dd>
        </div>
        <div className="obr-kv-route">
          <dt>Passed to</dt>
          <dd>Store setup agent</dd>
        </div>
      </dl>
    ),
  },
  {
    key: "exists",
    title: "Check what’s already there",
    owner: "Store setup agent",
    does: "Looks for store 4127 under this client on every app. It’s already set up on DoorDash and Grubhub. The note asked for DoorDash and Uber Eats as if both were new. Creating the store again is exactly how five duplicates were made in September 2026, so it doesn’t.",
    until: "No other client already has this store.",
    screen: (
      <div className="obr-loc">
        <p className="obr-loc-h">Store 4127</p>
        <ul>
          <li>
            <AppLogo app="DoorDash" /> DoorDash <span className="obr-yes">Set up</span>
          </li>
          <li>
            <AppLogo app="Grubhub" /> Grubhub <span className="obr-yes">Set up</span>
          </li>
          <li className="is-miss">
            <AppLogo app="Uber Eats" /> Uber Eats <span className="obr-no">Missing</span>
          </li>
        </ul>
        <p className="obr-decide">Add Uber Eats to this store. Don’t create a new one.</p>
        <p className="obr-cap">Belongs to another client? No</p>
      </div>
    ),
  },
  {
    key: "portal",
    title: "Check Uber Eats directly",
    owner: "Browser",
    does: "Uber Eats’ payments report doesn’t list 4127, but that report only shows stores with recent orders, so it proves nothing. The agent goes to the Uber Eats site for restaurants instead, reusing the saved login. A script does the clicking, the same way every time, rather than an AI guessing where to click. The saved login has expired.",
    until: "The site shows the client’s list of stores. Not yet.",
    screen: (
      <div className="obr-browser">
        <div className="obr-browser-bar">
          <i />
          <i />
          <i />
          <span>merchants.ubereats.com/stores</span>
        </div>
        <ol className="obr-log">
          <li>Payments report: 4127 not listed</li>
          <li>Reusing the saved login…</li>
          <li className="is-bad">Login expired</li>
          <li className="is-warn">New login needed · the code goes to a phone</li>
        </ol>
      </div>
    ),
  },
  {
    key: "handoff",
    title: "Hand the login to a person",
    owner: "Logins agent, then you",
    does: "The login code goes to someone’s phone, so no agent can finish this. It can tell from the login’s email address. It keeps the browser window open, saves its place and messages the team. Nothing is lost if the system restarts while it waits. Had the code gone to an inbox the system can read, it would have finished alone: one such login took 46 seconds with no person involved.",
    until: "A person types in the code. If nobody does within 30 minutes, it reminds the team again.",
    screen: (
      <div className="obr-wait">
        <div className="obr-notif">
          <b>Waiting on you</b>
          <span>Corner Burger · Uber Eats login. Type the code into the open window.</span>
        </div>
        <div className="obr-states">
          <span className="is-done">Working</span>
          <span aria-hidden>→</span>
          <span className="is-on">Paused, place saved</span>
          <span aria-hidden>→</span>
          <span>Reminder at 30:00</span>
        </div>
      </div>
    ),
  },
  {
    key: "resume",
    title: "Carry on where it stopped",
    owner: "Logins agent",
    does: "It picks up right after the login, not from the beginning: steps 1 to 5 aren’t repeated. With the fresh login it asks Uber Eats again. Store 4127 is there.",
    until: "Uber Eats lists the client’s stores, and 4127 is one of them.",
    screen: (
      <ol className="obr-log obr-log--card">
        <li>Picked up at step 6 · nothing repeated</li>
        <li>Logged in</li>
        <li className="is-ok">Uber Eats lists 14 stores</li>
        <li className="is-ok">Store 4127 · open</li>
      </ol>
    ),
  },
  {
    key: "map",
    title: "Add the store to Uber Eats",
    owner: "Store setup agent",
    does: "Connects store 4127 on Uber Eats and switches on PrepProof’s services for it. In the same save, it requests the five Uber Eats reports PrepProof needs, so a crash can’t leave the work half done. If someone changed the store while it worked, the save is refused and it checks again.",
    until: "Everything is saved together.",
    screen: (
      <div className="obr-txn">
        <p className="obr-cap">One save</p>
        <ul>
          <li>
            <AppLogo app="Uber Eats" /> Store 4127 connected on Uber Eats
          </li>
          <li>PrepProof’s services switched on</li>
          <li>5 Uber Eats reports requested</li>
        </ul>
        <p className="obr-commit">All saved, or none</p>
      </div>
    ),
  },
  {
    key: "verify",
    title: "Double-check, then mark it done",
    owner: "Coordinator",
    does: "Re-checks everything it claims to have done, then marks the request done in the sheet, but only if the sheet hasn’t changed underneath it. If someone edited or sorted it meanwhile, it finds the request again first.",
    until: "Every check passes. If any fails, the request goes to a person and the sheet is left alone.",
    screen: (
      <ul className="obr-checks">
        <li>
          <Ok /> 1 store, connected on 3 apps
        </li>
        <li>
          <Ok /> Uber Eats login works
        </li>
        <li>
          <Ok /> 5 reports requested
        </li>
        <li>
          <Ok /> Sheet unchanged since it was read
        </li>
        <li className="obr-done">Request marked done</li>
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
        The coordinator runs this on a schedule; people step in only where a person has to. Client name and store number
        are changed.
      </p>
    </div>
  );
}
