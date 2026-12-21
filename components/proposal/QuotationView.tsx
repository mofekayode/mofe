import type { QuotationProposal } from "@/lib/proposals";
import { cx } from "@/lib/cx";
import { QuoteReview } from "./demos/freight-quote/QuoteReview";
import q from "./demos/freight-quote/QuoteReview.module.css";
import s from "./Proposal.module.css";

/**
 * The quotation walkthrough page: straight into the working panel under the nav, a line saying what it
 * is, and how I'd build it, collapsed. No hero, prices for my work, timeline or contact details.
 */
export function QuotationView({ p }: { p: QuotationProposal }) {
  return (
    <div className={cx("page-case", s.root)}>
      <section id="demo" className={s.walkthrough} aria-label="Interactive walkthrough">
        <div className="container">
          <QuoteReview />
          <p className="wide-note">{p.note}</p>
          <details className={s.more}>
            <summary>How I’d build it</summary>
            <div className={q.build}>
              <ol>
                {p.build.lines.map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ol>
              <p>{p.build.note}</p>
            </div>
          </details>
        </div>
      </section>
    </div>
  );
}
