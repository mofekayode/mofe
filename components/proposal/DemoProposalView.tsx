import Link from "next/link";
import type { DemoProposal } from "@/lib/proposals";
import { cases } from "@/lib/site";
import { DataTable, Wide } from "@/components/case/CaseParts";
import { Reveal } from "@/components/motion/Reveal";
import { cx } from "@/lib/cx";
import { demos } from "./demos";
import s from "./Proposal.module.css";

/**
 * The Upwork proposal page: something a client can take in within about 90 seconds. A short intro,
 * the demo (its Run button visible on first load on a desktop), how I'd build it with the technical
 * detail behind a toggle, related work, and one question. No prices, timelines or invented numbers:
 * those belong in the conversation, or in a full proposal after discovery.
 */
export function DemoProposalView({ p }: { p: DemoProposal }) {
  const Demo = demos[p.demo.component];
  const related = p.cases.map((slug) => cases.find((c) => c.slug === slug)).filter((c) => c !== undefined);

  return (
    <div className={cx("page-case", s.root)}>
      {/* ---------- 1. Intro ---------- */}
      <section className={s.intro}>
        <div className="container">
          <p className="eyebrow" data-hero style={{ "--i": 0 } as React.CSSProperties}>
            Prepared for {p.client.name}
          </p>
          <h1 className={cx("h-xl", s.title)} data-hero style={{ "--i": 1 } as React.CSSProperties}>
            {p.hero.title}
          </h1>
          <p className={cx("lead", s.introText)} data-hero style={{ "--i": 2 } as React.CSSProperties}>
            {p.hero.intro}
          </p>
        </div>
      </section>

      {/* ---------- 2. The demo ---------- */}
      <section id="demo" className={s.demoSection} aria-label="Interactive demo">
        <div className="container">
          <div data-hero style={{ "--i": 3 } as React.CSSProperties}>
            <Demo />
          </div>
          {p.demo.tryThis && <p className="wide-note">{p.demo.tryThis}</p>}
        </div>
      </section>

      {/* ---------- 3. How I'd build it ---------- */}
      <Wide alt kicker="How I’d build it" title={p.build.title}>
        <ol className={cx("leaks", p.build.points.length === 4 && "leaks--4")}>
          {p.build.points.map((x, i) => (
            <li key={x.title} className="leak">
              <p className="leak-n">{String(i + 1).padStart(2, "0")}</p>
              <h3>{x.title}</h3>
              <p>{x.text}</p>
            </li>
          ))}
        </ol>
        {p.build.technical && (
          <details className={s.more}>
            <summary>View technical approach</summary>
            <DataTable head={["Area", "What I’ll do", "Why"]} rows={p.build.technical} caption="Technical approach" />
          </details>
        )}
      </Wide>

      {/* ---------- 4. Relevant experience ---------- */}
      <section className={s.experience}>
        <div className="container">
          <Reveal className={s.expHead}>
            <p className="eyebrow">Relevant experience</p>
            {p.credibility.map((x) => (
              <p key={x.slice(0, 40)} className={s.cred}>
                {x}
              </p>
            ))}
          </Reveal>
          {related.length > 0 && (
            <Reveal className={s.caseLinks} delay={1}>
              {related.map((c) => (
                <div key={c.slug} className={s.caseLink} style={{ "--c1": c.c1, "--c2": c.c2 } as React.CSSProperties}>
                  <h3>
                    <Link href={`/work/${c.slug}`}>{c.card}</Link>
                  </h3>
                  <p>{c.sub}</p>
                  <div className="case-card-links">
                    <Link href={`/work/${c.slug}`} className="link-arrow">
                      Business walkthrough
                    </Link>
                    <Link href={`/work/${c.slug}?view=technical`} className="tech-link">
                      Technical design
                    </Link>
                  </div>
                </div>
              ))}
            </Reveal>
          )}
        </div>
      </section>

      {/* ---------- 5. One question ---------- */}
      <section className={s.ask}>
        <div className="container">
          <Reveal className={s.askCard}>
            <p className="eyebrow">One question for you</p>
            <p className={s.question}>{p.question}</p>
            <p className={s.upwork}>Happy to discuss this further on Upwork.</p>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
