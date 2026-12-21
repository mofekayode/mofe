import { Providers } from "@/components/site/Providers";
import { UpworkNav } from "@/components/upwork/UpworkNav";
import { site } from "@/lib/site";
import { metadata as upworkMetadata } from "../(upwork)/layout";

/** The Upwork site's own metadata: not indexed, no tag pointing at the main site. */
export const metadata = upworkMetadata;

/**
 * The Upwork chrome for the quotation walkthrough, with a local footer. The shared Upwork footer names a
 * former employer; this page shows only my name, so it gets its own footer and the shared layout stays
 * as it is. Same nav, same mode, no contact details.
 */
export default function UpworkQuoteLayout({ children }: { children: React.ReactNode }) {
  return (
    <Providers mode="upwork">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <UpworkNav />
      <main id="main">{children}</main>
      <footer className="footer">
        <div className="container footer-inner">
          <p>
            © {new Date().getFullYear()} {site.name}
          </p>
        </div>
      </footer>
    </Providers>
  );
}
