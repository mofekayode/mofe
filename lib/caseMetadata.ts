import type { Metadata } from "next";
import { site, type CaseMeta } from "@/lib/site";

/** Page metadata for a case study. Link previews get the case's own text, not the site-wide description. */
export function caseMetadata(meta: CaseMeta, description: string): Metadata {
  const url = `/work/${meta.slug}`;
  const title = `${meta.card} · ${site.name}`;
  return {
    title: meta.card,
    description,
    alternates: { canonical: url },
    openGraph: { type: "article", url, siteName: site.name, title, description },
    twitter: { card: "summary_large_image", title, description },
  };
}
