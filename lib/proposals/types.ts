import type { DemoKey } from "@/components/proposal/demos";

/**
 * Everything one proposal page needs, in one place. A new proposal is a new file in lib/proposals
 * plus, when it needs one, a new demo in components/proposal/demos. The pages themselves are shared.
 *
 * Its address is upwork.mofekayode.com/<slug>. The page opens with ?k=<code> (the link in the PDF
 * carries it) or after the visitor types the code; past `expires` it says the proposal has expired.
 *
 * Two kinds:
 *   - "demo", the default for Upwork: a short intro, the interactive demo, how I'd build it, related
 *     work and one question. Readable in about 90 seconds. No prices, timelines or invented numbers.
 *   - "full", for after discovery: the problem, the plan, prices and terms as well.
 */
export type Proposal = DemoProposal | FullProposal | WalkthroughProposal | QuotationProposal;

type Base = {
  slug: string;
  /** Access code. Letters and digits; case and spaces are ignored when it's typed. */
  code: string;
  /** Proposal date and last day it's valid, as YYYY-MM-DD. */
  date: string;
  expires: string;
  client: { name: string; contact?: string; role?: string };

  /** The interactive demo. Its data must be labelled as simulated inside the demo itself. */
  demo: {
    component: DemoKey;
    /** One line under the demo that tells the visitor where to find the moment that sells it. */
    tryThis?: string;
  };

  /** Case study slugs from lib/site.ts, shown as related work. One or two. */
  cases: string[];
};

export type DemoProposal = Base & {
  kind: "demo";
  hero: {
    title: string;
    /** At most two sentences, ending with what to try in the demo below. */
    intro: string;
  };
  /** How I'd build it: three or four short points, and the technical detail behind a toggle. */
  build: {
    title: string;
    points: Array<{ title: string; text: string }>;
    /** [area, what I'll do, why], shown when the visitor opens "View technical approach". */
    technical?: Array<[string, string, string]>;
  };
  /** Why I've built something like this before: a short paragraph, and optionally a one-line follow-up. */
  credibility: string[];
  /** One question about their process that only someone who understood it would ask. */
  question: string;
};

export type FullProposal = Base & {
  kind: "full";
  hero: { title: string; sub: string; lead: string };
  /** The fact row under the hero: [label, value]. */
  facts: Array<[string, string]>;

  demo: { title: string; lead: string };

  problem: {
    title: string;
    big: string;
    body: string[];
    table?: { head: string[]; rows: string[][]; foot?: string[] };
    note?: string;
  };

  solution: {
    title: string;
    lead?: string;
    steps: Array<{ title: string; text: string }>;
    guardrails?: Array<{ title: string; text: string }>;
  };

  /** The technical approach, for the client's engineering reviewer: [area, what I'll do, why]. */
  approach: { title: string; lead?: string; rows: Array<[string, string, string]> };

  plan: {
    title: string;
    lead?: string;
    weeks: number;
    phases: Array<{ name: string; detail: string; from: number; len: number; tone?: "soft" | "accent" }>;
  };

  options: Array<{
    name: string;
    price: string;
    sub: string;
    includes: string[];
    excludes?: string[];
    recommended?: boolean;
  }>;
  /** Shown under the options, e.g. how milestones are paid. */
  terms?: string;

  next: Array<{ title: string; text: string }>;
};

/**
 * A walkthrough: the page opens straight on one interactive review, with a line saying what it is and
 * the planned workflow behind it, collapsed.
 */
export type WalkthroughProposal = Pick<Base, "slug" | "code" | "date" | "expires"> & {
  kind: "walkthrough";
  walkthrough: "freight-review";
  /** Under the walkthrough: what it is, and what it isn't. */
  note: string;
  /** Collapsed under "Proposed workflow": [step, the planned integration, what this sample does instead]. */
  workflow: { note: string; rows: Array<[string, string, string]> };
};

/**
 * A quotation walkthrough. It has its own route, app/(upwork-quote), so its page can carry a footer
 * that names no employer; the shared Upwork layout stays as it is.
 */
export type QuotationProposal = Pick<Base, "slug" | "code" | "date" | "expires"> & {
  kind: "quotation";
  /** Under the walkthrough: what it is, and what it isn't. */
  note: string;
  /** "How I’d build it": four short lines, and a note that the live APIs are outside the walkthrough. */
  build: { lines: string[]; note: string };
};
