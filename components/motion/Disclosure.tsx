"use client";

import { useId, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { cx } from "@/lib/cx";

/** Expand-on-demand detail. Height springs open; the plus rotates into a minus. */
export function Disclosure({
  title,
  kicker,
  children,
  defaultOpen = false,
}: {
  title: ReactNode;
  kicker?: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  return (
    <div className={cx("disc", open && "is-open")}>
      <button type="button" className="disc-btn" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}>
        <span className="disc-text">
          {kicker && <span className="disc-kicker">{kicker}</span>}
          <span className="disc-title">{title}</span>
        </span>
        <span className="disc-icon" aria-hidden>
          <i />
          <i />
        </span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={id}
            className="disc-panel"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ height: { type: "spring", stiffness: 260, damping: 32 }, opacity: { duration: 0.25 } }}
          >
            <div className="disc-inner">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
