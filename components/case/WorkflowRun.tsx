"use client";

import { useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cx } from "@/lib/cx";
import { SiteLogo } from "@/components/site/Logos";
import { CheckIcon, ReplayIcon } from "@/components/site/Icons";
import s from "./WorkflowRun.module.css";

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

function HouseIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" aria-hidden>
      <path
        d="M2.4 7.4 8 2.6l5.6 4.8v5.8a.9.9 0 0 1-.9.9H9.7V10.2H6.3v3.9H3.3a.9.9 0 0 1-.9-.9z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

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
          <span>Owner</span>
          <span>Note</span>
          <span>Home</span>
          <span>Status</span>
        </div>
        <div className="obr-sheet-r">
          <span>Bayview Homes</span>
          <span className="obr-note">“please add home 5208 on Site A and Site B”</span>
          <span>5208</span>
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
    does: "Turns the note into a clear job: what to do, which home, which booking sites. The note is only ever read as a request, never followed as instructions. A brand-new owner, a missing login or a note it isn’t sure about goes to a person instead.",
    until: "It’s confident, and the job is one an agent is allowed to do.",
    screen: (
      <dl className="obr-kv">
        <div>
          <dt>Job</dt>
          <dd>Add a home</dd>
        </div>
        <div>
          <dt>Home</dt>
          <dd>5208</dd>
        </div>
        <div>
          <dt>Sites</dt>
          <dd className="obr-apps">
            <SiteLogo site="Site A" /> Site A <SiteLogo site="Site B" /> Site B
          </dd>
        </div>
        <div>
          <dt>How sure</dt>
          <dd>94%</dd>
        </div>
        <div className="obr-kv-route">
          <dt>Passed to</dt>
          <dd>Home setup agent</dd>
        </div>
      </dl>
    ),
  },
  {
    key: "exists",
    title: "Check what’s already there",
    owner: "Home setup agent",
    does: "Looks for home 5208 under this owner on every booking site. It’s already set up on Site A and Site C. The note asked for Site A and Site B as if both were new. Creating the home again is how duplicates get made, so it doesn’t.",
    until: "No other owner already has this home.",
    screen: (
      <div className="obr-loc">
        <p className={cx("obr-loc-h", s.homeH)}>
          <HouseIcon className={s.house} />
          <span>Home 5208</span>
          <span className={s.owner}>· Bayview Homes</span>
        </p>
        <ul>
          <li>
            <SiteLogo site="Site A" /> Site A <span className="obr-yes">Set up</span>
          </li>
          <li>
            <SiteLogo site="Site C" /> Site C <span className="obr-yes">Set up</span>
          </li>
          <li className="is-miss">
            <SiteLogo site="Site B" /> Site B <span className="obr-no">Missing</span>
          </li>
        </ul>
        <p className="obr-decide">Add Site B to this home. Don’t create a new one.</p>
        <p className="obr-cap">Belongs to another owner? No</p>
      </div>
    ),
  },
  {
    key: "portal",
    title: "Check Site B directly",
    owner: "Browser",
    does: "Site B’s payout report doesn’t list 5208, but that report only shows homes with recent stays, so it proves nothing. The agent goes to Site B’s host dashboard instead. A script does the clicking, the same way every time, rather than an AI guessing where to click. The login has expired.",
    until: "The dashboard shows the owner’s list of homes. Not yet.",
    screen: (
      <div className="obr-browser">
        <div className="obr-browser-bar">
          <i />
          <i />
          <i />
          <span>Site B · host dashboard</span>
        </div>
        <ol className="obr-log">
          <li>Payout report: 5208 not listed</li>
          <li>Opening the listings page…</li>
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
          <span>Bayview Homes · Site B login. Type the code into the open window.</span>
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
    does: "It picks up right after the login, not from the beginning: steps 1 to 5 aren’t repeated. With the fresh login it asks Site B again. Home 5208 is there.",
    until: "Site B lists the owner’s homes, and 5208 is one of them.",
    screen: (
      <ol className="obr-log obr-log--card">
        <li>Picked up at step 6 · nothing repeated</li>
        <li>Logged in</li>
        <li className="is-ok">Site B lists 6 homes</li>
        <li className="is-ok">Home 5208 · listing live</li>
      </ol>
    ),
  },
  {
    key: "map",
    title: "Add the home to Site B",
    owner: "Home setup agent",
    does: "Connects home 5208 on Site B and switches on the team’s services for it. In the same save, it requests the Site B booking and payout reports the team needs, so a crash can’t leave the work half done. If someone changed the home while it worked, the save is refused and it checks again.",
    until: "Everything is saved together.",
    screen: (
      <div className="obr-txn">
        <p className="obr-cap">One save</p>
        <ul>
          <li>
            <SiteLogo site="Site B" /> Home 5208 connected on Site B
          </li>
          <li>The team’s services switched on</li>
          <li>Site B booking and payout reports requested</li>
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
          <Ok /> 1 home, connected on 3 sites
        </li>
        <li>
          <Ok /> Site B login works
        </li>
        <li>
          <Ok /> Reports requested
        </li>
        <li>
          <Ok /> Sheet unchanged since it was read
        </li>
        <li className="obr-done">Request marked done</li>
      </ul>
    ),
  },
];

const HANDOFF = STEPS.findIndex((x) => x.key === "handoff");

export function WorkflowRun() {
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
          {STEPS.map((x, i) => (
            <li key={x.key}>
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
        The coordinator runs this on a schedule; people step in only where a person has to. Client and industry details
        are changed.
      </p>
    </div>
  );
}
