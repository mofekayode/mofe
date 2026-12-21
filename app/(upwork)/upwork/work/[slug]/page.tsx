import type { Metadata } from "next";
import { notFound } from "next/navigation";
import MultiAgent, { metadata as multiAgentMeta } from "@/app/(site)/work/multi-agent-workflows/page";
import Multimodal, { metadata as multimodalMeta } from "@/app/(site)/work/multimodal-evidence/page";
import Retrieval, { metadata as retrievalMeta } from "@/app/(site)/work/grounded-retrieval/page";
import Listing, { metadata as listingMeta } from "@/app/(site)/work/listing-monitoring/page";
import Portfolio, { metadata as portfolioMeta } from "@/app/(site)/work/portfolio-health/page";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
type CasePage = (props: { searchParams: SearchParams }) => Promise<React.ReactElement>;

/**
 * The main site's case studies, rendered on upwork.mofekayode.com. They're the same pages: the
 * (upwork) layout's mode hides the contact button and the contact form inside them.
 */
const PAGES: Record<string, { Page: CasePage; metadata: Metadata }> = {
  "multi-agent-workflows": { Page: MultiAgent, metadata: multiAgentMeta },
  "multimodal-evidence": { Page: Multimodal, metadata: multimodalMeta },
  "grounded-retrieval": { Page: Retrieval, metadata: retrievalMeta },
  "listing-monitoring": { Page: Listing, metadata: listingMeta },
  "portfolio-health": { Page: Portfolio, metadata: portfolioMeta },
};

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(PAGES).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  return PAGES[(await params).slug]?.metadata ?? {};
}

export default async function UpworkCase({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: SearchParams }) {
  const entry = PAGES[(await params).slug];
  if (!entry) notFound();
  return <entry.Page searchParams={searchParams} />;
}
