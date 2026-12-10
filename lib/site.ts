export const site = {
  name: "Mofe Kayode",
  email: "mofekayode@gmail.com",
  linkedin: "https://www.linkedin.com/in/mofekayode/",
  url: "https://mofekayode.com",
  role: "Full-stack engineer and co-founder of PrepProof.",
  description:
    "Full-stack engineer and co-founder of PrepProof, previously at Google. Available for contract work with agencies, fractional CTOs and product teams building web apps, backend systems and AI agents.",
};

/** Lists the AI case studies on the home page, nav, footer, command menu, résumé and sitemap. */
export const casesLive = true;

/** Primary navigation. Items with an `href` are pages; the rest are sections of the home page. */
export const sections: Array<{ id: string; label: string; href?: string }> = [
  { id: "work", label: "Work" },
  ...(casesLive ? [{ id: "systems", label: "AI case studies" }] : []),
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
    slug: "multi-agent-workflows",
    title: "Owner onboarding",
    short: "Multi-agent workflows",
    headline: "A team of AI agents that works through a queue of requests, checks its own work, and calls a person only when it has to.",
    card: "Multi-agent workflow system",
    sub: "Hands off to a person, then carries on where it stopped",
    blurb:
      "One agent reads each request and passes it to the right specialist. Each specialist can reach only the systems its job needs, and every step is checked before it counts. Shown here putting a rental owner’s new home on every booking site; shaped for any workflow with many steps across many systems, where people miss things.",
    c1: "var(--accent)",
    c2: "var(--accent)",
  },
  {
    slug: "multimodal-evidence",
    title: "Answers you can see",
    short: "Multimodal intelligence",
    headline: "Answer questions about disputed stays by showing the clip, the photos and the guest’s message.",
    card: "Multimodal intelligence",
    sub: "Joins video, photos and messages on one booking",
    blurb:
      "A rental manager already holds the proof for most disputed stays: doorbell clips, cleaners’ photos, guest messages and booking-site reports. This system joins them on booking, home and time, answers with the clip, the photo and the message themselves, and says plainly when the evidence doesn’t show it.",
    c1: "var(--accent)",
    c2: "var(--accent)",
  },
  {
    slug: "grounded-retrieval",
    title: "Retrieval agents can trust",
    short: "Agent retrieval layer",
    headline: "Give every agent exact, owner-scoped, grounded data, or nothing at all.",
    card: "Agent retrieval layer",
    sub: "Checks every dollar figure against the ledger",
    blurb:
      "Every agent looks things up through one layer. Dollar figures come from tools that add up the payout ledger, never from text. Proof comes from a search over guest messages and owner statements. A check stops any number it can’t trace, and another owner’s data comes back empty.",
    c1: "var(--accent)",
    c2: "var(--accent)",
  },
  {
    slug: "listing-monitoring",
    title: "Listing outages, caught in minutes",
    short: "Listing monitoring",
    headline: "Notice a listing going dark before the owner does, prove it, and keep at it until it’s back.",
    card: "Listing outage monitoring",
    sub: "Fixes safe pauses itself, then proves the fix",
    blurb:
      "When a home’s listing is paused or switched off on a booking site, bookings stop and nobody is told. This agent checks every listing on every site every 15 minutes, turns clean pauses back on in a scripted browser, hands anything unclear to a person, and checks every fix a minute later.",
    c1: "var(--accent)",
    c2: "var(--accent)",
  },
  {
    slug: "portfolio-health",
    title: "Homes that go quiet, caught and proven",
    short: "Portfolio health agent",
    headline: "Catch the home that quietly stopped earning, prove why with a screenshot, and hand the team one thing to do.",
    card: "Portfolio health agent",
    sub: "Reads the dashboard screenshot to find out why",
    blurb:
      "Every Monday a sweep checks each home’s bookings and payouts against its own history. When one goes quiet, an agent opens the booking site’s host dashboard, reads a screenshot and hands the team a receipt: the proof, the cause and one thing to do.",
    c1: "var(--accent)",
    c2: "var(--accent)",
  },
];

export const caseBySlug = (slug: string) => cases.find((c) => c.slug === slug)!;

/** The cases linked from the nav, footer, command menu, résumé and sitemap. */
export const listedCases = casesLive ? cases : [];

export const invite =
  "Have a client with this problem? Send me the workflow, the systems involved, and what a successful pilot would need to prove.";
