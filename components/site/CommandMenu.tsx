"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { listedCases, sections } from "@/lib/site";
import { cx } from "@/lib/cx";
import { useSite } from "./Providers";
import { ArrowRight, CopyIcon, FlowIcon, LinkedInIcon, MailIcon, MoonIcon, SearchIcon, SunIcon, UserIcon } from "./Icons";

type Item = { id: string; group: string; label: string; hint?: string; keywords?: string; icon: ReactNode; run: () => void };

export function CommandMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const pathname = usePathname();
  const { toggleTheme, toast, theme, mode, contact } = useSite();
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);

  const goSection = (id: string) => {
    if (pathname === "/") {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
      history.replaceState(null, "", `#${id}`);
    } else router.push(`/#${id}`);
  };

  // Upwork doesn't allow contact details before a contract starts, so the Upwork site keeps only these.
  const UPWORK_SAFE = (id: string) => id.startsWith("case-") || id === "theme" || id === "home";

  const items: Item[] = useMemo(
    () => ([
      ...sections.map((s) => ({
        id: `go-${s.id}`,
        group: "Go to",
        label: s.label,
        icon: <ArrowRight />,
        run: () => (s.href ? router.push(s.href) : goSection(s.id)),
      })),
      ...listedCases.flatMap((c) => [
        {
          id: `case-${c.slug}`,
          group: "Case studies",
          label: c.short,
          hint: "Business",
          keywords: c.title + " " + c.headline,
          icon: <FlowIcon />,
          run: () => router.push(`/work/${c.slug}`),
        },
        {
          id: `case-${c.slug}-tech`,
          group: "Case studies",
          label: `${c.short} · technical view`,
          hint: "Engineering",
          keywords: c.title + " architecture engineering technical",
          icon: <FlowIcon />,
          run: () => router.push(`/work/${c.slug}?view=technical`),
        },
      ]),
      // Only where the layout passed contact details in: the main site.
      ...(contact
        ? [
            {
              id: "copy-email",
              group: "Actions",
              label: "Copy email address",
              keywords: "contact mail",
              icon: <CopyIcon />,
              run: () => {
                navigator.clipboard?.writeText(contact.email).then(() => toast("Email copied to clipboard"));
              },
            },
            {
              id: "email",
              group: "Actions",
              label: "Send an email",
              keywords: "contact mail",
              icon: <MailIcon />,
              run: () => {
                window.location.href = `mailto:${contact.email}`;
              },
            },
            {
              id: "linkedin",
              group: "Actions",
              label: "Open LinkedIn",
              keywords: "social profile",
              icon: <LinkedInIcon />,
              run: () => window.open(contact.linkedin, "_blank", "noopener"),
            },
          ]
        : []),
      {
        id: "theme",
        group: "Actions",
        label: theme === "dark" ? "Switch to light mode" : "Switch to dark mode",
        keywords: "theme appearance dark light",
        icon: theme === "dark" ? <SunIcon /> : <MoonIcon />,
        run: () => toggleTheme(),
      },
      {
        id: "home",
        group: "Go to",
        label: "Home",
        keywords: "top start",
        icon: <UserIcon />,
        run: () => (pathname === "/" ? window.scrollTo({ top: 0, behavior: "smooth" }) : router.push("/")),
      },
    ] as Item[]).filter((i) => mode !== "upwork" || UPWORK_SAFE(i.id)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [pathname, theme, mode, contact],
  );

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return items;
    return items.filter((i) => `${i.label} ${i.group} ${i.keywords ?? ""}`.toLowerCase().includes(s));
  }, [q, items]);

  const groups = useMemo(() => {
    const m = new Map<string, Item[]>();
    filtered.forEach((i) => m.set(i.group, [...(m.get(i.group) ?? []), i]));
    return [...m.entries()];
  }, [filtered]);

  useEffect(() => setActive(0), [q]);

  useEffect(() => {
    const root = document.documentElement;
    if (open) {
      restoreRef.current = document.activeElement as HTMLElement | null;
      root.style.overflow = "hidden";
      setQ("");
      setActive(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    } else {
      root.style.overflow = "";
      restoreRef.current?.focus?.();
    }
  }, [open]);

  useEffect(() => {
    const el = document.getElementById(`cmd-${filtered[active]?.id}`);
    el?.scrollIntoView({ block: "nearest" });
  }, [active, filtered]);

  const run = (i: Item | undefined) => {
    if (!i) return;
    onClose();
    // Let the panel start closing before navigating or scrolling.
    window.setTimeout(i.run, 60);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => (filtered.length ? (a + 1) % filtered.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => (filtered.length ? (a - 1 + filtered.length) % filtered.length : 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      run(filtered[active]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    } else if (e.key === "Tab") {
      e.preventDefault();
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="cmd-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onMouseDown={(e) => e.target === e.currentTarget && onClose()}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Command menu"
            className="cmd"
            initial={{ opacity: 0, scale: 0.96, y: -10, filter: "blur(8px)" }}
            animate={{ opacity: 1, scale: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, scale: 0.98, y: -6, filter: "blur(6px)", transition: { duration: 0.14 } }}
            transition={{ type: "spring", stiffness: 520, damping: 38 }}
            onKeyDown={onKeyDown}
          >
            <div className="cmd-search">
              <SearchIcon />
              <input
                ref={inputRef}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search pages and actions…"
                role="combobox"
                aria-expanded="true"
                aria-controls="cmd-list"
                aria-activedescendant={filtered[active] ? `cmd-${filtered[active].id}` : undefined}
                aria-autocomplete="list"
                spellCheck={false}
              />
              <kbd>esc</kbd>
            </div>
            <div className="cmd-list" id="cmd-list" role="listbox" aria-label="Results">
              {groups.map(([g, list]) => (
                <div key={g} className="cmd-group" role="group" aria-label={g}>
                  <div className="cmd-group-label" aria-hidden>
                    {g}
                  </div>
                  {list.map((i) => {
                    const idx = filtered.indexOf(i);
                    const on = idx === active;
                    return (
                      <div
                        key={i.id}
                        id={`cmd-${i.id}`}
                        role="option"
                        aria-selected={on}
                        className={cx("cmd-item", on && "is-on")}
                        onMouseMove={() => !on && setActive(idx)}
                        onClick={() => run(i)}
                      >
                        {on && (
                          <motion.span
                            layoutId="cmd-active"
                            className="cmd-active"
                            transition={{ type: "spring", stiffness: 700, damping: 46 }}
                          />
                        )}
                        <span className="cmd-ico">{i.icon}</span>
                        <span className="cmd-label">{i.label}</span>
                        {i.hint && <span className="cmd-hint">{i.hint}</span>}
                      </div>
                    );
                  })}
                </div>
              ))}
              {!filtered.length && <div className="cmd-empty">No results for “{q}”</div>}
            </div>
            <div className="cmd-foot" aria-hidden>
              <span>
                <kbd>↑</kbd>
                <kbd>↓</kbd> navigate
              </span>
              <span>
                <kbd>↵</kbd> open
              </span>
              <span className="cmd-foot-r">
                <kbd>⌘</kbd>
                <kbd>K</kbd> toggle
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
