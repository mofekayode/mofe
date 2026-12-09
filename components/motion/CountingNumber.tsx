"use client";

import { useEffect, useRef } from "react";
import { motion, useInView, useReducedMotion, useSpring, useTransform } from "motion/react";
import { cx } from "@/lib/cx";

type Props = {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
  from?: number;
};

/** Spring-driven number that counts up when it scrolls into view and re-tweens on change. */
export function CountingNumber({ value, decimals = 0, prefix = "", suffix = "", className, from = 0 }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduce = useReducedMotion();
  const mv = useSpring(from, { stiffness: 80, damping: 20, mass: 0.9 });
  const fmt = (v: number) =>
    prefix +
    v.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) +
    suffix;
  const text = useTransform(mv, fmt);

  useEffect(() => {
    if (!inView) return;
    if (reduce) mv.jump(value);
    else mv.set(value);
  }, [inView, value, reduce, mv]);

  return (
    <span ref={ref} className={cx("num", className)}>
      <span className="sr-only">{fmt(value)}</span>
      <motion.span aria-hidden>{text}</motion.span>
    </span>
  );
}
