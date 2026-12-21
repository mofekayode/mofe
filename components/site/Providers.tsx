"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { CommandMenu } from "./CommandMenu";
import { CheckIcon } from "./Icons";

type Theme = "dark" | "light";
/** "upwork" is upwork.mofekayode.com: the same work, with every contact detail left out. */
export type SiteMode = "site" | "upwork";
/**
 * Contact details, passed in by the main site's layout. The Upwork layout passes none, so they never reach
 * the Upwork site's pages or its JavaScript.
 */
export type Contact = { email: string; linkedin: string };
type SiteCtx = {
  mode: SiteMode;
  contact?: Contact;
  theme: Theme;
  toggleTheme: (origin?: { x: number; y: number }) => void;
  toast: (text: string) => void;
  openCommand: () => void;
};

const Ctx = createContext<SiteCtx | null>(null);

export function useSite() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useSite must be used inside <Providers>");
  return c;
}

export function Providers({ children, mode = "site", contact }: { children: ReactNode; mode?: SiteMode; contact?: Contact }) {
  const [theme, setTheme] = useState<Theme>("dark");
  const [toastMsg, setToastMsg] = useState<{ id: number; text: string } | null>(null);
  const [cmdOpen, setCmdOpen] = useState(false);
  const toastTimer = useRef<number | undefined>(undefined);

  // Sync with the pre-paint theme script.
  useEffect(() => {
    setTheme(document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark");
  }, []);

  // Cursor-following spotlight for every .card (and [data-spot]) on the page.
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (!(e.target instanceof Element)) return;
      const el = e.target.closest<HTMLElement>(".card, [data-spot]");
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - r.left}px`);
      el.style.setProperty("--my", `${e.clientY - r.top}px`);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  // ⌘K / Ctrl+K anywhere.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const toggleTheme = useCallback(
    (origin?: { x: number; y: number }) => {
      const next: Theme = theme === "dark" ? "light" : "dark";
      const root = document.documentElement;
      const apply = () => {
        root.setAttribute("data-theme", next);
        localStorage.setItem("theme", next);
        flushSync(() => setTheme(next));
      };
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!document.startViewTransition || reduce) {
        apply();
        return;
      }
      // Circular reveal from the click point, like a lens opening.
      const x = origin?.x ?? window.innerWidth - 60;
      const y = origin?.y ?? 26;
      const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
      const vt = document.startViewTransition(apply);
      vt.ready
        .then(() => {
          root.animate(
            { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
            { duration: 700, easing: "cubic-bezier(.22,1,.36,1)", pseudoElement: "::view-transition-new(root)" },
          );
        })
        .catch(() => {});
    },
    [theme],
  );

  const toast = useCallback((text: string) => {
    window.clearTimeout(toastTimer.current);
    setToastMsg({ id: Date.now(), text });
    toastTimer.current = window.setTimeout(() => setToastMsg(null), 2300);
  }, []);

  const openCommand = useCallback(() => setCmdOpen(true), []);

  const value = useMemo(
    () => ({ mode, contact, theme, toggleTheme, toast, openCommand }),
    [mode, contact, theme, toggleTheme, toast, openCommand],
  );

  return (
    <MotionConfig reducedMotion="user">
      <Ctx.Provider value={value}>
        {children}
        <CommandMenu open={cmdOpen} onClose={() => setCmdOpen(false)} />
        <div className="sr-only" aria-live="polite">
          {toastMsg?.text}
        </div>
        <AnimatePresence>
          {toastMsg && (
            <motion.div
              key={toastMsg.id}
              className="toast"
              aria-hidden
              initial={{ opacity: 0, y: 18, scale: 0.94, x: "-50%", filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, scale: 1, x: "-50%", filter: "blur(0px)" }}
              exit={{ opacity: 0, y: 10, scale: 0.97, x: "-50%", filter: "blur(4px)" }}
              transition={{ type: "spring", stiffness: 480, damping: 34 }}
            >
              <CheckIcon />
              {toastMsg.text}
            </motion.div>
          )}
        </AnimatePresence>
      </Ctx.Provider>
    </MotionConfig>
  );
}
