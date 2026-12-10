import Link from "next/link";
import { listedCases, site } from "@/lib/site";

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <p>
          © {new Date().getFullYear()} {site.name}. Built with curiosity and caffeine.
        </p>
        <nav aria-label="Footer">
          <Link href="/resume">Résumé</Link>
          {listedCases.map((c) => (
            <Link key={c.slug} href={`/work/${c.slug}`}>
              {c.short}
            </Link>
          ))}
          <a href={site.linkedin} target="_blank" rel="noopener noreferrer">
            LinkedIn
          </a>
        </nav>
      </div>
    </footer>
  );
}
