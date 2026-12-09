"use client";

import { useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cx } from "@/lib/cx";
import { AppLogo } from "@/components/site/Logos";
import { CheckIcon, ReplayIcon } from "@/components/site/Icons";
import s from "./FleetHealthRun.module.css";

/**
 * One store the Monday sweep flagged, from the signal to the receipt. The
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

/** Cumulative cancellation disputes since the store's last one: expected at its own rate vs what arrived. */
function SilenceChart({ reduce }: { reduce: boolean }) {
  // Values 0..8 map into a 100×100 box with headroom; the axis runs over five weeks.
  const y = (v: number) => 90 - (v / 8) * 76;
  return (
    <figure className={s.chart} aria-label="Expected cancellation disputes rise to about eight over five weeks; none arrived.">
      <div className={s.plot}>
        <motion.svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden
          initial={reduce ? false : { clipPath: "inset(0 100% 0 0)" }}
          animate={{ clipPath: "inset(0 0% 0 0)" }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
        >
          {[0, 4, 8].map((v) => (
            <line key={v} className={s.grid} x1="0" x2="100" y1={y(v)} y2={y(v)} vectorEffect="non-scaling-stroke" />
          ))}
          <polygon className={s.gap} points={`0,${y(0)} 100,${y(8)} 100,${y(0)}`} />
          <line className={s.exp} x1="0" y1={y(0)} x2="100" y2={y(8)} vectorEffect="non-scaling-stroke" />
          <line className={s.act} x1="0" y1={y(0)} x2="100" y2={y(0)} vectorEffect="non-scaling-stroke" />
        </motion.svg>
        <span className={cx(s.lbl, s.lblExp)}>≈8 expected</span>
        <span className={cx(s.lbl, s.lblGap)}>never arrived</span>
        <span className={cx(s.lbl, s.lblAct)}>0 arrived</span>
      </div>
      <figcaption className={s.axis}>
        <span>Last cancellation dispute</span>
        <span>5 weeks later</span>
      </figcaption>
    </figure>
  );
}

const STEPS: Step[] = [
  {
    key: "signal",
    title: "Read every store",
    owner: "Weekly health sweep",
    does: "Every Monday the sweep reads every store’s sales and disputes and compares each store with its own last eight weeks. Store 30418 took 152 DoorDash orders in the last two weeks, but no cancellation disputes have come back in five. At its own rate, about eight should have.",
    until: "The silence is unlikely for this store: six or more were expected and none arrived, which happens by luck less than 1 time in 400.",
    screen: ({ reduce }) => (
      <div className={s.sig}>
        <p className={s.sigHead}>
          <AppLogo app="DoorDash" /> Store 30418 · cancellation disputes
          <small>vs its own 8-week rate</small>
        </p>
        <SilenceChart reduce={reduce} />
        <dl className={s.stats}>
          <div>
            <dt>orders, last 2 weeks</dt>
            <dd>152</dd>
          </div>
          <div>
            <dt>cancellation disputes, 5 weeks</dt>
            <dd className={s.warnTxt}>0</dd>
          </div>
          <div>
            <dt>expected at its own rate</dt>
            <dd>≈8</dd>
          </div>
          <div>
            <dt>chance it’s luck</dt>
            <dd>&lt;1 in 400</dd>
          </div>
        </dl>
      </div>
    ),
  },
  {
    key: "filters",
    title: "Rule out false alarms",
    owner: "Weekly health sweep",
    does: "A list nobody trusts gets ignored, so a store has to clear the filters before it reaches anyone: data still loading, small stores, reporting lag, stores we stopped working on purpose. This one clears them all and lands on the “Missing coverage” tab with the reason spelled out.",
    until: "Every filter passes. The store joins the investigation queue, keyed by store, problem and week, so it’s investigated once.",
    screen: () => (
      <div>
        <ul className="obr-checks">
          <li>
            <Ok /> This week’s data has landed: at least 80% of a normal week
          </li>
          <li>
            <Ok /> Not a small store: more than 5 disputes a month
          </li>
          <li>
            <Ok /> Not reporting lag: that’s 1 to 2 days, this is 5 weeks
          </li>
          <li>
            <Ok /> Not a store we stopped working on purpose
          </li>
        </ul>
        <div className={s.sheet}>
          <div className={s.sheetTabs}>
            <span className={s.tabOn}>Missing coverage</span>
          </div>
          <div className={s.sheetRow}>
            <span className={s.sheetStore}>
              <AppLogo app="DoorDash" /> 30418
            </span>
            <span className={s.reason}>had sales, no disputes · 152 orders in 2 wks · 0 cancellations in 5 · ≈8 expected · &lt;1 in 400</span>
          </div>
        </div>
      </div>
    ),
  },
  {
    key: "rank",
    title: "Rank what could cause it",
    owner: "Investigator",
    does: "The database knows the disputes stopped, not why. A broken login, a wrong mapping, a paused or deactivated store, an unpublished menu and a genuinely quiet store all look the same from here. Each leaves a different mark in the portal, so that’s where it looks.",
    until: "Every likely cause has a mark the portal can show.",
    screen: () => (
      <div>
        <ol className={s.hyp}>
          {[
            ["Broken login", "A login wall"],
            ["Wrong mapping", "The page isn’t the mapped store"],
            ["Store paused", "Status 3, a “paused until” timer"],
            ["Store deactivated", "Status 4, a deactivation banner"],
            ["Menu unpublished", "A menu notice on the store page"],
            ["Genuinely quiet", "A clean, active store page"],
          ].map(([cause, mark], i) => (
            <li key={cause}>
              <span className={s.hypN}>{i + 1}</span>
              <b>{cause}</b>
              <small>{mark}</small>
            </li>
          ))}
        </ol>
        <p className="obr-cap">Same symptom in the database. A different mark in the portal.</p>
      </div>
    ),
  },
  {
    key: "open",
    title: "Open the portal as the right login",
    owner: "Investigator, on the browser layer",
    does: "It finds the login that covers store 30418, takes that login’s saved session from the vault and opens the merchant portal in the login’s own Chrome profile, on its usual IP. It doesn’t sign in again: a forced login wears the session down and invites a 2FA challenge. Scripted steps, not a model, find the store page.",
    until: "The account email is confirmed as this client’s. If it can’t be, that is the verdict: could not confirm access.",
    screen: () => (
      <ol className={s.trace}>
        <li>
          <span>Covering login</span>
          <em>store 30418 → login_locations</em>
          <b>found</b>
        </li>
        <li>
          <span>Saved session</span>
          <em>from the vault · no sign-in</em>
          <b>reused</b>
        </li>
        <li>
          <span>Chrome for Testing</span>
          <em>the login’s own profile and proxy IP</em>
          <b>open</b>
        </li>
        <li>
          <span>Signed in as</span>
          <em>account email checked against the client</em>
          <b>confirmed</b>
        </li>
        <li>
          <span>Store page</span>
          <em>scripted steps on known selectors</em>
          <b>reached</b>
        </li>
      </ol>
    ),
  },
  {
    key: "look",
    title: "Look at the store",
    owner: "Vision read",
    does: "It takes one screenshot, cropped to the store’s status area so no customer orders are captured, and a vision model reads it: a red banner, “This store has been deactivated.” DoorDash’s stores API agrees: status 4, DEACTIVATED. This is the run’s one vision call.",
    until: "The picture and the status code are both in hand.",
    screen: () => (
      <div className={s.look}>
        <div className="obr-browser">
          <div className="obr-browser-bar">
            <i />
            <i />
            <i />
            <span>merchant-portal.doordash.com</span>
          </div>
          <div className={s.portal}>
            <div className={s.crop}>
              <span className={s.cropTag}>Captured</span>
              <p className={s.banner}>This store has been deactivated.</p>
              <p className={s.storeH}>
                <AppLogo app="DoorDash" /> Store 30418
                <span>Deactivated</span>
              </p>
            </div>
            <div className={s.feed} aria-hidden>
              <span className={s.feedTag}>Orders · not captured</span>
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
              <dd>“This store has been deactivated.”</dd>
            </div>
            <div>
              <dt>“Paused until” timer</dt>
              <dd>None</dd>
            </div>
            <div>
              <dt>Login wall</dt>
              <dd>None</dd>
            </div>
          </dl>
          <p className={s.visionH}>Stores API</p>
          <dl>
            <div className={s.hit}>
              <dt>Status</dt>
              <dd>4 · DEACTIVATED</dd>
            </div>
          </dl>
        </div>
      </div>
    ),
  },
  {
    key: "weigh",
    title: "Weigh the evidence",
    owner: "Investigator",
    does: "The banner, the status code and the missing “paused until” timer point one way: deactivated by DoorDash, high confidence. It isn’t a quiet store, because the silence was too unlikely. It isn’t a broken login, because the portal loaded under our own session. Had the inputs disagreed, confidence would drop and the case would go to a person.",
    until: "The verdict rests on positive evidence. Without it, the verdict is “genuinely quiet, no action”.",
    screen: () => (
      <div>
        <div className={s.ev}>
          <div>
            <span>Screenshot</span>
            <span>Deactivation banner, no “paused until” timer</span>
            <b>Deactivated</b>
          </div>
          <div>
            <span>Status code</span>
            <span>4 · DEACTIVATED</span>
            <b>Agrees</b>
          </div>
          <div>
            <span>Baseline</span>
            <span>152 orders, 0 cancellation disputes in 5 weeks</span>
            <b>Not quiet</b>
          </div>
        </div>
        <ul className={s.out}>
          <li>Not a quiet store: under 1 in 400 by luck</li>
          <li>Not a broken login: the portal loaded under our own session</li>
          <li>Not paused: no “paused until” timer</li>
        </ul>
        <div className={s.verdict}>
          <p className={s.verdictK}>Verdict</p>
          <p className={s.verdictV}>Deactivated by DoorDash</p>
          <p className={s.verdictC}>High confidence</p>
        </div>
      </div>
    ),
  },
  {
    key: "receipt",
    title: "Hand the team a receipt",
    owner: "Review queue, then you",
    does: "One receipt goes to the review queue in Slack and to the review sheet: what looked wrong, the verdict, the cause, the screenshot and one recommended action. Only the operator can reactivate the store on DoorDash’s side, and the agent never touches it. The associate who takes the receipt doesn’t open a portal or hunt for the store; they pass it on with the proof attached.",
    until: "A person takes the receipt and acts. One receipt per store, problem and week, however often the sweep restarts.",
    screen: ({ taken, reduce }) => (
      <div className={s.slack}>
        <div className={s.slackBar}>
          # review-queue
          <small>Slack · also on the review sheet</small>
        </div>
        <div className={s.msg}>
          <span className={s.av} aria-hidden>
            FH
          </span>
          <div>
            <p className={s.msgH}>
              <b>Fleet health</b>
              <span className={cx("chip", taken ? "chip--ok" : "chip--warn")}>{taken ? "Taken by you" : "Open"}</span>
            </p>
            <div className={s.msgBody}>
              <p className={s.msgTitle}>
                <AppLogo app="DoorDash" /> Store 30418 · deactivated by DoorDash
              </p>
              <dl className={s.rcpt}>
                <div>
                  <dt>Looked wrong</dt>
                  <dd>Had sales, no disputes, 5 weeks</dd>
                </div>
                <div>
                  <dt>Cause</dt>
                  <dd>Status 4, banner text captured</dd>
                </div>
                <div>
                  <dt>Do</dt>
                  <dd>
                    <b>The operator must reactivate it on DoorDash. PrepProof can’t from its seat.</b>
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
                </span>
                <span>
                  <b>store-30418.jpg</b>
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
                <p className={s.msgBody}>Taking this. Asking the operator to reactivate, screenshot attached.</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    ),
  },
];

const LAST = STEPS.length - 1;

export function FleetHealthRun() {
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
        This runs in production at PrepProof. The store number is changed and the portal screens are redrawn.
      </p>
    </div>
  );
}
