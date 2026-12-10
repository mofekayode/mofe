export const site = {
  name: "Mofe Kayode",
  email: "mofekayode@gmail.com",
  linkedin: "https://www.linkedin.com/in/mofekayode/",
  url: "https://mofekayode.com",
  role: "Full-stack engineer and co-founder of PrepProof.",
  description:
    "Full-stack engineer and co-founder of PrepProof, previously at Google. Available for contract work with agencies, fractional CTOs and product teams building web apps, backend systems and AI agents.",
};

/** The AI case studies are offline while they're rewritten. Set to true to list them again. */
export const casesLive = false;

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
    slug: "onboarding-orchestrator",
    title: "Client onboarding",
    short: "Multi-agent workflows",
    headline: "A team of AI agents that works through a queue of requests, checks its own work, and calls a person only when it has to.",
    card: "Multi-agent workflow system",
    sub: "Hands off to a person, then carries on where it stopped",
    blurb:
      "One agent reads each request and passes it to the right specialist. Each specialist can reach only the systems its job needs, and every step is checked before it counts. Built for client onboarding at PrepProof; shaped for any workflow with many steps across many systems, where people miss things.",
    c1: "var(--accent)",
    c2: "var(--accent)",
  },
  {
    slug: "multimodal-intelligence",
    title: "Answers you can see",
    short: "Multimodal intelligence",
    headline: "Answer questions about disputed orders by showing the clip, the photo and the complaint.",
    card: "Multimodal intelligence",
    sub: "Joins video, photos and complaints on one order",
    blurb:
      "PrepProof already holds the proof for most disputed delivery orders: camera clips, photos, complaints and app reports. This system joins them on order, store and time, answers with the clip, the photo and the complaint themselves, and says plainly when the evidence doesn’t show it.",
    c1: "var(--accent)",
    c2: "var(--accent)",
  },
  {
    slug: "agent-retrieval",
    title: "Retrieval agents can trust",
    short: "Agent retrieval layer",
    headline: "Give every agent exact, client-scoped, grounded data, or nothing at all.",
    card: "Agent retrieval layer",
    sub: "Checks every dollar figure against the ledger",
    blurb:
      "Every PrepProof agent looks things up through one layer. Dollar figures come from tools that add up the ledger, never from text. Proof comes from a search over dispute messages and recaps. A check stops any number it can’t trace, and another client’s data comes back empty.",
    c1: "var(--accent)",
    c2: "var(--accent)",
  },
  {
    slug: "always-on",
    title: "Store outages, caught in minutes",
    short: "Always-on monitoring",
    headline: "Notice a store going dark before the owner does, prove it, and keep at it until it’s back.",
    card: "Always-on store monitoring",
    sub: "Fixes safe pauses itself, then proves the fix",
    blurb:
      "When a delivery-app store is paused or switched off, orders stop and nobody is told. This agent checks every store on DoorDash and Uber Eats every 15 minutes, turns clean pauses back on in a scripted browser, hands anything unclear to a person, and checks every fix a minute later.",
    c1: "var(--accent)",
    c2: "var(--accent)",
  },
  {
    slug: "fleet-health",
    title: "Stores that go quiet, caught and proven",
    short: "Fleet health agent",
    headline: "Catch the store that quietly stopped earning, prove why with a screenshot, and hand the team one thing to do.",
    card: "Fleet health agent",
    sub: "Reads the portal screenshot to find out why",
    blurb:
      "Every Monday a sweep checks each store’s sales and disputes against its own history. When one goes quiet, an agent opens the merchant portal with the saved session, reads a screenshot and hands the team a receipt: the proof, the cause and one thing to do.",
    c1: "var(--accent)",
    c2: "var(--accent)",
  },
];

export const caseBySlug = (slug: string) => cases.find((c) => c.slug === slug)!;

/** The cases linked from the nav, footer, command menu, résumé and sitemap. */
export const listedCases = casesLive ? cases : [];

export const invite =
  "Have a client with this problem? Send me the workflow, the systems involved, and what a successful pilot would need to prove.";
