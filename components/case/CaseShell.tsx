"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import { cx } from "@/lib/cx";
import { useSite } from "@/components/site/Providers";
import { CheckIcon, CopyIcon } from "@/components/site/Icons";
import { StatusLabel, type LabelKind } from "./StatusLabel";

export type View = "business" | "technical";

const VIEWS: Array<{ v: View; label: string; sub: string }> = [
  { v: "business", label: "Business view", sub: "For operations and sales leaders" },
  { v: "technical", label: "Technical view", sub: "For your engineering reviewer" },
];

export function CaseShell({
  short,
  status = "production",
  accent,
  initialView,
  hero,
  business,
  technical,
  after,
}: {
  short: string;
  status?: LabelKind;
  accent: [string, string];
  initialView: View;
  hero: ReactNode;
  business: ReactNode;
  technical: ReactNode;
  after: ReactNode;
}) {
  const [view, setView] = useState<View>(initialView);
  const [copied, setCopied] = useState(false);
  const tabsRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Record<View, HTMLButtonElement | null>>({ business: null, technical: null });
  const { toast, mode } = useSite();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 40, mass: 0.3 });

  useEffect(() => {
    if (window.location.hash === "#technical") setView("technical");
  }, []);

  const choose = (v: View, opts: { scroll?: boolean; focus?: boolean } = {}) => {
    setView(v);
    const url = new URL(window.location.href);
    if (v === "technical") url.searchParams.set("view", "technical");
    else url.searchParams.delete("view");
    url.hash = "";
    window.history.replaceState(window.history.state, "", url.pathname + url.search);
    const top = tabsRef.current?.getBoundingClientRect().top ?? 0;
    if (opts.scroll || top < 0) {
      tabsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    if (opts.focus) tabRefs.current[v]?.focus();
  };

  const onTabKey = (e: KeyboardEvent) => {
    const i = VIEWS.findIndex((x) => x.v === view);
    let n = i;
    if (e.key === "ArrowRight") n = (i + 1) % VIEWS.length;
    else if (e.key === "ArrowLeft") n = (i - 1 + VIEWS.length) % VIEWS.length;
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = VIEWS.length - 1;
    else return;
    e.preventDefault();
    choose(VIEWS[n].v, { focus: true });
  };

  const copyTechLink = async () => {
    const url = `${window.location.origin}${window.location.pathname}?view=technical`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast("Technical view link copied");
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.prompt("Copy this link", url);
    }
  };

  return (
    <div className="page-case" style={{ "--c1": accent[0], "--c2": accent[1] } as React.CSSProperties}>
      <div className="subnav">
        <div className="container subnav-inner">
          <span className="subnav-title">{short}</span>
          <nav className="subnav-links" aria-label="Case study views">
            <StatusLabel kind={status} compact className="subnav-status" />
            {VIEWS.map((x) => (
              <a
                key={x.v}
                href={x.v === "technical" ? "?view=technical" : "?"}
                className={cx(view === x.v && "is-active")}
                aria-current={view === x.v ? "true" : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  choose(x.v, { scroll: true });
                }}
              >
                {x.label}
              </a>
            ))}
            {mode !== "upwork" && (
              <a className="nav-cta" href="#invite">
                Send a workflow
              </a>
            )}
          </nav>
        </div>
        <motion.div className="read-progress" style={{ scaleX: progress }} aria-hidden />
      </div>

      {hero}

      <div ref={tabsRef} className="vtabs-wrap" id="views">
        <div className="container vtabs-row">
          <div role="tablist" aria-label="Choose a view of this case study" className="vtabs" onKeyDown={onTabKey}>
            {VIEWS.map((x) => {
              const on = view === x.v;
              return (
                <button
                  key={x.v}
                  ref={(el) => {
                    tabRefs.current[x.v] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`tab-${x.v}`}
                  aria-selected={on}
                  aria-controls={on ? `panel-${x.v}` : undefined}
                  tabIndex={on ? 0 : -1}
                  className={cx("vtab", on && "is-on")}
                  onClick={() => choose(x.v)}
                >
                  {on && (
                    <motion.span
                      layoutId="vtab-pill"
                      className="vtab-pill"
                      transition={{ type: "spring", stiffness: 440, damping: 38 }}
                    />
                  )}
                  <span className="vtab-label">{x.label}</span>
                  <span className="vtab-sub">{x.sub}</span>
                </button>
              );
            })}
          </div>
          <button type="button" className="copy-chip vtabs-copy" onClick={copyTechLink}>
            <span className="swap-icon" aria-hidden>
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={copied ? "y" : "n"}
                  initial={{ opacity: 0, scale: 0.4 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.4 }}
                  transition={{ type: "spring", stiffness: 600, damping: 30 }}
                >
                  {copied ? <CheckIcon /> : <CopyIcon />}
                </motion.span>
              </AnimatePresence>
            </span>
            Copy link for your technical reviewer
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={view}
          role="tabpanel"
          id={`panel-${view}`}
          aria-labelledby={`tab-${view}`}
          className="vpanel"
          initial={{ opacity: 0, y: 18, filter: "blur(8px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: -8, filter: "blur(6px)", transition: { duration: 0.16 } }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        >
          {view === "business" ? business : technical}
        </motion.div>
      </AnimatePresence>

      {after}
    </div>
  );
}
