"use client";

import { useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cx } from "@/lib/cx";
import { SiteLogo } from "@/components/site/Logos";
import { CheckIcon, PowerIcon, ReplayIcon } from "@/components/site/Icons";
import s from "./ListingWatchRun.module.css";

/**
 * One listing outage, step by step: a host pause on Site B, found by the sweep,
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

const HOME = "Juniper Cabin · home 4417";

const XIcon = (p: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" aria-hidden className={p.className}>
    <path d="M7 7l10 10M17 7 7 17" />
  </svg>
);

/** The example home’s listing photo, drawn: a cabin among pines. Not a real property. */
export function CabinPhoto({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 48" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <rect width="64" height="48" fill="#cfe2ea" />
      <circle cx="52" cy="10" r="4.5" fill="#f7e6b5" />
      <path d="M0 29q16-10 32-3t32-3v25H0z" fill="#a8c69a" />
      <path d="M0 35q20-6 40-1t24-1v15H0z" fill="#7cab72" />
      <path d="M5 37 10 21l5 16zM11 38l4-12 4 12z" fill="#2f5d46" />
      <path d="M49 37l4.5-13L58 37zM55 38l4-11 4 11z" fill="#3a6c51" />
      <rect x="39" y="15.5" width="2.6" height="6" fill="#4a3026" />
      <path d="M23 26h21v13H23z" fill="#b27b4f" />
      <path d="M19.5 27.5 33.5 14l14 13.5z" fill="#5a3a2c" />
      <path d="M31.2 20.5h4.6v4.3h-4.6z" fill="#ffd27a" />
      <path d="M25.5 29.5h5.5v4.2h-5.5z" fill="#ffd27a" />
      <path d="M36 30.5h4.5V39H36z" fill="#6a4331" />
      <path d="M36 39q-1 5-5 9h9q0-4.5.5-9z" fill="#d9caa7" />
    </svg>
  );
}

/** The listing photo with Site B’s mark on its corner, the way a host dashboard shows it. */
function ListingPic() {
  return (
    <span className={s.pic}>
      <CabinPhoto />
      <SiteLogo site="Site B" />
    </span>
  );
}

const WEEK = ["M", "T", "W", "T", "F", "S", "S"];
/** Stays already booked in the next 14 nights, as grid columns [first, end). Every other night is open. */
const STAYS: Array<[number, number]> = [
  [1, 4],
  [9, 12],
];
const BOOKED = new Set(STAYS.flatMap(([a, b]) => Array.from({ length: b - a }, (_, i) => a + i)));

/** The next two weeks of the home’s calendar. Open nights are hidden while the listing is paused. */
function Nights({ live }: { live?: boolean }) {
  return (
    <div className={cx(s.cal, live && s.calLive)}>
      <p className={s.calHead}>
        <span>Next 14 nights</span>
        <b>{live ? "Open nights bookable again" : "Open nights hidden from guests"}</b>
      </p>
      <div className={s.nights} aria-hidden>
        {Array.from({ length: 14 }, (_, i) => (
          <span key={`d${i}`} className={s.day} style={{ gridRow: 1, gridColumn: i + 1 }}>
            {WEEK[i % 7]}
          </span>
        ))}
        {STAYS.map(([a, b]) => (
          <span key={`s${a}`} className={s.stay} style={{ gridRow: 2, gridColumn: `${a} / ${b}` }}>
            Booked
          </span>
        ))}
        {Array.from({ length: 14 }, (_, i) => i + 1)
          .filter((n) => !BOOKED.has(n))
          .map((n) => (
            <i key={`n${n}`} className={s.night} style={{ gridRow: 2, gridColumn: n }} />
          ))}
      </div>
    </div>
  );
}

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
          <b>Listing Monitor</b>
          <span className={s.app}>App</span>
          <span className={s.ts}>{time}</span>
        </p>
        {children}
      </div>
    </div>
  );
}

/* ---------- Step screens ---------- */

function ListingCard() {
  return (
    <div className={s.listing}>
      <div className={s.listingHead}>
        <ListingPic />
        <span className={s.listingName}>
          <b>Juniper Cabin</b>
          <small>Home 4417 · Site B · paused at 2:00 pm</small>
        </span>
        <span className={cx(s.pill, s.warn)}>Paused</span>
      </div>
      <Nights />
      <dl className={s.facts}>
        <div>
          <dt>New bookings</dt>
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
          <dd>Site B listing status · full sweep</dd>
        </div>
        <div className={s.hl}>
          <dt>Status</dt>
          <dd>Paused</dd>
        </div>
        <div>
          <dt>Reason</dt>
          <dd>“Paused by the host.”</dd>
        </div>
        <div>
          <dt>Area-wide hold</dt>
          <dd>No</dd>
        </div>
        <div>
          <dt>Calendar</dt>
          <dd>Open nights ahead · no owner block</dd>
        </div>
        <div className={s.good}>
          <dt>Matched by</dt>
          <dd>Site B listing ID → {HOME}</dd>
        </div>
        <div className={s.hl}>
          <dt>Verdict</dt>
          <dd>Outage</dd>
        </div>
      </dl>
      <p className={s.cap}>No browser opened. One pass covers every enrolled listing.</p>
    </>
  );
}

function Alert() {
  return (
    <>
      <div className={s.slack}>
        <p className={s.chan}># listing-alerts</p>
        <Bot time="2:07 PM">
          <p className={s.body}>
            <SiteLogo site="Site B" /> <b>{HOME}</b> is paused on Site B.
          </p>
          <p className={s.quote}>Reason: “Paused by the host.”</p>
          <span className={s.open}>Open listing</span>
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
                  Paused for a reason it knows is safe<small>“Paused by the host.”</small>
                </span>
              </li>
              <li>
                <CheckIcon className={s.yes} />
                <span>
                  Bookable dates ahead<small>Not an owner block, a seasonal closure, offboarded or mid-maintenance</small>
                </span>
              </li>
              <li>
                <CheckIcon className={s.yes} />
                <span>
                  Clean home match<small>By Site B listing ID, not a unit number another building shares</small>
                </span>
              </li>
              <li>
                <CheckIcon className={s.yes} />
                <span>No failed attempt on this incident</span>
              </li>
              <li>
                <CheckIcon className={s.yes} />
                <span>
                  The normal resume control<small>Confirmed in the host dashboard itself, right before the click</small>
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
                <span>Bookable dates ahead</span>
              </li>
              <li>
                <CheckIcon className={s.yes} />
                <span>Clean home match</span>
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
                <span className={s.thumbRow}>
                  <CabinPhoto />
                  <span className={s.thumbLines}>
                    <i />
                    <i />
                    <i />
                  </span>
                </span>
                <i />
              </span>
              <span className={s.shotMeta}>
                <b>Proof, not a guess</b>
                The browser layer opens the host dashboard and screenshots the real state. A vision model reads the
                banner; the image is attached to the incident and a person decides.
              </span>
            </div>
            <p className={s.cap}>The run continues with the clean pause.</p>
          </>
        )}
      </Swap>
    </>
  );
}

function HostDashboard() {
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
        <span>Site B host dashboard</span>
      </div>
      <div className={s.dash}>
        <div className={s.listingRow}>
          <ListingPic />
          <span className={s.listingName}>
            <b>Juniper Cabin</b>
            <small>Home 4417 · listing status</small>
          </span>
          <span className={s.flip}>
            <span className={cx(s.pill, on ? s.ok : s.warn)} aria-live="polite">
              {on ? "Listed" : "Paused"}
            </span>
            <span className={cx(s.switch, on && s.switchOn)} aria-hidden />
          </span>
        </div>
        <Nights live={on} />
        <ol className="obr-log">
          <li>Host dashboard · the login that holds this home</li>
          <li>Normal resume control found</li>
          <li>Scripted reactivation flow · known page elements</li>
          <li className={on ? "is-ok" : undefined}>{on ? "Listing live · fix recorded as a claim" : "Running…"}</li>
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
      <span className={cx(s.pill, s.ok)}>listed</span>
    ) : c === "off" ? (
      <span className={cx(s.pill, s.bad)}>paused</span>
    ) : (
      <span className={cx(s.pill, s.quiet)}>closed · owner block</span>
    );
  return (
    <>
      <Choices<VerifyCase>
        label="What did Site B say?"
        value={c}
        onChange={setC}
        options={[
          { v: "on", label: "Listed" },
          { v: "off", label: "Still paused" },
          { v: "closed", label: "Closed" },
        ]}
      />
      <Swap k={c}>
        <p className={s.live}>
          <span>Live read · home 4417 →</span>
          {read}
        </p>
        <div className={s.slack}>
          <p className={s.chan}># listing-alerts · incident thread</p>
          <p className={s.parent}>
            <SiteLogo site="Site B" /> {HOME} is paused on Site B.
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
                  <span className={s.loud}>NOT ON.</span> The fix was claimed a minute ago and Site B still says paused.
                </p>
              )}
              {c === "closed" && (
                <p className={s.body}>
                  The home is blocked for an owner stay right now, so it can’t be confirmed on. No action needed.
                </p>
              )}
            </Bot>
          </div>
        </div>
        <p className={s.cap}>
          {c === "on" && "No tag, nothing for anyone to do."}
          {c === "off" && "Loud on purpose, and only after a live read. Automatic attempts stop here; a person takes it."}
          {c === "closed" && "A note, no tag. A home that’s closed on purpose isn’t an error."}
        </p>
      </Swap>
    </>
  );
}

function Record() {
  const rows: Array<[string, string, string, string]> = [
    ["2:00 pm", "Paused, nobody told", "Bookings stop", s.tlWarn],
    ["2:07 pm", "Found by the sweep", "Alert posted with Site B’s reason", s.tlWarn],
    ["Gate", "Known-safe pause", "Clean reason, bookable dates, clean match", s.tlInfo],
    ["Fix", "Turned back on", "Scripted browser, known steps", s.tlInfo],
    ["+1 min", "Verified ON by bot", "Live read: listed", s.tlOk],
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
      <p className={s.cap}>
        Without monitoring, a pause like this often runs two to four hours, until someone next checks the host dashboard.
        That figure is an estimate.
      </p>
    </>
  );
}

const STEPS: Step[] = [
  {
    key: "dark",
    time: "2:00 pm",
    title: "The listing goes dark",
    owner: "Nobody knows yet",
    does: "A teammate pauses the Site B listing to stop new bookings while a double booking is sorted out. The clash is fixed, and nobody turns the listing back on. Site B shows no error and sends no email. Guests searching those dates simply book other homes.",
    until: "The next status sweep reaches this listing. Sweeps run every 15 minutes.",
    screen: <ListingCard />,
  },
  {
    key: "sweep",
    time: "2:07 pm",
    title: "The sweep reads Site B",
    owner: "Status sweep",
    does: "Every 15 minutes a sweep reads the status of every enrolled listing on each booking site. This one reads as paused, with Site B’s own reason attached. It matches exactly one enrolled home by its Site B listing ID, not by its title or unit number.",
    until: "The listing matches one enrolled home and the reason is a real outage. An area-wide hold, a home closed on purpose or one dark for a long stretch stops here, quietly.",
    screen: <SweepRead />,
  },
  {
    key: "alert",
    time: "2:07 pm",
    title: "Alert, in Site B’s own words",
    owner: "Status sweep, then a database trigger",
    does: "It writes one incident row and posts one Slack message naming the home, the listing and Site B’s reason. Writing that row is the event: a database trigger books two response checks, at 5 and 10 minutes, to make sure someone acts. Another alert for the same listing soon after books nothing new.",
    until: "The incident row exists and both checks are saved in the database, so a restart can’t lose them.",
    screen: <Alert />,
  },
  {
    key: "gate",
    title: "Fix it, or hand it to a person?",
    owner: "Agent · the safe-fix gate",
    does: "Turning a listing back on is only safe when the reason is clear. Switching on a listing the site turned off for cause could make things worse. So the agent acts on its own only when every condition holds, and anything else goes to a person. Try the other answers.",
    until: "Every known-safe condition holds. If one doesn’t, the agent doesn’t touch the listing.",
    screen: <Gate />,
  },
  {
    key: "fix",
    title: "The browser layer turns it back on",
    owner: "Browser layer · scripted",
    does: "The agent makes the click a person would have made. It opens the Site B host dashboard that holds this home, and an extension runs a scripted flow on known page elements: no model guessing where to click, and the same steps every time.",
    until: "The flow finishes and the fix is recorded. A click is only a claim; the next steps decide whether it’s true.",
    screen: <HostDashboard />,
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
    title: "Check the fix against Site B",
    owner: "Verification check",
    does: "A minute after the fix, it reads the live status of this one listing, and only reads as far as it needs to find it, so the check stays cheap. In this run Site B says listed, so it posts “Verified ON by bot” in the incident thread. Nobody has to prove the fix worked; the check proves it.",
    untilLabel: "Confirmed when",
    until: "Site B itself says the listing is live. Try the other answers: a fix that didn’t take is loud, and a closed home gets a note, not a tag.",
    screen: <Verify />,
  },
  {
    key: "close",
    time: "+5, +10 min",
    title: "Close quietly, keep the record",
    owner: "Verification and response checks",
    does: "At 5 and 10 minutes it reads Site B again. Still listed, so it says nothing: a confirmed fix doesn’t need a second announcement. The response checks find the incident handled and close quietly. Every step is a saved event on the incident, in sequence, so the whole thing can be replayed.",
    untilLabel: "Confirmed when",
    until: "Every live read agrees the listing is on, and nobody is owed a message.",
    screen: <Record />,
  },
];

export function ListingWatchRun() {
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
        A typical host pause, shown the way the live system handles it. The home, the reason text and the clock times are
        illustrative; the checks, the gate and the sequence of steps are the real ones.
      </p>
    </div>
  );
}
