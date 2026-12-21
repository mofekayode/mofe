import type { DemoKey } from "@/components/proposal/demos";

/**
 * Everything one proposal page needs, in one place. A new proposal is a new file in lib/proposals
 * plus, when it needs one, a new demo in components/proposal/demos. The page itself is shared.
 *
 * Its address is upwork.mofekayode.com/<slug>. The page opens with ?k=<code> (the link in the PDF
 * carries it) or after the visitor types the code; past `expires` it says the proposal has expired.
 */
export type Proposal = {
  slug: string;
  /** Access code. Letters and digits; case and spaces are ignored when it's typed. */
  code: string;
  /** Proposal date and last day it's valid, as YYYY-MM-DD. */
  date: string;
  expires: string;
  client: { name: string; contact?: string; role?: string };

  hero: { title: string; sub: string; lead: string };
  /** The fact row under the hero: [label, value]. */
  facts: Array<[string, string]>;

  /** The interactive demo: which component, and the words around it. */
  demo: {
    component: DemoKey;
    title: string;
    lead: string;
    /** One line that tells the visitor where to look for the moment that sells it. */
    tryThis?: string;
  };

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

  /** Case study slugs from lib/site.ts, shown as related work. */
  cases: string[];

  next: Array<{ title: string; text: string }>;
};
