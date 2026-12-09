"use client";

import { Tooltip } from "@/components/motion/Tooltip";
import { cx } from "@/lib/cx";

export type LabelKind = "reference" | "illustrative" | "target" | "measured-demo" | "measured-prod";

const LABELS: Record<LabelKind, { text: string; def: string }> = {
  reference: {
    text: "Reference architecture",
    def: "A design I can build and defend. No client engagement or deployment is claimed.",
  },
  illustrative: {
    text: "Illustrative example",
    def: "Synthetic fixtures written for this case: the distributor, names, prices, timestamps and traces.",
  },
  target: {
    text: "Pilot target",
    def: "A proposed acceptance criterion to agree with the buyer, not a measured result.",
  },
  "measured-demo": { text: "Measured in demo", def: "Observed in a dated demo run with stated fixtures." },
  "measured-prod": { text: "Measured in production", def: "Observed in delivered work, disclosed with permission." },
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
