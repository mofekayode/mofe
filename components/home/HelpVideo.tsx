"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { SearchIcon } from "@/components/site/Icons";
import { cx } from "@/lib/cx";

/**
 * Illustrative: a help search that returns a video, and an article where the
 * video and the written steps move together. Generic content, no product UI.
 */

const QUERY = "reset my password";
const CHAPTERS = ["Open settings", "Choose Security", "Set a new password"];
const LENGTH = 90; // seconds in the example video
const ARTICLES = [
  { t: "Change or reset your password", d: "Account · Sign-in" },
  { t: "If you can’t sign in to your account", d: "Account · Recovery" },
  { t: "Add a recovery email or phone", d: "Account · Security" },
];
// The loop opens on a full results page, picks the video, then plays it beside the written steps.
const T_PICK = 2300;
const T_CLICK = 3100;
const T_END = 10900;
const ease = [0.22, 1, 0.36, 1] as const;

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

export function HelpVideo() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.4 });
  const reduce = useReducedMotion();
  const [t, setT] = useState(reduce ? T_CLICK + 3200 : 0);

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
  const progress = watching ? Math.min(1, (t - T_CLICK) / (T_END - T_CLICK - 1500)) : 0;
  const chapter = Math.min(CHAPTERS.length - 1, Math.floor(progress * CHAPTERS.length));

  return (
    <div ref={ref} className="glass-panel hv" aria-hidden>
      <div className="hv-bar">
        <b>Help Center</b>
        <span className={cx("hv-search", !watching && "is-focus")}>
          <SearchIcon />
          <span className="hv-q">
            {QUERY}
            {!watching && <i className="hv-caret" />}
          </span>
        </span>
      </div>

      <div className="hv-stage">
        <AnimatePresence mode="wait" initial={false}>
          {!watching ? (
            <motion.div key="results" className="hv-results" exit={{ opacity: 0, scale: 0.98, filter: "blur(4px)", transition: { duration: 0.2 } }}>
              <motion.div className="hv-rhead" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.35 }}>
                <span className="hv-tabs">
                  <span className="is-on">All</span>
                  <span>Videos</span>
                  <span>Articles</span>
                </span>
                <small>4 results</small>
              </motion.div>
              <motion.div
                className={cx("hv-vres", t >= T_PICK && "is-picked")}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease, delay: 0.08 }}
              >
                <span className="hv-thumb">
                  <span className="hv-play" />
                  <small>1:30</small>
                </span>
                <span className="hv-vtxt">
                  <span className="hv-kind">Video</span>
                  <b>Reset your password in three steps</b>
                  <small>3 chapters · with written steps</small>
                </span>
                {t >= T_PICK && (
                  <motion.span className="hv-cursor" initial={{ opacity: 0, x: 40, y: 30 }} animate={{ opacity: 1, x: 0, y: 0 }} transition={{ duration: 0.5, ease }} />
                )}
              </motion.div>
              {ARTICLES.map((r, i) => (
                <motion.div key={r.t} className="hv-ares" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease, delay: 0.18 + i * 0.09 }}>
                  <span className="hv-adoc" />
                  <span className="hv-atxt">
                    <b>{r.t}</b>
                    <small>{r.d}</small>
                  </span>
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <motion.div
              key="article"
              className="hv-article"
              initial={{ opacity: 0, y: 14, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 0.5, ease }}
            >
              <span className="hv-crumb">Account › Sign-in</span>
              <b className="hv-title">Reset your password</b>
              <div className="hv-body">
                <div className="hv-player">
                  <div className="hv-screen">
                    {CHAPTERS.map((c, i) => (
                      <span key={c} className={cx("hv-ui", i === chapter && "is-on")} />
                    ))}
                    <AnimatePresence mode="wait">
                      <motion.span
                        key={chapter}
                        className="hv-chap"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.25 }}
                      >
                        {chapter + 1} · {CHAPTERS[chapter]}
                      </motion.span>
                    </AnimatePresence>
                  </div>
                  <div className="hv-controls">
                    <span className="hv-pause" />
                    <span className="hv-track">
                      {CHAPTERS.map((c, i) => {
                        const seg = Math.max(0, Math.min(1, progress * CHAPTERS.length - i));
                        return (
                          <span key={c} className="hv-seg">
                            <i style={{ transform: `scaleX(${seg})` }} />
                          </span>
                        );
                      })}
                      <span className="hv-head" style={{ left: `${progress * 100}%` }} />
                    </span>
                    <span className="hv-time num">
                      {clock(progress * LENGTH)} / {clock(LENGTH)}
                    </span>
                  </div>
                </div>
                <div className="hv-side">
                  <ol className="hv-steps">
                    {CHAPTERS.map((c, i) => (
                      <li key={c} className={cx(i < chapter && "is-done", i === chapter && "is-on")}>
                        <span>{i + 1}</span>
                        {c}
                      </li>
                    ))}
                  </ol>
                  <div className={cx("hv-help", progress >= 1 && "is-ask")}>
                    <small>Was this helpful?</small>
                    <span className={cx(progress >= 1 && "is-yes")}>Yes</span>
                    <span>No</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
