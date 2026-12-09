"use client";

import { Tooltip } from "@/components/motion/Tooltip";
import { cx } from "@/lib/cx";

export type LabelKind = "production" | "proposed" | "measured-prod";

const LABELS: Record<LabelKind, { text: string; def: string }> = {
  production: {
    text: "In production at PrepProof",
    def: "Running in PrepProof’s systems today. Client names and store numbers are changed.",
  },
  proposed: {
    text: "Proposed next step",
    def: "Designed but not built yet. Marked wherever it applies.",
  },
  "measured-prod": { text: "Measured in production", def: "Observed in a real production run, not a demo." },
};

/** Publication status as a quiet text label. The definition is on hover/focus and always in the accessibility tree. */
export function StatusLabel({ kind, compact, className }: { kind: LabelKind; compact?: boolean; className?: string }) {
  const l = LABELS[kind];
  return (
    <Tooltip label={l.def} wide>
      <span className={cx("status", `status--${kind}`, compact && "status--sm", className)} tabIndex={0}>
        {l.text}
        <span className="sr-only">: {l.def}</span>
      </span>
    </Tooltip>
  );
}
