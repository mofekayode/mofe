"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { site } from "@/lib/site";
import { useSite } from "./Providers";
import { CheckIcon, CopyIcon } from "./Icons";

/** Email chip whose copy icon morphs into a check, with a toast for confirmation. */
export function CopyEmail({ className = "copy-chip", label }: { className?: string; label?: string }) {
  const { toast } = useSite();
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className={className}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(site.email);
          setDone(true);
          toast("Email copied to clipboard");
          window.setTimeout(() => setDone(false), 1800);
        } catch {
          window.location.href = `mailto:${site.email}`;
        }
      }}
    >
      <span className="swap-icon" aria-hidden>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={done ? "check" : "copy"}
            initial={{ opacity: 0, scale: 0.4, filter: "blur(3px)" }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, scale: 0.4, filter: "blur(3px)" }}
            transition={{ type: "spring", stiffness: 600, damping: 30 }}
          >
            {done ? <CheckIcon /> : <CopyIcon />}
          </motion.span>
        </AnimatePresence>
      </span>
      {label ?? site.email}
    </button>
  );
}
