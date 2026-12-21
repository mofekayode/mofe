import Link from "next/link";
import { cases, type CaseMeta } from "@/lib/site";
import { Reveal } from "@/components/motion/Reveal";
import { WorkflowMini } from "./minis/WorkflowMini";
import { EvidenceMini } from "./minis/EvidenceMini";
import { LedgerMini } from "./minis/LedgerMini";
import { ListingWatchMini } from "./minis/ListingWatchMini";
import { PortfolioMini } from "./minis/PortfolioMini";

const VISUAL: Record<string, React.ReactNode> = {
  "multi-agent-workflows": <WorkflowMini />,
  "multimodal-evidence": <EvidenceMini />,
  "grounded-retrieval": <LedgerMini />,
  "listing-monitoring": <ListingWatchMini />,
  "portfolio-health": <PortfolioMini />,
};

function CaseCard({ c, wide }: { c: CaseMeta; wide?: boolean }) {
  return (
    <article
      className={`card case-card${wide ? " card--feature case-card--wide" : ""}`}
      style={{ "--c1": c.c1, "--c2": c.c2 } as React.CSSProperties}
    >
      {!wide && <div className="card-visual">{VISUAL[c.slug]}</div>}
      <div className="card-copy">
        <h3 className="card-title">
          <Link href={`/work/${c.slug}`} className="stretched">
            {c.card}
          </Link>
        </h3>
        <p className="case-card-sub">{c.sub}</p>
        <p className="card-text">{c.blurb}</p>
        <div className="case-card-links">
          <span className="link-arrow">Business walkthrough</span>
          <Link href={`/work/${c.slug}?view=technical`} className="tech-link lift">
            Technical design
          </Link>
        </div>
      </div>
      {wide && <div className="card-visual">{VISUAL[c.slug]}</div>}
    </article>
  );
}

/** Real PrepProof systems. The first gets a full-width card; the rest pair up. `only` shows just those, in pairs. */
export function CaseCards({ only }: { only?: string[] } = {}) {
  const list = only ? cases.filter((c) => only.includes(c.slug)) : cases;
  return (
    <div className="bento">
      {list.map((c, i) => {
        const wide = !only && i === 0;
        return (
          <Reveal key={c.slug} className={`bento-item ${wide ? "span-12" : "span-6"}`} delay={i % 2}>
            <CaseCard c={c} wide={wide} />
          </Reveal>
        );
      })}
    </div>
  );
}
