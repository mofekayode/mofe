"use client";

import { useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cx } from "@/lib/cx";
import { AppLogo } from "@/components/site/Logos";
import { CheckIcon, PowerIcon, ReplayIcon } from "@/components/site/Icons";
import s from "./AlwaysOnRun.module.css";

/**
 * One Always-On event, step by step: a merchant pause, found by the sweep,
 * judged known-safe, turned back on by the browser layer and verified live.
 * Steps 4 and 7 let the visitor try the other answers the system handles.
 */

type Step = {
  key: string;
  time?: string;
  title: string;
  owner: string;
  does: ReactNode;
  untilLabel?: string;
  until: ReactNode;
  screen: ReactNode;
};

const STORE = "Sunset Wings · store 2186";

const XIcon = (p: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" aria-hidden className={p.className}>
    <path d="M7 7l10 10M17 7 7 17" />
  </svg>
);

function Choices<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: Array<{ v: T; label: string }>;
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className={s.whatif} role="radiogroup" aria-label={label}>
      <span className={s.whatifK} aria-hidden>
        {label}
      </span>
      {options.map((o) => (
        <button
          key={o.v}
          type="button"
          role="radio"
          aria-checked={value === o.v}
          className={s.opt}
          onClick={() => onChange(o.v)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Fades between what-if answers; instant when reduced motion is on. */
function Swap({ k, children }: { k: string; children: ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={k}
        initial={reduce ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={reduce ? undefined : { opacity: 0, y: -4, transition: { duration: 0.1 } }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

function Bot({ time, children }: { time: string; children: ReactNode }) {
  return (
    <div className={s.msg}>
      <span className={s.av} aria-hidden>
        <PowerIcon />
      </span>
      <div>
        <p className={s.who}>
          <b>Always-On</b>
          <span className={s.app}>App</span>
          <span className={s.ts}>{time}</span>
        </p>
        {children}
      </div>
    </div>
  );
}

/* ---------- Step screens ---------- */

function Storefront() {
  return (
    <div className={s.store}>
      <div className={s.storeHead}>
        <AppLogo app="DoorDash" />
        <span className={s.storeName}>
          <b>Sunset Wings</b>
          <small>Store 2186 · DoorDash · paused at 2:00 pm</small>
        </span>
        <span className={cx(s.pill, s.warn)}>Paused</span>
      </div>
      <dl className={s.facts}>
        <div>
          <dt>New orders</dt>
          <dd>None</dd>
        </div>
        <div>
          <dt>Error shown</dt>
          <dd>None</dd>
        </div>
        <div>
          <dt>People told</dt>
          <dd>Nobody</dd>
        </div>
      </dl>
    </div>
  );
}

function SweepRead() {
  return (
    <>
      <dl className={s.read}>
        <div>
          <dt>Source</dt>
          <dd>DoorDash merchant API · saved session</dd>
        </div>
        <div className={s.hl}>
          <dt>Status</dt>
          <dd>3 · paused</dd>
        </div>
        <div>
          <dt>Reason</dt>
          <dd>“Store marked paused by merchant.”</dd>
        </div>
        <div>
          <dt>Area shutdown</dt>
          <dd>No</dd>
        </div>
        <div>
          <dt>Opening hours</dt>
          <dd>Inside them</dd>
        </div>
        <div className={s.good}>
          <dt>Matched by</dt>
          <dd>DoorDash store ID → {STORE}</dd>
        </div>
        <div className={s.hl}>
          <dt>Verdict</dt>
          <dd>Outage</dd>
        </div>
      </dl>
      <p className={s.cap}>No browser opened. One fleet pass covers every enrolled store.</p>
    </>
  );
}

function Alert() {
  return (
    <>
      <div className={s.slack}>
        <p className={s.chan}># alwayson-automation</p>
        <Bot time="2:07 PM">
          <p className={s.body}>
            <AppLogo app="DoorDash" /> <b>{STORE}</b> is paused on DoorDash.
          </p>
          <p className={s.quote}>Reason: “Store marked paused by merchant.”</p>
          <span className={s.open}>Open store</span>
        </Bot>
      </div>
      <div className={s.booked}>
        <span>Response checks booked</span>
        <span className={s.slot}>
          <b>+5</b> 2:12 pm
        </span>
        <span className={s.slot}>
          <b>+10</b> 2:17 pm
        </span>
      </div>
    </>
  );
}

type GateCase = "clean" | "unknown" | "odd";

function Gate() {
  const [c, setC] = useState<GateCase>("clean");
  return (
    <>
      <Choices<GateCase>
        label="What did it find?"
        value={c}
        onChange={setC}
        options={[
          { v: "clean", label: "Clean pause" },
          { v: "unknown", label: "Unknown reason" },
          { v: "odd", label: "Odd screen" },
        ]}
      />
      <Swap k={c}>
        {c === "clean" && (
          <>
            <ul className={s.checks}>
              <li>
                <CheckIcon className={s.yes} />
                <span>
                  Paused for a reason it knows is safe<small>“Store marked paused by merchant.”</small>
                </span>
              </li>
              <li>
                <CheckIcon className={s.yes} />
                <span>
                  Inside opening hours<small>Not closed, offboarded or mid-maintenance</small>
                </span>
              </li>
              <li>
                <CheckIcon className={s.yes} />
                <span>
                  Clean store match<small>By DoorDash store ID, not a number another brand shares</small>
                </span>
              </li>
              <li>
                <CheckIcon className={s.yes} />
                <span>No failed attempt on this incident</span>
              </li>
              <li>
                <CheckIcon className={s.yes} />
                <span>
                  The normal resume control<small>Confirmed in the portal itself, right before the click</small>
                </span>
              </li>
            </ul>
            <p className={s.verdict}>
              Known-safe: the agent turns it back on.
              <small>Then it checks its own work exactly the way it checks a person’s.</small>
            </p>
          </>
        )}
        {c === "unknown" && (
          <>
            <ul className={s.checks}>
              <li>
                <XIcon className={s.no} />
                <span>
                  Paused for a reason it knows is safe<small>Deactivated, for a reason that isn’t in the known-safe set</small>
                </span>
              </li>
              <li>
                <CheckIcon className={s.yes} />
                <span>Inside opening hours</span>
              </li>
              <li>
                <CheckIcon className={s.yes} />
                <span>Clean store match</span>
              </li>
            </ul>
            <p className={cx(s.verdict, s.verdictHand)}>
              Not safe to act. A person decides.
              <small>
                It might be a compliance or quality hold. The response checks nudge the on-call teammate at 5 minutes and
                escalate to me at 10.
              </small>
            </p>
            <p className={s.cap}>The run continues with the clean pause.</p>
          </>
        )}
        {c === "odd" && (
          <>
            <ul className={s.checks}>
              <li>
                <XIcon className={s.no} />
                <span>
                  A state it can explain<small>An unrecognized status, or a read that contradicts the last one</small>
                </span>
              </li>
            </ul>
            <div className={s.shot}>
              <span className={s.thumb} aria-hidden>
                <i className={s.banner} />
                <i />
                <i />
                <i />
              </span>
              <span className={s.shotMeta}>
                <b>Proof, not a guess</b>
                The browser layer opens the portal and screenshots the real state. A vision model reads the banner; the
                image is attached to the incident and a person decides.
                <code>alwayson-evidence/&lt;incident&gt;/</code>
              </span>
            </div>
            <p className={s.cap}>The run continues with the clean pause.</p>
          </>
        )}
      </Swap>
    </>
  );
}

function Portal() {
  const reduce = useReducedMotion();
  const [on, setOn] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setOn(true), reduce ? 0 : 1100);
    return () => window.clearTimeout(t);
  }, [reduce]);
  return (
    <div className="obr-browser">
      <div className="obr-browser-bar">
        <i />
        <i />
        <i />
        <span>merchant-portal.doordash.com</span>
      </div>
      <div className={s.portal}>
        <div className={cx(s.storeRow, s.storeHead)}>
          <AppLogo app="DoorDash" />
          <span className={s.storeName}>
            <b>Sunset Wings</b>
            <small>Store 2186 · store status</small>
          </span>
          <span className={s.flip}>
            <span className={cx(s.pill, on ? s.ok : s.warn)} aria-live="polite">
              {on ? "Open" : "Paused"}
            </span>
            <span className={cx(s.switch, on && s.switchOn)} aria-hidden />
          </span>
        </div>
        <ol className="obr-log">
          <li>This client’s Chrome profile · already signed in</li>
          <li>Normal resume control found</li>
          <li>Scripted reactivation flow · known page elements</li>
          <li className={on ? "is-ok" : undefined}>{on ? "Store open · fix recorded as a claim" : "Running…"}</li>
        </ol>
      </div>
    </div>
  );
}

function Ladder() {
  return (
    <>
      <p className={s.claim}>
        <span className={cx(s.pill, s.quiet)}>claimed</span>
        <span>
          by <b>the agent</b> · known-safe path
        </span>
      </p>
      <div className={s.ladder}>
        <div className={s.rung}>
          <b>+1 min</b>
          <p>
            <span className={s.rungOn}>If on</span>“Verified ON by bot”, close
          </p>
          <p>
            <span className={s.rungOff}>If off</span>“NOT ON”: tag the teammate and me, stop retrying
          </p>
        </div>
        <div className={s.rung}>
          <b>+5 min</b>
          <p>
            <span className={s.rungOn}>If on</span>Silent
          </p>
          <p>
            <span className={s.rungOff}>If off</span>Escalate: it went off again or never took
          </p>
        </div>
        <div className={s.rung}>
          <b>+10 min</b>
          <p>
            <span className={s.rungOn}>If on</span>Silent
          </p>
          <p>
            <span className={s.rungOff}>If off</span>Hold it open, hand it to me
          </p>
        </div>
      </div>
      <p className={s.cap}>Each check is a saved row with a due time, not just a timer in memory.</p>
    </>
  );
}

type VerifyCase = "on" | "off" | "closed";

function Verify() {
  const [c, setC] = useState<VerifyCase>("on");
  const read =
    c === "on" ? (
      <span className={cx(s.pill, s.ok)}>active</span>
    ) : c === "off" ? (
      <span className={cx(s.pill, s.bad)}>3 · paused</span>
    ) : (
      <span className={cx(s.pill, s.quiet)}>closed · outside its hours</span>
    );
  return (
    <>
      <Choices<VerifyCase>
        label="What did DoorDash say?"
        value={c}
        onChange={setC}
        options={[
          { v: "on", label: "Active" },
          { v: "off", label: "Still paused" },
          { v: "closed", label: "Closed" },
        ]}
      />
      <Swap k={c}>
        <p className={s.live}>
          <span>Live read · store 2186 →</span>
          {read}
        </p>
        <div className={s.slack}>
          <p className={s.chan}># alwayson-automation · incident thread</p>
          <p className={s.parent}>
            <AppLogo app="DoorDash" /> {STORE} is paused on DoorDash.
          </p>
          <div className={s.thread}>
            <Bot time="+1 min">
              {c === "on" && (
                <p className={cx(s.body, s.verified)}>
                  <CheckIcon />
                  Verified ON by bot
                </p>
              )}
              {c === "off" && (
                <p className={s.body}>
                  <span className={s.tag}>@on-call</span> <span className={s.tag}>@Mofe</span>{" "}
                  <span className={s.loud}>NOT ON.</span> The fix was claimed a minute ago and DoorDash still says paused.
                </p>
              )}
              {c === "closed" && (
                <p className={s.body}>The store is closed right now, so it can’t be confirmed on. No action needed.</p>
              )}
            </Bot>
          </div>
        </div>
        <p className={s.cap}>
          {c === "on" && "No tag, nothing for anyone to do."}
          {c === "off" && "Loud on purpose, and only after a live read. Automatic attempts stop here; a person takes it."}
          {c === "closed" && "A note, no tag. A store that’s legitimately closed isn’t an error."}
        </p>
      </Swap>
    </>
  );
}

function Record() {
  const rows: Array<[string, string, string, string]> = [
    ["2:00 pm", "Paused, nobody told", "Orders stop", s.tlWarn],
    ["2:07 pm", "Found by the sweep", "Alert posted with DoorDash’s reason", s.tlWarn],
    ["Gate", "Known-safe pause", "Clean reason, inside hours, clean match", s.tlInfo],
    ["Fix", "Turned back on", "Scripted browser, saved session", s.tlInfo],
    ["+1 min", "Verified ON by bot", "Live read: active", s.tlOk],
    ["+5, +10", "Still on", "Silent; response checks find it handled", s.tlOk],
    ["Closed", "Saved as ordered events", "Replayable from the dashboard", s.tlOk],
  ];
  return (
    <>
      <ol className={s.tl}>
        {rows.map(([t, b, sm, tone]) => (
          <li key={b} className={tone}>
            <span className={s.tlT}>{t}</span>
            <i aria-hidden />
            <span>
              <b>{b}</b>
              <small>{sm}</small>
            </span>
          </li>
        ))}
      </ol>
      <p className={s.cap}>Without monitoring, a pause like this often runs two to four hours, until the next manager check. That figure is an estimate.</p>
    </>
  );
}

const STEPS: Step[] = [
  {
    key: "dark",
    time: "2:00 pm",
    title: "The store goes dark",
    owner: "Nobody knows yet",
    does: "A manager pauses the DoorDash storefront to clear a backlog during a rush. The rush passes, and nobody un-pauses. DoorDash shows no error and sends no email. The orders simply go to other restaurants.",
    until: "The next status sweep reaches this store’s login. Sweeps run every 15 minutes.",
    screen: <Storefront />,
  },
  {
    key: "sweep",
    time: "2:07 pm",
    title: "The sweep reads DoorDash",
    owner: "Status sweep",
    does: "Every 15 minutes a sweep reads the status of every enrolled store on DoorDash and Uber Eats, replaying each login’s saved session into plain API calls. This store reads as paused, with DoorDash’s own reason attached. It matches exactly one enrolled store by its DoorDash ID, not by the number in its name.",
    until: "The store matches one enrolled location and the reason is a real outage. An area-wide shutdown, a store closed for the night or one dark for over a week stops here, quietly.",
    screen: <SweepRead />,
  },
  {
    key: "alert",
    time: "2:07 pm",
    title: "Alert, in DoorDash’s own words",
    owner: "Status sweep, then a database trigger",
    does: "It writes one incident row and posts one Slack message naming the restaurant, the store and DoorDash’s reason. Writing that row is the event: a database trigger books two response checks, at 5 and 10 minutes, to make sure someone acts. Another alert for the same store within 20 minutes books nothing new.",
    until: "The incident row exists and both checks are saved in the database, so a restart can’t lose them.",
    screen: <Alert />,
  },
  {
    key: "gate",
    title: "Fix it, or hand it to a person?",
    owner: "Agent · the safe-fix gate",
    does: "Turning a store back on is only safe when the reason is clear. Switching on a store the platform turned off for cause could make things worse. So the agent acts on its own only when every condition holds, and anything else goes to a person. Try the other answers.",
    until: "Every known-safe condition holds. If one doesn’t, the agent doesn’t touch the store.",
    screen: <Gate />,
  },
  {
    key: "fix",
    title: "The browser layer turns it back on",
    owner: "Browser layer · scripted",
    does: "The agent makes the click a person would have made. It opens this client’s own Chrome profile, which keeps the DoorDash session signed in for weeks, so there’s no login to trip bot defenses. An extension runs a scripted flow on known page elements: no model guessing where to click, and the same steps every time.",
    until: "The flow finishes and the fix is recorded. A click is only a claim; the next steps decide whether it’s true.",
    screen: <Portal />,
  },
  {
    key: "claim",
    title: "The claim starts a second clock",
    owner: "Database trigger",
    does: "Recording the fix fires a second trigger. It logs who claimed the fix, here the agent, and books three verification checks, at 1, 5 and 10 minutes. The agent’s fix gets exactly the checks a person’s fix gets.",
    until: "All three checks are saved with a due time. The service arms a timer for each and re-arms them from the saved rows if it restarts.",
    screen: <Ladder />,
  },
  {
    key: "verify",
    time: "+1 min",
    title: "Check the fix against DoorDash",
    owner: "Verification check",
    does: "A minute after the fix, it reads the live status of this one store. It pages the store list only until this store appears, so the check costs one or two requests. In this run DoorDash says active, so it posts “Verified ON by bot” in the incident thread. Nobody has to prove the fix worked; the check proves it.",
    untilLabel: "Confirmed when",
    until: "DoorDash itself says the store is active. Try the other answers: a fix that didn’t take is loud, and a closed store gets a note, not a tag.",
    screen: <Verify />,
  },
  {
    key: "close",
    time: "+5, +10 min",
    title: "Close quietly, keep the record",
    owner: "Verification and response checks",
    does: "At 5 and 10 minutes it reads DoorDash again. Still active, so it says nothing: a confirmed fix doesn’t need a second announcement. The response checks find the incident handled and close quietly. Every step is an ordered event on the incident, so the whole thing can be replayed.",
    untilLabel: "Confirmed when",
    until: "Every live read agrees the store is on, and nobody is owed a message.",
    screen: <Record />,
  },
];

export function AlwaysOnRun() {
  const reduce = useReducedMotion();
  const [at, setAt] = useState(0);
  const step = STEPS[at];
  const last = at === STEPS.length - 1;

  const next = () => setAt(last ? 0 : at + 1);

  return (
    <div className="demo obr">
      <div className="demo-bar">
        <span className="demo-ctrl-k">
          Step {at + 1} of {STEPS.length}
        </span>
        <button type="button" className="demo-btn" onClick={next}>
          {last && <ReplayIcon />}
          {last ? "Run it again" : "Next step"}
        </button>
      </div>
      <div className="obr-body">
        <ol className="obr-list" aria-label="Steps in this event">
          {STEPS.map((x, i) => (
            <li key={x.key}>
              <button
                type="button"
                className={cx("obr-item", i === at && "is-on", i < at && "is-done")}
                aria-current={i === at ? "step" : undefined}
                onClick={() => setAt(i)}
              >
                <span className="obr-n">{i < at ? <CheckIcon aria-hidden /> : i + 1}</span>
                <span className="obr-t">
                  {x.title}
                  <small>{x.time ? `${x.time} · ${x.owner}` : x.owner}</small>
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
              <p className="obr-owner">{step.time ? `${step.time} · ${step.owner}` : step.owner}</p>
              <h3 className="obr-title">{step.title}</h3>
              <div className="obr-screen">{step.screen}</div>
              <p className="obr-does">{step.does}</p>
              <p className="obr-until">
                <b>{step.untilLabel ?? "Continues when"}</b> {step.until}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
      <p className="demo-foot">
        A typical merchant pause, shown the way the live system handles it. The store and clock times are illustrative;
        the checks, the gate and the order of steps are the real ones.
      </p>
    </div>
  );
}
