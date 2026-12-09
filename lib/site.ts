export const site = {
  name: "Mofe Kayode",
  email: "mofekayode@gmail.com",
  linkedin: "https://www.linkedin.com/in/mofekayode/",
  url: "https://mofekayode.com",
  role: "Software engineer and co-founder of PrepProof.",
  description:
    "Software engineer and co-founder of PrepProof. Available for independent projects with agencies, fractional CTOs and product teams: integrations, browser and workflow automation, and AI applications.",
};

/** Primary navigation. Items with an `href` are pages; the rest are sections of the home page. */
export const sections: Array<{ id: string; label: string; href?: string }> = [
  { id: "work", label: "Work" },
  { id: "systems", label: "AI system designs" },
  { id: "resume", label: "Résumé", href: "/resume" },
  { id: "contact", label: "Contact" },
];

export type CaseMeta = {
  slug: string;
  n: string;
  title: string;
  short: string;
  headline: string;
  /** Home-page card title and summary. */
  card: string;
  blurb: string;
  c1: string;
  c2: string;
};

export const cases: CaseMeta[] = [
  {
    slug: "company-knowledge",
    n: "01",
    title: "Company knowledge with evidence",
    short: "Company knowledge",
    headline: "Find the current procedure, the exact screen, and the person who owns it.",
    card: "Multimodal RAG for company knowledge",
    blurb:
      "One question, searched across PDFs, slides, spreadsheets, chat and training video. The answer cites the exact paragraph, row or frame, respects who is asking, and drops a policy the moment it is superseded.",
    c1: "var(--accent)",
    c2: "var(--accent)",
  },
  {
    slug: "quote-desk",
    n: "02",
    title: "A quote desk for messy inbound requests",
    short: "Quote desk",
    headline: "Turn an emailed request into a quote a sales rep can approve.",
    card: "A multi-agent quote desk",
    blurb:
      "A requirements agent reads the email and spreadsheet; a catalog agent matches the product. When “12 rolls” meets “12 cases” ($144 or $576), the workflow stops to ask, prices from the ERP, and waits for a rep to approve.",
    c1: "var(--accent)",
    c2: "var(--accent)",
  },
];

export const invite =
  "Have a client with this problem? Send me the workflow, the systems involved, and what a successful pilot would need to prove.";
