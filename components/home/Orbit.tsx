"use client";

import { motion, useSpring } from "motion/react";

/** The planet leans toward the cursor on a soft spring. */
export function Orbit() {
  const cfg = { stiffness: 70, damping: 16, mass: 0.8 };
  const rx = useSpring(0, cfg);
  const ry = useSpring(0, cfg);
  return (
    <motion.div
      className="orbit-wrap"
      aria-hidden
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 1100 }}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        ry.set(((e.clientX - r.left) / r.width - 0.5) * 18);
        rx.set(-((e.clientY - r.top) / r.height - 0.5) * 18);
      }}
      onPointerLeave={() => {
        rx.set(0);
        ry.set(0);
      }}
    >
      <div className="orbit">
        <div className="orbit-ring o3">
          <span className="sat" />
        </div>
        <div className="orbit-ring o2">
          <span className="sat" />
        </div>
        <div className="planet" />
        <div className="orbit-ring o1">
          <span className="sat" />
        </div>
      </div>
    </motion.div>
  );
}
