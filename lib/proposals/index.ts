import "server-only";
import type { Proposal } from "./types";
import { haldenFreight } from "./halden-freight";
import { haldenFreightFull } from "./samples/halden-freight-full";
import { haldenFreightWalkthrough } from "./halden-freight-walkthrough";
import { freightQuotation } from "./freight-quotation";

export type { Proposal, DemoProposal, FullProposal, WalkthroughProposal, QuotationProposal } from "./types";

/** Every proposal served at upwork.mofekayode.com/<slug>. Add new ones here. */
const proposals: Proposal[] = [haldenFreight, haldenFreightWalkthrough, freightQuotation];

/** Samples of each kind, for previewing the templates. The dev server serves them; production never does. */
const samples: Proposal[] = process.env.NODE_ENV === "production" ? [] : [haldenFreightFull];

export const proposalBySlug = (slug: string) => [...proposals, ...samples].find((p) => p.slug === slug);

/** Codes are compared without case or spaces, so "7q2 m4k" opens 7Q2M4K. */
const normal = (s: string) => s.replace(/\s+/g, "").toUpperCase();
export const codeMatches = (p: Proposal, input: unknown) => typeof input === "string" && normal(input) === normal(p.code);

/** Valid through the end of its `expires` day. */
export const isExpired = (p: Proposal, now = new Date()) => now > new Date(`${p.expires}T23:59:59`);

/** "December 20, 2026" from "2026-12-20". */
export const longDate = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
