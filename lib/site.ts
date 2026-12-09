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
    card: "Company knowledge search",
    blurb:
      "An operator asks which procedure applies at their site. The answer links to the relevant policy paragraph and the exact moment in a training video. Follow what happens when the policy changes or the user loses access to the video.",
    c1: "var(--accent)",
    c2: "var(--accent)",
  },
  {
    slug: "quote-desk",
    n: "02",
    title: "A quote desk for messy inbound requests",
    short: "Quote desk",
    headline: "Turn an emailed request into a quote a sales rep can approve.",
    card: "A quote desk for distributors",
    blurb:
      "A customer emails “12 rolls,” but the attached spreadsheet says “12 cases.” At four rolls per case, that changes the quote from $144 to $576. Follow how the workflow catches the discrepancy, gets clarification, prices the order, and gives the rep the final say.",
    c1: "var(--accent)",
    c2: "var(--accent)",
  },
];

export const invite =
  "Have a client with this problem? Send me the workflow, the systems involved, and what a successful pilot would need to prove.";
