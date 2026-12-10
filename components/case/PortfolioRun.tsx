"use client";

import { useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cx } from "@/lib/cx";
import { SiteLogo } from "@/components/site/Logos";
import { CheckIcon, ReplayIcon } from "@/components/site/Icons";
import s from "./PortfolioRun.module.css";

/**
 * One home the Monday sweep flagged, from the signal to the receipt. The
 * visitor plays the associate who takes the receipt at the end.
 */

type Ctx = { reduce: boolean; taken: boolean };

type Step = {
  key: string;
  title: string;
  owner: string;
  does: ReactNode;
  until: ReactNode;
  screen: (c: Ctx) => ReactNode;
};

const Ok = () => <CheckIcon className="obr-ok" aria-hidden />;

const DAYS = ["M", "T", "W", "T", "F", "S", "S"];

/** Cumulative new Site B bookings since the home's last one: expected at its own rate vs what arrived. */
function SilenceChart({ reduce }: { reduce: boolean }) {
  // Values 0..6 map into a 100×100 box with headroom; the axis runs over three weeks.
  const y = (v: number) => 90 - (v / 6) * 76;
  return (
    <figure className={s.chart} aria-label="Expected new bookings on Site B rise to about six over three weeks; none arrived.">
      <div className={s.plot}>
        <motion.svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden
          initial={reduce ? false : { clipPath: "inset(0 100% 0 0)" }}
          animate={{ clipPath: "inset(0 0% 0 0)" }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
        >
          {[0, 3, 6].map((v) => (
            <line key={v} className={s.grid} x1="0" x2="100" y1={y(v)} y2={y(v)} vectorEffect="non-scaling-stroke" />
          ))}
          <polygon className={s.gap} points={`0,${y(0)} 100,${y(6)} 100,${y(0)}`} />
          <line className={s.exp} x1="0" y1={y(0)} x2="100" y2={y(6)} vectorEffect="non-scaling-stroke" />
          <line className={s.act} x1="0" y1={y(0)} x2="100" y2={y(0)} vectorEffect="non-scaling-stroke" />
        </motion.svg>
        <span className={cx(s.lbl, s.lblExp)}>≈6 expected</span>
        <span className={cx(s.lbl, s.lblGap)}>never arrived</span>
        <span className={cx(s.lbl, s.lblAct)}>0 arrived</span>
      </div>
      <figcaption className={s.axis}>
        <span>Last Site B booking</span>
        <span>3 weeks later</span>
      </figcaption>
    </figure>
  );
}

const STEPS: Step[] = [
  {
    key: "signal",
    title: "Read every home",
    owner: "Weekly health sweep",
    does: "Every Monday the sweep reads every home’s bookings, payouts and claims and compares each home with its own recent history. Home 6034 usually takes about two new bookings a week on Site B, and its nights are open on the team’s calendar. None have come in for three weeks. At its own rate, about six should have. Similar homes nearby kept booking on Site B, so it isn’t the season.",
    until: "The silence is too unlikely to be luck for this home: about six were expected and none arrived.",
    screen: ({ reduce }) => (
      <div className={s.sig}>
        <p className={s.sigHead}>
          <SiteLogo site="Site B" /> Home 6034 · new bookings
          <small>vs its own usual rate</small>
        </p>
        <SilenceChart reduce={reduce} />
        <dl className={s.stats}>
          <div>
            <dt>bookings at similar homes nearby</dt>
            <dd>As usual</dd>
          </div>
          <div>
            <dt>new bookings, 3 weeks</dt>
            <dd className={s.warnTxt}>0</dd>
          </div>
          <div>
            <dt>expected at its own rate</dt>
            <dd>≈6</dd>
          </div>
          <div>
            <dt>chance it’s luck</dt>
            <dd>Very low</dd>
          </div>
        </dl>
      </div>
    ),
  },
  {
    key: "filters",
    title: "Rule out false alarms",
    owner: "Weekly health sweep",
    does: "A list nobody trusts gets ignored, so a home has to clear the filters before it reaches anyone: data still loading, small homes, reporting lag, homes we offboarded on purpose. This one clears them all and lands on the “Gone quiet” tab with the reason spelled out.",
    until: "Every filter passes. The home joins the investigation queue, keyed by home, problem and week, so it’s investigated once.",
    screen: () => (
      <div>
        <ul className="obr-checks">
          <li>
            <Ok /> This week’s data has landed: it looks like a normal week
          </li>
          <li>
            <Ok /> Not a small home: above the minimum volume
          </li>
          <li>
            <Ok /> Not reporting lag: that’s days, this is 3 weeks
          </li>
          <li>
            <Ok /> Not a home we offboarded on purpose
          </li>
        </ul>
        <div className={s.sheet}>
          <div className={s.sheetTabs}>
            <span className={s.tabOn}>Gone quiet</span>
          </div>
          <div className={s.sheetRow}>
            <span className={s.sheetHome}>
              <SiteLogo site="Site B" /> 6034
            </span>
            <span className={s.reason}>open, no new bookings · 0 in 3 wks · ≈6 expected · nearby homes still booking</span>
          </div>
        </div>
      </div>
    ),
  },
  {
    key: "rank",
    title: "Rank what could cause it",
    owner: "Investigator",
    does: "The database knows the bookings stopped, not why. A lost login, a wrong link, a snoozed or deactivated listing, a broken calendar sync and a genuinely quiet home all look the same from here. Each leaves a different mark in the host dashboard, so that’s where it looks.",
    until: "Every likely cause has a mark the host dashboard can show.",
    screen: () => (
      <div>
        <ol className={s.hyp}>
          {[
            ["Login lost", "A login wall"],
            ["Linked to the wrong home", "The page isn’t the linked home"],
            ["Snoozed by the owner", "A snoozed status, a “snoozed until” date"],
            ["Deactivated by the site", "A deactivated status and banner"],
            ["Calendar sync broken", "A sync warning, every night blocked"],
            ["Genuinely quiet", "A clean listing with open nights"],
          ].map(([cause, mark], i) => (
            <li key={cause}>
              <span className={s.hypN}>{i + 1}</span>
              <b>{cause}</b>
              <small>{mark}</small>
            </li>
          ))}
        </ol>
        <p className="obr-cap">Same symptom in the database. A different mark in the host dashboard.</p>
      </div>
    ),
  },
  {
    key: "open",
    title: "Open the dashboard as the right login",
    owner: "Investigator, on the browser layer",
    does: "It finds the login that covers home 6034 and reads Site B’s host dashboard through that existing, authorized login. It never signs in for itself: a login wall is a verdict for a person, not a task for the agent. Scripted steps, not a model, find the listing page.",
    until: "The account is confirmed as the one that holds this owner’s listing. If it can’t be, that is the verdict: could not confirm access.",
    screen: () => (
      <ol className={s.trace}>
        <li>
          <span>Covering login</span>
          <em>looked up for home 6034</em>
          <b>found</b>
        </li>
        <li>
          <span>Access</span>
          <em>the existing, authorized login</em>
          <b>ready</b>
        </li>
        <li>
          <span>Managed browser</span>
          <em>read-only, opens the Site B host dashboard</em>
          <b>open</b>
        </li>
        <li>
          <span>Signed in as</span>
          <em>account checked against the owner</em>
          <b>confirmed</b>
        </li>
        <li>
          <span>Listing page</span>
          <em>scripted steps on known selectors</em>
          <b>reached</b>
        </li>
      </ol>
    ),
  },
  {
    key: "look",
    title: "Look at the listing",
    owner: "Vision read",
    does: "It takes one screenshot, cropped to the listing’s status and calendar so no guest names or messages are captured, and a vision model reads it: a red banner, “Calendar sync stopped 3 weeks ago,” over a calendar with every night blocked. The dashboard’s own status says Listed, as the 15-minute sweep has seen all along. This is the run’s one vision call.",
    until: "The picture and the dashboard status are both in hand.",
    screen: () => (
      <div className={s.look}>
        <div className="obr-browser">
          <div className="obr-browser-bar">
            <i />
            <i />
            <i />
            <span>Site B host dashboard</span>
          </div>
          <div className={s.dash}>
            <div className={s.crop}>
              <span className={s.cropTag}>Captured</span>
              <p className={s.banner}>Calendar sync stopped 3 weeks ago. Nights stay blocked until it reconnects.</p>
              <p className={s.listingH}>
                <SiteLogo site="Site B" /> Home 6034
                <span className={s.listed}>Listed</span>
              </p>
              <div className={s.cal} role="img" aria-label="Calendar for the next two weeks: every night is blocked.">
                {DAYS.map((d, i) => (
                  <b key={i} aria-hidden>
                    {d}
                  </b>
                ))}
                {Array.from({ length: 14 }, (_, i) => (
                  <i key={i} aria-hidden />
                ))}
              </div>
              <p className={s.calCap}>
                <span>Next 14 nights</span>
                <b>All blocked</b>
              </p>
            </div>
            <div className={s.feed} aria-hidden>
              <span className={s.feedTag}>Reservations · not captured</span>
              <i />
              <i />
              <i />
            </div>
          </div>
        </div>
        <div className={s.vision}>
          <p className={s.visionH}>Vision read · 1 image</p>
          <dl>
            <div className={s.hit}>
              <dt>Banner</dt>
              <dd>“Calendar sync stopped 3 weeks ago.”</dd>
            </div>
            <div className={s.hit}>
              <dt>Calendar</dt>
              <dd>Every night blocked</dd>
            </div>
            <div>
              <dt>“Snoozed until” date</dt>
              <dd>None</dd>
            </div>
            <div>
              <dt>Login wall</dt>
              <dd>None</dd>
            </div>
          </dl>
          <p className={s.visionH}>Dashboard status</p>
          <dl>
            <div className={s.fine}>
              <dt>Status</dt>
              <dd>Listed</dd>
            </div>
          </dl>
          <p className={s.visionNote}>The status can’t see the calendar. The picture can.</p>
        </div>
      </div>
    ),
  },
  {
    key: "weigh",
    title: "Weigh the evidence",
    owner: "Investigator",
    does: "The banner and the blocked calendar point one way: Site B’s calendar sync broke, so no guest could book. The team’s calendar shows those nights open; Site B shows them blocked. The status says Listed, and that’s true: the listing is up, it just can’t be booked. It isn’t a quiet home, because the silence was too unlikely. It isn’t a lost login, because the dashboard opened under the right account. Had the inputs disagreed, confidence would drop and the case would go to a person.",
    until: "The verdict rests on positive evidence. Without it, the verdict is “genuinely quiet, no action”.",
    screen: () => (
      <div>
        <div className={s.ev}>
          <div>
            <span>Screenshot</span>
            <span>Sync-stopped banner, every night blocked</span>
            <b>Sync broken</b>
          </div>
          <div>
            <span>Dashboard status</span>
            <span>Listed</span>
            <b>Consistent</b>
          </div>
          <div>
            <span>Baseline</span>
            <span>0 new bookings in 3 weeks, ≈6 expected</span>
            <b>Not quiet</b>
          </div>
        </div>
        <ul className={s.out}>
          <li>Not a quiet home: far too unlikely to be luck, and nearby homes kept booking</li>
          <li>Not a lost login: the dashboard opened under the right account</li>
          <li>Not snoozed or deactivated: the status says Listed, with no “snoozed until” date</li>
        </ul>
        <div className={s.verdict}>
          <p className={s.verdictK}>Verdict</p>
          <p className={s.verdictV}>Calendar sync broken on Site B</p>
          <p className={s.verdictC}>High confidence</p>
        </div>
      </div>
    ),
  },
  {
    key: "receipt",
    title: "Hand the team a receipt",
    owner: "Review queue, then you",
    does: "One receipt goes to the review queue in Slack and to the review sheet: what looked wrong, the verdict, the cause, the screenshot and one recommended action. The fix is a person’s to make: reconnect the calendar sync, and the nights reopen. The agent never touches the listing. The associate who takes the receipt doesn’t open a dashboard or hunt for the home; they reconnect the sync with the proof attached.",
    until: "A person takes the receipt and acts. One receipt per home, problem and week, however often the sweep restarts.",
    screen: ({ taken, reduce }) => (
      <div className={s.slack}>
        <div className={s.slackBar}>
          # review-queue
          <small>Slack · also on the review sheet</small>
        </div>
        <div className={s.msg}>
          <span className={s.av} aria-hidden>
            PH
          </span>
          <div>
            <p className={s.msgH}>
              <b>Portfolio health</b>
              <span className={cx("chip", taken ? "chip--ok" : "chip--warn")}>{taken ? "Taken by you" : "Open"}</span>
            </p>
            <div className={s.msgBody}>
              <p className={s.msgTitle}>
                <SiteLogo site="Site B" /> Home 6034 · calendar sync broken
              </p>
              <dl className={s.rcpt}>
                <div>
                  <dt>Looked wrong</dt>
                  <dd>Open nights, no new bookings, 3 weeks</dd>
                </div>
                <div>
                  <dt>Cause</dt>
                  <dd>Sync-stopped banner captured, every night blocked</dd>
                </div>
                <div>
                  <dt>Do</dt>
                  <dd>
                    <b>Reconnect the Site B calendar sync. The nights reopen once it imports.</b>
                  </dd>
                </div>
                <div>
                  <dt>Confidence</dt>
                  <dd>High</dd>
                </div>
              </dl>
              <div className={s.attach}>
                <span className={s.thumb} aria-hidden>
                  <i />
                  <i />
                  <i />
                  <i />
                  <i />
                  <i />
                  <i />
                  <i />
                  <i />
                </span>
                <span>
                  <b>home-6034.jpg</b>
                  <small>Cropped screenshot · private S3 link</small>
                </span>
              </div>
            </div>
          </div>
        </div>
        <AnimatePresence initial={false}>
          {taken && (
            <motion.div
              className={cx(s.msg, s.reply)}
              initial={reduce ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className={cx(s.av, s.avYou)} aria-hidden>
                You
              </span>
              <div>
                <p className={s.msgH}>
                  <b>You</b>
                </p>
                <p className={s.msgBody}>Taking this. Reconnecting the Site B calendar sync now, screenshot attached.</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    ),
  },
];

const LAST = STEPS.length - 1;

export function PortfolioRun() {
  const reduce = !!useReducedMotion();
  const [at, setAt] = useState(0);
  const [taken, setTaken] = useState(false);
  const step = STEPS[at];

  const next = () => {
    if (at < LAST) return setAt(at + 1);
    if (!taken) return setTaken(true);
    setAt(0);
    setTaken(false);
  };

  const waiting = at === LAST && !taken;
  const label = at < LAST ? "Next step" : taken ? "Run it again" : "Take the receipt";

  return (
    <div className={cx("demo obr", s.run)}>
      <div className="demo-bar">
        <span className="demo-ctrl-k">
          Step {at + 1} of {STEPS.length}
        </span>
        <button type="button" className={cx("demo-btn", waiting && "obr-cta")} onClick={next}>
          {at === LAST && taken && <ReplayIcon />}
          {label}
        </button>
      </div>
      <div className="obr-body">
        <ol className="obr-list" aria-label="Steps in this run">
          {STEPS.map((st, i) => (
            <li key={st.key}>
              <button
                type="button"
                className={cx("obr-item", i === at && "is-on", (i < at || (i === LAST && taken)) && "is-done", i === at && waiting && "is-wait")}
                aria-current={i === at ? "step" : undefined}
                onClick={() => setAt(i)}
              >
                <span className="obr-n">{i < at || (i === LAST && taken) ? <CheckIcon aria-hidden /> : i + 1}</span>
                <span className="obr-t">
                  {st.title}
                  <small>{st.owner}</small>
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
              <div className="obr-screen">{step.screen({ reduce, taken })}</div>
              <p className="obr-does">{step.does}</p>
              <p className="obr-until">
                <b>Continues when</b> {step.until}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
      <p className="demo-foot">
        This runs in production. Client and industry details are changed, and the dashboard screens are redrawn.
      </p>
    </div>
  );
}
