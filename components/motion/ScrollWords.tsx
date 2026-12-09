"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { cx } from "@/lib/cx";

export type Segment = { text: string; hl?: boolean };

/** Apple-style paragraph that lights up word by word as it scrolls through the viewport. */
export function ScrollWords({ segments, className }: { segments: Segment[]; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.88", "end 0.5"] });
  const words = segments.flatMap((s) =>
    s.text
      .split(" ")
      .filter(Boolean)
      .map((w) => ({ w, hl: s.hl })),
  );
  return (
    <p ref={ref} className={className}>
      {words.map((x, i) => (
        <Word key={i} p={scrollYProgress} range={[i / words.length, (i + 1) / words.length]} hl={x.hl} still={!!reduce}>
          {x.w}
        </Word>
      ))}
    </p>
  );
}

function Word({
  p,
  range,
  hl,
  still,
  children,
}: {
  p: MotionValue<number>;
  range: [number, number];
  hl?: boolean;
  still: boolean;
  children: string;
}) {
  const opacity = useTransform(p, range, [0.14, 1]);
  return (
    <>
      <motion.span className={cx("sw", hl && "hl")} style={{ opacity: still ? 1 : opacity }}>
        {children}
      </motion.span>{" "}
    </>
  );
}
