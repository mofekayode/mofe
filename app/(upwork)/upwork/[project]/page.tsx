import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { codeMatches, isExpired, longDate, proposalBySlug } from "@/lib/proposals";
import { DemoProposalView } from "@/components/proposal/DemoProposalView";
import { FullProposalView } from "@/components/proposal/FullProposalView";
import { Expired, Gate } from "@/components/proposal/Gate";
import { WalkthroughView } from "@/components/proposal/WalkthroughView";

/** The same title for every proposal, so a link preview never shows who it's for. */
export const metadata: Metadata = { title: "A private proposal" };

type Props = {
  params: Promise<{ project: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/**
 * upwork.mofekayode.com/<slug>: one proposal, built from its definition in lib/proposals: the short
 * demo page (the Upwork default) or the full proposal.
 * It opens only with its access code in the address (?k=CODE), as the PDF links to it or as the
 * gate's form sends it. Nothing is remembered: the plain address always asks for the code.
 * Past its expiry date it says so instead.
 */
export default async function ProposalPage({ params, searchParams }: Props) {
  const p = proposalBySlug((await params).project);
  if (!p) notFound();
  if (isExpired(p)) return <Expired until={longDate(p.expires)} />;

  const k = (await searchParams).k;
  const code = typeof k === "string" ? k : undefined;
  if (!codeMatches(p, code)) return <Gate wrong={code !== undefined} />;

  if (p.kind === "walkthrough") return <WalkthroughView p={p} />;
  // Served by its own route, app/(upwork-quote), which wins for its slug; never through this one.
  if (p.kind === "quotation") notFound();
  return p.kind === "demo" ? <DemoProposalView p={p} /> : <FullProposalView p={p} />;
}
