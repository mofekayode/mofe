"use client";

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { cx } from "@/lib/cx";

export type PickerItem = { key: string; kicker?: ReactNode; title: ReactNode; content: ReactNode };

/** Vertical list with a sliding highlight; the panel cross-fades with a blur. */
export function Picker({ id, label, items, compact }: { id: string; label: string; items: PickerItem[]; compact?: boolean }) {
  const [sel, setSel] = useState(items[0].key);
  const uid = useId();
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const idx = items.findIndex((i) => i.key === sel);
  const current = items[idx];

  const onKey = (e: KeyboardEvent) => {
    let n = idx;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") n = (idx + 1) % items.length;
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") n = (idx - 1 + items.length) % items.length;
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = items.length - 1;
    else return;
    e.preventDefault();
    setSel(items[n].key);
    refs.current[n]?.focus();
  };

  return (
    <div className={cx("picker", compact && "picker--compact")}>
      <div className="picker-list" role="tablist" aria-label={label} aria-orientation="vertical" onKeyDown={onKey}>
        {items.map((it, i) => {
          const on = it.key === sel;
          return (
            <button
              key={it.key}
              ref={(el) => {
                refs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`${uid}-t-${it.key}`}
              aria-selected={on}
              aria-controls={on ? `${uid}-p` : undefined}
              tabIndex={on ? 0 : -1}
              className={cx("picker-item", on && "is-on")}
              onClick={() => setSel(it.key)}
            >
              {on && (
                <motion.span layoutId={`pk-${id}`} className="picker-pill" transition={{ type: "spring", stiffness: 480, damping: 40 }} />
              )}
              {it.kicker && <span className="picker-kicker">{it.kicker}</span>}
              <span className="picker-title">{it.title}</span>
            </button>
          );
        })}
      </div>
      <div className="picker-panel" role="tabpanel" id={`${uid}-p`} aria-labelledby={`${uid}-t-${sel}`} data-spot="">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={sel}
            initial={{ opacity: 0, y: 10, filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -6, filter: "blur(4px)", transition: { duration: 0.12 } }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          >
            {current.content}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
