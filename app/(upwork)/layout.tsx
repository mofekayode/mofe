import type { Metadata } from "next";
import { Providers } from "@/components/site/Providers";
import { UpworkNav } from "@/components/upwork/UpworkNav";
import { UpworkFooter } from "@/components/upwork/UpworkFooter";

export const metadata: Metadata = {
  metadataBase: new URL("https://upwork.mofekayode.com"),
  title: { default: "Mofe Kayode · Software in production", template: "%s · Mofe Kayode" },
  description: "AI agents, automation, data systems and applications Mofe Kayode built and runs in production.",
  robots: { index: false, follow: false },
  // Replace what the root layout sets for mofekayode.com, so no tag here points back at the main site
  // or names the company: the work on this site is anonymized.
  keywords: ["Mofe Kayode", "Software Engineer", "CTO", "AI systems", "RAG", "Agents", "Case studies"],
  authors: [{ name: "Mofe Kayode" }],
  alternates: { canonical: null },
  openGraph: {
    type: "website",
    url: "https://upwork.mofekayode.com",
    siteName: "Mofe Kayode",
    title: "Mofe Kayode · Software in production",
    description: "AI agents, automation, data systems and applications Mofe Kayode built and runs in production.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Mofe Kayode · Software in production",
    description: "AI agents, automation, data systems and applications Mofe Kayode built and runs in production.",
  },
};

/**
 * upwork.mofekayode.com (proxy.ts sends that host here). The same work as the main site with every
 * contact detail left out, because Upwork doesn't allow them before a contract starts: no contact
 * button, no email or LinkedIn, no contact form. Proposals live here too, one per client.
 */
export default function UpworkLayout({ children }: { children: React.ReactNode }) {
  return (
    <Providers mode="upwork">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <UpworkNav />
      <main id="main">{children}</main>
      <UpworkFooter />
    </Providers>
  );
}
