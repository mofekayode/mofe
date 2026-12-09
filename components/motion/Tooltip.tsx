"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { cx } from "@/lib/cx";

// Shared across instances: once one tooltip has been seen, neighbours open
// instantly for a moment (the "skip delay" detail from native toolbars).
let lastClosed = 0;

export function Tooltip({
  label,
  kbd,
  side = "top",
  children,
  className,
  wide,
}: {
  label: ReactNode;
  kbd?: string;
  side?: "top" | "bottom";
  children: ReactNode;
  className?: string;
  wide?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const id = useId();

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const show = () => {
    window.clearTimeout(timer.current);
    const instant = Date.now() - lastClosed < 450;
    timer.current = window.setTimeout(() => setOpen(true), instant ? 0 : 420);
  };
  const hide = () => {
    window.clearTimeout(timer.current);
    setOpen((o) => {
      if (o) lastClosed = Date.now();
      return false;
    });
  };

  const dy = side === "top" ? 4 : -4;
  return (
    <span
      className={cx("tt", className)}
      onPointerEnter={(e) => e.pointerType === "mouse" && show()}
      onPointerLeave={hide}
      onFocus={show}
      onBlur={hide}
      onPointerDown={hide}
      onKeyDown={(e) => e.key === "Escape" && hide()}
      aria-describedby={open ? id : undefined}
    >
      {children}
      <AnimatePresence>
        {open && (
          <motion.span
            role="tooltip"
            id={id}
            className={cx("tt-bubble", `tt-${side}`, wide && "tt-wide")}
            initial={{ opacity: 0, y: dy, scale: 0.96, x: "-50%" }}
            animate={{ opacity: 1, y: 0, scale: 1, x: "-50%" }}
            exit={{ opacity: 0, scale: 0.98, x: "-50%", transition: { duration: 0.1 } }}
            transition={{ type: "spring", stiffness: 640, damping: 38 }}
          >
            {label}
            {kbd && <kbd>{kbd}</kbd>}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}
