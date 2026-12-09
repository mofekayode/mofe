import Link from "next/link";
import { site } from "@/lib/site";

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <p>
          © {new Date().getFullYear()} {site.name}. Built with curiosity and caffeine.
        </p>
        <nav aria-label="Footer">
          <Link href="/resume">Résumé</Link>
          <Link href="/work/company-knowledge">Company knowledge</Link>
          <Link href="/work/quote-desk">Quote desk</Link>
          <a href={site.linkedin} target="_blank" rel="noopener noreferrer">
            LinkedIn
          </a>
        </nav>
      </div>
    </footer>
  );
}
