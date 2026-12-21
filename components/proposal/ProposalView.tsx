import Link from "next/link";
import type { Proposal } from "@/lib/proposals/types";
import { Block, DataTable, Wide } from "@/components/case/CaseParts";
import { CaseCards } from "@/components/home/CaseCards";
import { Reveal } from "@/components/motion/Reveal";
import { cx } from "@/lib/cx";
import { demos } from "./demos";
import s from "./Proposal.module.css";

export const longDate = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

/** The whole proposal page, from one Proposal definition. Only the demo differs in code between proposals. */
export function ProposalView({ p }: { p: Proposal }) {
  const Demo = demos[p.demo.component];
  const t = p.problem.table;

  return (
    <div className={cx("page-case", s.root)}>
      {/* ---------- Hero ---------- */}
      <section className="case-hero">
        <div className="container">
          <p className="eyebrow" data-hero style={{ "--i": 0 } as React.CSSProperties}>
            Proposal for {p.client.name} · {longDate(p.date)}
          </p>
          <h1 className={cx("h-xl", s.title)} data-hero style={{ "--i": 1 } as React.CSSProperties}>
            {p.hero.title}
          </h1>
          <p className={cx("case-grad", s.sub)} data-hero style={{ "--i": 2 } as React.CSSProperties}>
            {p.hero.sub}
          </p>
          <p className="lead case-lead" data-hero style={{ "--i": 3 } as React.CSSProperties}>
            {p.hero.lead}
          </p>
          <div className={s.heroActions} data-hero style={{ "--i": 4 } as React.CSSProperties}>
            <a href="#demo" className="btn">
              See a demo
            </a>
            <a href="#plan" className="btn btn--ghost">
              Plan and price
            </a>
          </div>
          <dl className="case-meta" data-hero style={{ "--i": 5 } as React.CSSProperties}>
            {p.facts.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ---------- Demo ---------- */}
      <Wide id="demo" alt kicker="See a demo" title={p.demo.title} lead={p.demo.lead}>
        <Demo />
        {p.demo.tryThis && <p className="wide-note">{p.demo.tryThis}</p>}
      </Wide>

      {/* ---------- Problem ---------- */}
      <Block kicker="The problem" title={p.problem.title}>
        <p className="big">{p.problem.big}</p>
        {p.problem.body.map((x) => (
          <p key={x.slice(0, 40)}>{x}</p>
        ))}
        {t && (
          <DataTable
            head={t.head}
            rows={[...t.rows, ...(t.foot ? [t.foot.map((c, i) => <b key={i}>{c}</b>)] : [])]}
            caption={p.problem.title}
          />
        )}
        {p.problem.note && <p className={s.note}>{p.problem.note}</p>}
      </Block>

      {/* ---------- How it works ---------- */}
      <Wide alt kicker="How it works" title={p.solution.title} lead={p.solution.lead}>
        <ol className={cx("leaks", p.solution.steps.length === 4 && "leaks--4")}>
          {p.solution.steps.map((x, i) => (
            <li key={x.title} className="leak">
              <p className="leak-n">{String(i + 1).padStart(2, "0")}</p>
              <h3>{x.title}</h3>
              <p>{x.text}</p>
            </li>
          ))}
        </ol>
        {p.solution.guardrails && (
          <div className={s.guard}>
            <p className={s.label}>Built in from day one</p>
            <ul>
              {p.solution.guardrails.map((g) => (
                <li key={g.title}>
                  <b>{g.title}</b>
                  {g.text}
                </li>
              ))}
            </ul>
          </div>
        )}
      </Wide>

      {/* ---------- Technical approach ---------- */}
      <Block kicker="Technical approach" title={p.approach.title}>
        {p.approach.lead && <p>{p.approach.lead}</p>}
        <DataTable head={["Area", "What I’ll do", "Why"]} rows={p.approach.rows} caption="Technical approach" />
      </Block>

      {/* ---------- Plan and price ---------- */}
      <Wide id="plan" alt kicker="Plan and price" title={p.plan.title} lead={p.plan.lead}>
        <div className={s.gantt} style={{ "--weeks": p.plan.weeks } as React.CSSProperties}>
          <span />
          <div className={s.scale}>
            {Array.from({ length: p.plan.weeks }, (_, i) => (
              <span key={i}>Wk {i + 1}</span>
            ))}
          </div>
          {p.plan.phases.map((ph) => (
            <div key={ph.name} className={s.ganttRow}>
              <div className={s.ganttLabel}>
                {ph.name}
                <small>{ph.detail}</small>
              </div>
              <div className={s.track}>
                <span
                  className={cx(s.bar, ph.tone && s[ph.tone])}
                  style={{ "--from": ph.from, "--len": ph.len } as React.CSSProperties}
                />
              </div>
            </div>
          ))}
        </div>

        <div className={s.options}>
          {p.options.map((o) => (
            <div key={o.name} className={cx(s.option, o.recommended && s.rec)}>
              <div className={s.optionTop}>
                <h3>{o.name}</h3>
                {o.recommended && <span className={s.recTag}>Recommended</span>}
              </div>
              <p className={s.price}>{o.price}</p>
              <p className={s.optionSub}>{o.sub}</p>
              <ul className={s.checks}>
                {o.includes.map((x) => (
                  <li key={x}>{x}</li>
                ))}
                {o.excludes?.map((x) => (
                  <li key={x} className={s.no}>
                    {x}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        {p.terms && <p className="wide-note">{p.terms}</p>}
      </Wide>

      {/* ---------- Related work ---------- */}
      {p.cases.length > 0 && (
        <Wide kicker="Related work" title="I’ve built systems like this before." lead="In production, with the engineering behind each. Client and industry details are changed.">
          <CaseCards only={p.cases} />
        </Wide>
      )}

      {/* ---------- Next steps ---------- */}
      <Wide alt kicker="Next steps" title="Ready when you are.">
        <ol className="leaks">
          {p.next.map((x, i) => (
            <li key={x.title} className="leak">
              <p className="leak-n">{String(i + 1).padStart(2, "0")}</p>
              <h3>{x.title}</h3>
              <p>{x.text}</p>
            </li>
          ))}
        </ol>
        <Reveal>
          <p className="wide-note">
            Prepared for {p.client.contact ? `${p.client.contact}, ${p.client.role ? `${p.client.role}, ` : ""}` : ""}
            {p.client.name}. Valid until {longDate(p.expires)}. <Link href="#demo" className={s.inline}>Back to the demo</Link>
          </p>
        </Reveal>
      </Wide>
    </div>
  );
}
