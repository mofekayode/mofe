export const site = {
  name: "Mofe Kayode",
  email: "mofekayode@gmail.com",
  linkedin: "https://www.linkedin.com/in/mofekayode/",
  url: "https://mofekayode.com",
  role: "Full-stack engineer and co-founder of PrepProof.",
  description:
    "Full-stack engineer and co-founder of PrepProof, previously at Google. Available for contract work with agencies, fractional CTOs and product teams building web apps, backend systems and AI agents.",
};

/** Primary navigation. Items with an `href` are pages; the rest are sections of the home page. */
export const sections: Array<{ id: string; label: string; href?: string }> = [
  { id: "work", label: "Work" },
  { id: "systems", label: "AI case studies" },
  { id: "resume", label: "Résumé", href: "/resume" },
  { id: "contact", label: "Contact" },
];


export type CaseMeta = {
  slug: string;
  title: string;
  short: string;
  headline: string;
  /** Home-page card title, subheading and summary. */
  card: string;
  sub: string;
  blurb: string;
  c1: string;
  c2: string;
};

export const cases: CaseMeta[] = [
  {
    slug: "onboarding-orchestrator",
    title: "Onboarding from a messy sheet",
    short: "Onboarding agents",
    headline: "Onboard a client from one note in a spreadsheet, without duplicates, double billing or a missed store.",
    card: "Client onboarding agents",
    sub: "In production at PrepProof",
    blurb:
      "Agents read a note in the onboarding sheet, check what already exists, and work the delivery-app portals in a real browser. When a login code goes to someone’s phone they hand over to a person, then pick up exactly where they stopped and check every write.",
    c1: "var(--accent)",
    c2: "var(--accent)",
  },
];

export const caseBySlug = (slug: string) => cases.find((c) => c.slug === slug)!;

export const invite =
  "Have a client with this problem? Send me the workflow, the systems involved, and what a successful pilot would need to prove.";
