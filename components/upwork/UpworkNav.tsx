"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { cx } from "@/lib/cx";
import { Tooltip } from "@/components/motion/Tooltip";
import { useSite } from "@/components/site/Providers";
import { ThemeToggle } from "@/components/site/ThemeToggle";
import { SearchIcon } from "@/components/site/Icons";

/**
 * The nav on upwork.mofekayode.com: brand, case studies, search and theme. No contact button.
 * It doesn't read the pathname: behind the proxy's rewrite the server and the browser see different
 * paths, and anything rendered from it would mismatch on hydration.
 */
export function UpworkNav() {
  const { openCommand } = useSite();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <header className={cx("nav", scrolled && "is-scrolled")}>
      <div className="container nav-inner">
        <Link href="/" className="brand" aria-label="Mofe Kayode, home">
          <span className="brand-mark">M</span>
          <span className="brand-name">Mofe Kayode</span>
        </Link>
        <nav className="nav-links" aria-label="Primary">
          <Link href="/#systems">
            <span>Case studies</span>
          </Link>
        </nav>
        <div className="nav-actions">
          <Tooltip label="Search" kbd="⌘K" side="bottom">
            <button type="button" className="icon-btn" aria-label="Open command menu" onClick={openCommand}>
              <SearchIcon />
            </button>
          </Tooltip>
          <Tooltip label="Appearance" side="bottom">
            <ThemeToggle />
          </Tooltip>
        </div>
      </div>
    </header>
  );
}
