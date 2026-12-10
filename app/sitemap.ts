import type { MetadataRoute } from "next";
import { listedCases, site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: site.url, changeFrequency: "monthly", priority: 1 },
    { url: `${site.url}/resume`, changeFrequency: "monthly", priority: 0.9 },
    ...listedCases.map((c) => ({ url: `${site.url}/work/${c.slug}`, changeFrequency: "monthly" as const, priority: 0.8 })),
  ];
}
