import { Providers } from "@/components/site/Providers";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";
import { site } from "@/lib/site";

const personLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  jobTitle: "Co-founder & CTO",
  worksFor: { "@type": "Organization", name: "PrepProof" },
  alumniOf: { "@type": "CollegeOrUniversity", name: "Northeastern University", address: { "@type": "PostalAddress", addressLocality: "Boston", addressRegion: "MA" } },
  url: site.url,
  sameAs: [site.linkedin],
  knowsAbout: ["Software engineering", "Retrieval-augmented generation", "AI agents", "Entrepreneurship"],
};

/** mofekayode.com: the full site, with contact details. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <Providers contact={{ email: site.email, linkedin: site.linkedin }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personLd) }} />
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Nav />
      <main id="main">{children}</main>
      <Footer />
    </Providers>
  );
}
