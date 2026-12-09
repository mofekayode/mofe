"use client";

import { useRef } from "react";
import { motion, useInView } from "motion/react";
import { CheckIcon } from "@/components/site/Icons";

/** Checks tick in one after another when the list scrolls into view. */
export function Checklist({ items }: { items: string[] }) {
  const ref = useRef<HTMLUListElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  return (
    <ul ref={ref} className="checks">
      {items.map((t, i) => (
        <motion.li
          key={t}
          initial={{ opacity: 0, x: -8 }}
          animate={inView ? { opacity: 1, x: 0 } : {}}
          transition={{ delay: 0.15 + i * 0.18, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          <motion.span
            className="check"
            initial={{ scale: 0.4, opacity: 0 }}
            animate={inView ? { scale: 1, opacity: 1 } : {}}
            transition={{ delay: 0.3 + i * 0.18, type: "spring", stiffness: 500, damping: 22 }}
          >
            <CheckIcon />
          </motion.span>
          {t}
        </motion.li>
      ))}
    </ul>
  );
}
