import Link from "next/link";
import { listedCases, site } from "@/lib/site";

/** The main site's footer without the LinkedIn link or the résumé (which carries contact details). */
export function UpworkFooter() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <p>
          © {new Date().getFullYear()} {site.name}. Former Google engineer; co-founder and CTO of PrepProof.
        </p>
        <nav aria-label="Footer">
          {listedCases.map((c) => (
            <Link key={c.slug} href={`/work/${c.slug}`}>
              {c.short}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
