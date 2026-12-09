"use client";

import { useRef, type ReactNode } from "react";
import { motion, useSpring } from "motion/react";

/** Pulls its child toward the cursor (mouse only) and springs back on leave. */
export function Magnetic({ children, strength = 0.28, className }: { children: ReactNode; strength?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const cfg = { stiffness: 260, damping: 18, mass: 0.6 };
  const x = useSpring(0, cfg);
  const y = useSpring(0, cfg);

  return (
    <motion.span
      ref={ref}
      className={className}
      style={{ x, y, display: "inline-flex" }}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse" || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        x.set((e.clientX - (r.left + r.width / 2)) * strength);
        y.set((e.clientY - (r.top + r.height / 2)) * strength);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.span>
  );
}
