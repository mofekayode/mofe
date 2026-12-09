import Link from "next/link";
import type { ReactNode } from "react";
import { cases, invite, site, type CaseMeta } from "@/lib/site";
import { Reveal } from "@/components/motion/Reveal";
import { Magnetic } from "@/components/motion/Magnetic";
import { CopyEmail } from "@/components/site/CopyEmail";
import { ArrowRight, MailIcon } from "@/components/site/Icons";
import { StatusLabel, type LabelKind } from "./StatusLabel";

const v = (o: Record<string, string | number>) => o as React.CSSProperties;

export function CaseHero({
  meta,
  title,
  lead,
  facts,
  labels = ["production"],
}: {
  meta: CaseMeta;
  title: string;
  lead: string;
  facts: Array<[string, string]>;
  labels?: LabelKind[];
}) {
  return (
    <section className="case-hero" style={v({ "--c1": meta.c1, "--c2": meta.c2 })}>
      <div className="container">
        <div data-hero style={v({ "--i": 0 })}>
          <Link className="back-link" href="/#systems">
            All case studies
          </Link>
        </div>
        <p className="eyebrow" data-hero style={v({ "--i": 1 })}>
          PrepProof case study · {meta.title}
        </p>
        <h1 className="case-title" data-hero style={v({ "--i": 2 })}>
          {title}
        </h1>
        <p className="case-sub case-grad" data-hero style={v({ "--i": 3 })}>
          {meta.headline}
        </p>
        <p className="lead case-lead" data-hero style={v({ "--i": 4 })}>
          {lead}
        </p>
        <div className="case-labels" data-hero style={v({ "--i": 5 })}>
          {labels.map((k) => (
            <StatusLabel key={k} kind={k} />
          ))}
        </div>
        <dl className="case-meta" data-hero style={v({ "--i": 6 })}>
          {facts.map(([k, val]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{val}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

/** Two-column editorial block: sticky heading on the left, body on the right. */
export function Block({
  kicker,
  title,
  children,
  id,
  alt,
}: {
  kicker?: ReactNode;
  title: ReactNode;
  children: ReactNode;
  id?: string;
  alt?: boolean;
}) {
  return (
    <section className={`case-section${alt ? " section--alt" : ""}`} id={id}>
      <div className="container case-grid">
        <Reveal as="h2">
          {kicker && <span className="block-kicker">{kicker}</span>}
          {title}
        </Reveal>
        <Reveal className="case-body" delay={1}>
          {children}
        </Reveal>
      </div>
    </section>
  );
}

/** Full-width section with a centred head, for demos and diagrams. */
export function Wide({
  kicker,
  title,
  lead,
  labels,
  children,
  id,
  alt,
}: {
  kicker?: ReactNode;
  title: ReactNode;
  lead?: ReactNode;
  labels?: LabelKind[];
  children: ReactNode;
  id?: string;
  alt?: boolean;
}) {
  return (
    <section className={`case-section wide${alt ? " section--alt" : ""}`} id={id}>
      <div className="container">
        <Reveal className="wide-head">
          {kicker && <p className="eyebrow">{kicker}</p>}
          <h2 className="h-lg">{title}</h2>
          {lead && <p className="lead">{lead}</p>}
          {labels && (
            <div className="case-labels">
              {labels.map((k) => (
                <StatusLabel key={k} kind={k} />
              ))}
            </div>
          )}
        </Reveal>
        <Reveal delay={1}>{children}</Reveal>
      </div>
    </section>
  );
}

export function DataTable({
  head,
  rows,
  caption,
  mono,
}: {
  head: string[];
  rows: ReactNode[][];
  caption?: string;
  mono?: boolean;
}) {
  return (
    <div className="dt-wrap">
      <table className={`dt${mono ? " dt--mono" : ""}`}>
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead>
          <tr>
            {head.map((h) => (
              <th key={h} scope="col">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((c, j) =>
                j === 0 ? (
                  <th key={j} scope="row">
                    {c}
                  </th>
                ) : (
                  <td key={j}>{c}</td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Code({ children, label }: { children: string; label?: string }) {
  return (
    <figure className="codeblock">
      {label && <figcaption>{label}</figcaption>}
      <pre>
        <code>{children}</code>
      </pre>
    </figure>
  );
}

export function NextCase({ current }: { current: string }) {
  const next = cases[(cases.findIndex((c) => c.slug === current) + 1) % cases.length];
  if (!next || next.slug === current) return null;
  return (
    <section className="next-case">
      <div className="container">
        <Reveal>
          <Link href={`/work/${next.slug}`} className="card next-card" style={v({ "--c1": next.c1, "--c2": next.c2 })}>
            <div className="card-visual" aria-hidden />
            <div>
              <p className="eyebrow">Next case study</p>
              <h2>{next.short}</h2>
              <p>{next.headline}</p>
            </div>
            <span className="next-arrow" aria-hidden>
              <ArrowRight />
            </span>
          </Link>
        </Reveal>
      </div>
    </section>
  );
}

export function Invite({ subject }: { subject: string }) {
  const [q, ...rest] = invite.split("? ");
  return (
    <section className="section contact invite" id="invite">
      <Reveal className="container narrow">
        <p className="eyebrow">Work with me</p>
        <h2 className="display-2">{q}?</h2>
        <p className="lead">{rest.join("? ")}</p>
        <div className="contact-actions">
          <Magnetic>
            <a className="btn btn--lg" href={`mailto:${site.email}?subject=${encodeURIComponent(subject)}`}>
              <MailIcon />
              Send me the workflow
            </a>
          </Magnetic>
        </div>
        <CopyEmail />
      </Reveal>
    </section>
  );
}
