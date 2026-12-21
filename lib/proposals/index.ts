import "server-only";
import type { Proposal } from "./types";
import { haldenFreight } from "./halden-freight";

export type { Proposal } from "./types";

/** Every proposal served at upwork.mofekayode.com/<slug>. Add new ones here. */
const proposals: Proposal[] = [haldenFreight];

export const proposalBySlug = (slug: string) => proposals.find((p) => p.slug === slug);

/** Codes are compared without case or spaces, so "7q2 m4k" opens 7Q2M4K. */
const normal = (s: string) => s.replace(/\s+/g, "").toUpperCase();
export const codeMatches = (p: Proposal, input: unknown) => typeof input === "string" && normal(input) === normal(p.code);

/** Valid through the end of its `expires` day. */
export const isExpired = (p: Proposal, now = new Date()) => now > new Date(`${p.expires}T23:59:59`);
