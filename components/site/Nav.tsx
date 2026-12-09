"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { sections } from "@/lib/site";
import { cx } from "@/lib/cx";
import { Tooltip } from "@/components/motion/Tooltip";
import { useSite } from "./Providers";
import { ThemeToggle } from "./ThemeToggle";
import { SearchIcon } from "./Icons";

export function Nav() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const { openCommand } = useSite();
  const [scrolled, setScrolled] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const [active, setActive] = useState<string | null>(null);
  const [menu, setMenu] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("menu-open", menu);
  }, [menu]);

  useEffect(() => setMenu(false), [pathname]);

  // Scroll-spy: the pill rests on the section you're reading.
  useEffect(() => {
    if (!isHome) {
      setActive(pathname.startsWith("/work") ? "systems" : pathname.startsWith("/resume") ? "resume" : null);
      return;
    }
    const els = sections
      .filter((s) => !s.href)
      .map((s) => document.getElementById(s.id))
      .filter((x): x is HTMLElement => !!x);
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    const onTop = () => window.scrollY < window.innerHeight * 0.5 && setActive(null);
    window.addEventListener("scroll", onTop, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onTop);
    };
  }, [isHome, pathname]);

  const href = (id: string) => (isHome ? `#${id}` : `/#${id}`);
  const to = (s: (typeof sections)[number]) => s.href ?? href(s.id);
  const pill = hovered ?? active;

  return (
    <>
      <header className={cx("nav", (scrolled || !isHome) && "is-scrolled")}>
        <div className="container nav-inner">
          <Link href="/" className="brand" aria-label="Mofe Kayode, home">
            <span className="brand-mark">M</span>
            <span className="brand-name">Mofe Kayode</span>
          </Link>

          <nav className="nav-links" aria-label="Primary" onMouseLeave={() => setHovered(null)}>
            {sections.map((s) => (
              <Link
                key={s.id}
                href={to(s)}
                className={cx(active === s.id && "is-active")}
                aria-current={active === s.id ? "true" : undefined}
                onMouseEnter={() => setHovered(s.id)}
                onFocus={() => setHovered(s.id)}
                onBlur={() => setHovered(null)}
              >
                {pill === s.id && (
                  <motion.span
                    layoutId="nav-pill"
                    className="nav-pill"
                    transition={{ type: "spring", stiffness: 520, damping: 40 }}
                  />
                )}
                <span>{s.label}</span>
              </Link>
            ))}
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
            <Link href={href("contact")} className="nav-cta">
              Get in touch
            </Link>
            <button
              type="button"
              className="icon-btn nav-menu-btn"
              aria-label={menu ? "Close menu" : "Open menu"}
              aria-expanded={menu}
              aria-controls="mobile-menu"
              onClick={() => setMenu((m) => !m)}
            >
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>

      <div id="mobile-menu" className="mobile-menu" aria-hidden={!menu} inert={!menu}>
        <nav aria-label="Mobile">
          {sections.map((s, i) => (
            <Link key={s.id} href={to(s)} style={{ "--i": i } as React.CSSProperties} onClick={() => setMenu(false)}>
              {s.label}
            </Link>
          ))}
        </nav>
      </div>
    </>
  );
}
