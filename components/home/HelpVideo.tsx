"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { SearchIcon } from "@/components/site/Icons";
import { cx } from "@/lib/cx";
import { GoogleLogo } from "@/components/site/Logos";

/**
 * A Google Help search that surfaces an instructional video (already
 * previewing in the results), then the article where the video plays beside the
 * written steps. Example content only.
 */

const QUERY = "reset my password";
const CHAPTERS = ["Open your account", "Choose Security", "Set a new password"];
const STEPS = ["Open your Google Account.", "Select Security, then Password.", "Enter a new password and select Change password."];
const LENGTH = 90; // seconds in the example video
const ARTICLES = [
  { t: "Change or reset your password", d: "You can change your password for security reasons or reset it if you forgot it." },
  { t: "If you can’t sign in to your account", d: "Follow the account recovery steps to get back into your account." },
  { t: "Add a recovery phone or email", d: "A recovery phone or email helps you reset your password if you forget it." },
];
// The loop opens on the results page with the video previewing, picks it, then plays it beside the steps.
const T_PICK = 2600;
const T_CLICK = 3400;
const T_END = 13000;
const PLAY = T_END - T_CLICK - 1600;
const PREVIEW = 9000;
const ease = [0.22, 1, 0.36, 1] as const;

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/* ---------- The video: a screen recording of the reset, drawn on a 20em × 11.25em canvas ---------- */
const NAV = ["Home", "Personal info", "Security", "Privacy"];
const SEC = [
  ["2-Step Verification", "On"],
  ["Password", "Last changed Mar 2"],
  ["Recovery phone", "Added"],
];

function Scene({ p }: { p: number }) {
  const ch = Math.min(CHAPTERS.length - 1, Math.floor(p * CHAPTERS.length));
  const cp = clamp01(p * CHAPTERS.length - ch);
  const tab = ch > 0 || cp > 0.6 ? 2 : 0;
  // Where the pointer is, in canvas em. CSS transitions do the moving.
  const cur: [number, number] =
    ch === 0 ? (cp < 0.2 ? [10, 7] : [12.5, 2]) : ch === 1 ? (cp < 0.2 ? [12.5, 2] : [8.5, 6.08]) : cp < 0.12 ? [8.5, 6.08] : cp < 0.6 ? [6.5, 4.78] : [10.9, 7.6];
  const click = (ch === 0 && cp > 0.55 && cp < 0.7) || (ch === 1 && cp > 0.5 && cp < 0.64) || (ch === 2 && cp > 0.68 && cp < 0.8);
  const typed1 = Math.round(clamp01((cp - 0.16) / 0.22) * 10);
  const typed2 = Math.round(clamp01((cp - 0.4) / 0.18) * 10);

  return (
    <div className="gs">
      <div className="gs-in">
        <div className="gs-app">
          <span className="gs-brand">
            <GoogleLogo className="gs-glogo" />
            Account
          </span>
          <i />
        </div>
        <div className="gs-nav">
          {NAV.map((n, i) => (
            <span key={n} className={cx(i === tab && "is-on")}>
              {n}
            </span>
          ))}
        </div>
        <div className="gs-main">
          {ch === 0 && (
            <div className="gs-home">
              <i className="gs-av" />
              <b>Welcome, Alex</b>
              <small>Manage your info, privacy and security</small>
            </div>
          )}
          {ch === 1 && (
            <div className="gs-sec">
              <b className="gs-h">Security</b>
              {SEC.map(([k, v], i) => (
                <span key={k} className={cx("gs-row", i === 1 && cp > 0.56 && "is-on")}>
                  <span>{k}</span>
                  <small>{v}</small>
                </span>
              ))}
            </div>
          )}
          {ch === 2 && (
            <div className="gs-pw">
              <b className="gs-h">Password</b>
              <span className="gs-field">
                <span className={cx("gs-box", cp > 0.12 && cp < 0.4 && "is-focus")}>
                  <small>New password</small>
                  <em>{"•".repeat(typed1)}</em>
                </span>
              </span>
              <span className="gs-field">
                <span className={cx("gs-box", cp >= 0.4 && cp < 0.6 && "is-focus")}>
                  <small>Confirm</small>
                  <em>{"•".repeat(typed2)}</em>
                </span>
              </span>
              <span className="gs-foot">
                {cp > 0.78 && <span className="gs-ok">✓ Password changed</span>}
                <span className={cx("gs-btn", cp > 0.7 && "is-down")}>Change password</span>
              </span>
            </div>
          )}
        </div>
        <span className={cx("gs-cur", click && "is-click")} style={{ left: `${cur[0]}em`, top: `${cur[1]}em` }} />
      </div>
    </div>
  );
}

const DocIcon = () => (
  <svg className="gh-doc" viewBox="0 0 24 24" aria-hidden>
    <path d="M5.5 3.5h13v17h-13zM8.5 8h7M8.5 12h7M8.5 16h4.5" />
  </svg>
);

export function HelpVideo() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.4 });
  const reduce = useReducedMotion();
  const [t, setT] = useState(reduce ? T_CLICK + PLAY * 0.5 : 0);

  useEffect(() => {
    if (!inView || reduce) return;
    let raf = 0;
    let start = performance.now() - t;
    const tick = (now: number) => {
      let e = now - start;
      if (e > T_END) {
        start = now;
        e = 0;
      }
      setT(e);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, reduce]);

  const watching = t >= T_CLICK;
  const preview = clamp01(t / PREVIEW);
  const progress = watching ? clamp01((t - T_CLICK) / PLAY) : 0;
  const chapter = Math.min(CHAPTERS.length - 1, Math.floor(progress * CHAPTERS.length));
  const picked = t >= T_PICK;

  return (
    <div ref={ref} className="gh" aria-hidden>
      <div className="gh-chrome">
        <i />
        <i />
        <i />
        <span className="gh-url">support.google.com/accounts</span>
      </div>
      <div className="gh-top">
        <span className="gh-brand">
          <GoogleLogo className="gh-glogo" />
          Account Help
        </span>
        <span className={cx("gh-search", !watching && "is-focus")}>
          <SearchIcon />
          <span className={cx("gh-q", watching && "is-empty")}>
            {watching ? "Describe your issue" : QUERY}
            {!watching && <i className="gh-caret" />}
          </span>
        </span>
        <i className="gh-me">A</i>
      </div>

      <div className="gh-stage">
        <AnimatePresence mode="wait" initial={false}>
          {!watching ? (
            <motion.div key="results" className="gh-results" exit={{ opacity: 0, transition: { duration: 0.18 } }}>
              <motion.div className={cx("gh-vres", picked && "is-picked")} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease }}>
                <span className="gh-thumb">
                  <Scene p={preview} />
                  <svg className="gh-mute" viewBox="0 0 24 24">
                    <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4zM16 9.5l5 5M21 9.5l-5 5" />
                  </svg>
                  <span className="gh-tbar">
                    <i style={{ width: `${preview * 100}%` }} />
                  </span>
                </span>
                <span className="gh-vtxt">
                  <b>Reset your password in three steps</b>
                  <small>Video · {clock(LENGTH)} · 3 chapters</small>
                  <span className="gh-moments">
                    {CHAPTERS.map((c, i) => (
                      <span key={c}>
                        <em className="num">{clock((LENGTH / CHAPTERS.length) * i)}</em> {c}
                      </span>
                    ))}
                  </span>
                </span>
                {picked && (
                  <motion.span className="gh-pointer" initial={{ opacity: 0, x: 40, y: 34 }} animate={{ opacity: 1, x: 0, y: 0 }} transition={{ duration: 0.5, ease }} />
                )}
              </motion.div>
              {ARTICLES.map((r, i) => (
                <motion.div key={r.t} className="gh-ares" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease, delay: 0.1 + i * 0.08 }}>
                  <DocIcon />
                  <span className="gh-atxt">
                    <b>{r.t}</b>
                    <small>{r.d}</small>
                  </span>
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <motion.div key="article" className="gh-art" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease }}>
              <b className="gh-title">Change or reset your password</b>
              <div className="gh-body">
                <div className="gh-player">
                  <Scene p={progress} />
                  <div className="gh-ctl">
                    <span className="gh-track">
                      {CHAPTERS.map((c, i) => (
                        <span key={c} className="gh-seg">
                          <i style={{ transform: `scaleX(${clamp01(progress * CHAPTERS.length - i)})` }} />
                        </span>
                      ))}
                      <span className="gh-head" style={{ left: `${progress * 100}%` }} />
                    </span>
                    <span className="gh-row">
                      {progress < 1 ? (
                        <svg viewBox="0 0 24 24" className="gh-ico gh-fill">
                          <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />
                        </svg>
                      ) : (
                        <svg viewBox="0 0 24 24" className="gh-ico gh-fill">
                          <path d="M8 5.5v13l10.5-6.5z" />
                        </svg>
                      )}
                      <span className="num">
                        {clock(progress * LENGTH)} / {clock(LENGTH)}
                      </span>
                      <span className="gh-chap">· {CHAPTERS[chapter]} ›</span>
                      <svg viewBox="0 0 24 24" className="gh-ico gh-full">
                        <path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" />
                      </svg>
                    </span>
                  </div>
                </div>
                <ol className="gh-steps">
                  {STEPS.map((s, i) => (
                    <li key={s} className={cx(i < chapter && "is-done", i === chapter && "is-on")}>
                      <span className="num">{i + 1}</span>
                      {s}
                    </li>
                  ))}
                </ol>
              </div>
              <div className="gh-help">
                <span>Was this helpful?</span>
                <span className={cx("gh-btn", progress >= 1 && "is-yes")}>{progress >= 1 ? "✓ Yes" : "Yes"}</span>
                <span className="gh-btn">No</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
