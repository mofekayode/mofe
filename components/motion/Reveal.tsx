"use client";

import { useRef, type CSSProperties, type ElementType, type ReactNode } from "react";
import { useInView } from "motion/react";
import { cx } from "@/lib/cx";

type Props = {
  as?: ElementType;
  delay?: number;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
  id?: string;
  amount?: number;
} & Record<string, unknown>;

/**
 * Scroll reveal. Adds `is-in` once the element enters the viewport; the CSS in
 * globals.css handles the blur-rise and any child choreography (.stagger,
 * rings, sparklines, score bars) keyed off that class.
 */
export function Reveal({ as: Tag = "div", delay = 0, className, style, children, amount = 0.15, ...rest }: Props) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, amount, margin: "0px 0px -8% 0px" });
  return (
    <Tag
      ref={ref}
      data-reveal=""
      className={cx(className, inView && "is-in")}
      style={{ "--d": delay, ...style } as CSSProperties}
      {...rest}
    >
      {children}
    </Tag>
  );
}
