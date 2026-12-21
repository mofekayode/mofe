import type { WalkthroughProposal } from "@/lib/proposals";
import { DataTable } from "@/components/case/CaseParts";
import { cx } from "@/lib/cx";
import { FreightReview } from "./demos/freight-review/FreightReview";
import s from "./Proposal.module.css";

const walkthroughs = { "freight-review": FreightReview };

/**
 * A walkthrough page: straight into one interactive review under the nav, a line saying what it is,
 * and the planned workflow behind it, collapsed. No intro, prices or contact details.
 */
export function WalkthroughView({ p }: { p: WalkthroughProposal }) {
  const Walkthrough = walkthroughs[p.walkthrough];
  return (
    <div className={cx("page-case", s.root)}>
      <section id="demo" className={s.walkthrough} aria-label="Interactive walkthrough">
        <div className="container">
          <Walkthrough />
          <p className="wide-note">{p.note}</p>
          <details className={s.more}>
            <summary>Proposed workflow</summary>
            <div>
              <p className={s.workflowNote}>{p.workflow.note}</p>
              <DataTable head={["Step", "Planned integration", "In this sample"]} rows={p.workflow.rows} caption="Proposed workflow" />
            </div>
          </details>
        </div>
      </section>
    </div>
  );
}
