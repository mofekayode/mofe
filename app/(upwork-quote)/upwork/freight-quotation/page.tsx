import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { codeMatches, isExpired, longDate, proposalBySlug } from "@/lib/proposals";
import { Expired, Gate } from "@/components/proposal/Gate";
import { QuotationView } from "@/components/proposal/QuotationView";

/** The same title as every proposal, so a link preview never shows who it's for. */
export const metadata: Metadata = { title: "A private proposal" };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

/**
 * upwork.mofekayode.com/freight-quotation: the quotation walkthrough. The same access rules as every
 * proposal (see app/(upwork)/upwork/[project]/page.tsx): the code in the address, nothing remembered,
 * expired after its date. Only the layout differs, for the footer.
 */
export default async function QuotationPage({ searchParams }: Props) {
  const p = proposalBySlug("freight-quotation");
  if (!p || p.kind !== "quotation") notFound();
  if (isExpired(p)) return <Expired until={longDate(p.expires)} />;

  const k = (await searchParams).k;
  const code = typeof k === "string" ? k : undefined;
  if (!codeMatches(p, code)) return <Gate wrong={code !== undefined} />;

  return <QuotationView p={p} />;
}
