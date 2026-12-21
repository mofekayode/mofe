import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { accessCookie, accessToken, codeMatches, isExpired, proposalBySlug } from "@/lib/proposals";
import { ProposalView, longDate } from "@/components/proposal/ProposalView";
import { Expired, Gate } from "@/components/proposal/Gate";
import { Remember } from "@/components/proposal/Remember";

/** The same title for every proposal, so a link preview never shows who it's for. */
export const metadata: Metadata = { title: "A private proposal" };

type Props = {
  params: Promise<{ project: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/**
 * upwork.mofekayode.com/<slug>: one proposal, built from its definition in lib/proposals.
 * It opens with the access code, from the PDF's link (?k=CODE), the gate, or a cookie left by
 * an earlier visit. Past its expiry date it says so instead.
 */
export default async function ProposalPage({ params, searchParams }: Props) {
  const p = proposalBySlug((await params).project);
  if (!p) notFound();
  if (isExpired(p)) return <Expired until={longDate(p.expires)} />;

  const k = (await searchParams).k;
  const code = typeof k === "string" ? k : undefined;
  const byLink = code !== undefined && codeMatches(p, code);
  const byCookie = (await cookies()).get(accessCookie(p))?.value === accessToken(p);

  if (!byLink && !byCookie) return <Gate wrong={code !== undefined} />;

  return (
    <>
      {byLink && !byCookie && code ? <Remember slug={p.slug} code={code} /> : null}
      <ProposalView p={p} />
    </>
  );
}
