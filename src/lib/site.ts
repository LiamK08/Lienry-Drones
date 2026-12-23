import type { Metadata } from "next";
import type { MenuGlyphName } from "@/components/site/menuGlyphs";

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.lienrydrones.com").replace(/\/$/, "");

export const brand = {
  name: "Lienry Drones",
  short: "Lienry",
  tagline: "Clean exteriors. Nobody on site.",
  description:
    "Lienry Drones makes a resident cleaning drone that lives on a property and keeps its exterior clean with nobody on site. Glass, solar panels, walls, roofing and driveways on buildings under 70 metres.",
  location: "Sydney, Australia",
  status: "Concept stage. Raising pre-seed. Pilot program in preparation.",
};

/**
 * Every route's tab title: what the page is, then the brand, as in "Download Lienry Desktop | Lienry
 * Drones". Each page sets its title with `pageMetadata`, so the format cannot drift; the layout's plain
 * brand name is only the fallback for anything else. scripts/check-rules.mjs (E2 check 22) reads them here.
 */
export const pageTitles = {
  "/": "Resident cleaning drones for buildings and homes",
  "/platform": "How the platform works",
  "/commercial": "Window cleaning for commercial buildings",
  "/homes-and-rentals": "Exterior cleaning for homes and rentals",
  "/solar": "Solar panel cleaning",
  "/company": "About the company",
  "/download": "Download Lienry Desktop",
  "/register-interest": "Register interest",
  "/privacy": "Privacy policy",
  "/fit-check": "Is your building a fit?",
  "/calculator": "What outsourced cleaning costs",
  // Notes (src/content/notes.ts): the index, then each note, with its h1 as its tab title.
  "/notes": "Notes on drones, dust and upkeep",
  "/notes/what-dust-costs-solar": "What does dust cost a solar farm?",
  "/notes/rooftop-solar-and-rented-homes": "Rooftop solar and rented homes: what the two figures say",
  "/notes/cleaning-costs-over-ten-years": "What does exterior cleaning add up to over ten years?",
  "/notes/how-a-lienry-clean-runs": "How is a Lienry clean meant to run?",
} as const;

export type Route = keyof typeof pageTitles;

/** The tab title of `route`: "{what the page is} | Lienry Drones". */
export function pageTitle(route: Route): string {
  return `${pageTitles[route]} | ${brand.name}`;
}

/**
 * The Open Graph fields every route shares. A page that sets its own `openGraph` replaces the
 * layout's whole object (Next merges metadata shallowly), so it spreads these back in.
 */
export const openGraphBase = {
  type: "website" as const,
  siteName: brand.name,
  locale: "en_AU",
  images: [{ url: "/og.png", width: 1200, height: 630, alt: "Lienry Drones. Clean exteriors. Nobody on site." }],
};

/**
 * A page's metadata: its tab title, its description, a canonical link to its own address, and the
 * card a shared link shows, which carries the page's own address, its title without the brand (the
 * card names the site beside it) and the same description. The X card copies the Open Graph fields;
 * the layout sets only its size. Every page sets its metadata with this, so none can fall back to the
 * home page's address or words. scripts/check-rules.mjs (E2 check 22) checks the result.
 */
export function pageMetadata(route: Route, description: string): Metadata {
  return {
    title: pageTitle(route),
    description,
    alternates: { canonical: route },
    openGraph: { ...openGraphBase, url: route, title: pageTitles[route], description },
  };
}

/** One link in a header panel: its icon (a glyph of src/components/site/menuGlyphs.ts, drawn by MenuTile), title and one-line note. */
export type MenuLink = { href: string; label: string; note: string; icon: MenuGlyphName };

/** A column of a header panel: a heading, a tone (no longer read: every tile is the one night tile), and its links (in 1 or 2 columns). */
export type MenuGroup = { heading: string; tone: "teal" | "sand" | "green"; cols?: 1 | 2; muted?: boolean; links: readonly MenuLink[] };

/**
 * The card that opens a header panel (src/components/site/MenuPanel.tsx), one of three kinds:
 * - list: the dark card of the Resources panel, a title, three links each with its subject, and a pill;
 * - accent: the Platform panel's accent card, a title, one line and a text link, over a coded map of the
 *   demo building (Demo data) cut off by its foot;
 * - tint: the Solutions panel's pale card, a title, one line and a text link into a tool.
 * `link` is also where the phone menu's section ends (Nav.tsx).
 */
export type MenuFeature =
  | { kind: "list"; title: string; items: readonly { href: string; tag: string; label: string }[]; action: { href: string; label: string } }
  | { kind: "accent" | "tint"; title: string; body: string; link: { href: string; label: string } };

/** Where a panel's feature leads: the phone menu ends its section on this link. */
export const featureLink = (f: MenuFeature) => (f.kind === "list" ? f.action : f.link);

/**
 * The header's menus. Platform, Solutions and Resources open wide panels, each a feature card beside its
 * groups of links; About is a plain link. Every enquiry label is the one label that route has everywhere.
 */
export const menus: readonly { id: string; label: string; groups: readonly MenuGroup[]; feature: MenuFeature }[] = [
  {
    id: "platform",
    label: "Platform",
    feature: {
      kind: "accent",
      title: "The Lienry platform",
      body: "Six parts and two systems, run from one screen.",
      link: { href: "/platform", label: "See the platform" },
    },
    groups: [
      {
        heading: "Hardware",
        tone: "teal",
        links: [
          { href: "/platform#dock", label: "Dock", note: "Weatherproof, on the roof or beside the house.", icon: "dock" },
          { href: "/platform#tether", label: "Tether", note: "Water and power through one line, for the whole clean.", icon: "tether" },
          { href: "/platform#drone", label: "Drone", note: "Short, planned routes across five kinds of surface.", icon: "drone" },
        ],
      },
      {
        heading: "Intelligence",
        tone: "sand",
        links: [
          { href: "/platform#scan", label: "Scan", note: "The structure and dimensions, mapped before any clean.", icon: "scan" },
          { href: "/platform#software", label: "Software", note: "A 3D model, live wash progress and debris shading.", icon: "layers" },
          { href: "/platform#automation", label: "Automation", note: "Start a clean from anywhere, or let the re-scan decide.", icon: "repeat" },
        ],
      },
    ],
  },
  {
    id: "solutions",
    label: "Solutions",
    feature: {
      kind: "tint",
      title: "Will it suit your building?",
      body: "Answer seven questions from the design brief and see a score out of 100 as you go.",
      link: { href: "/fit-check", label: "Check your building" },
    },
    groups: [
      {
        heading: "By property",
        tone: "teal",
        muted: true,
        links: [
          { href: "/commercial", label: "Office buildings", note: "Glass and render under 70 metres", icon: "building" },
          { href: "/commercial", label: "Apartment blocks", note: "Facades and balcony glass", icon: "apartments" },
          { href: "/homes-and-rentals", label: "Homes", note: "Windows, walls and driveways", icon: "home" },
          { href: "/homes-and-rentals", label: "Rental properties", note: "Cleaned between tenants", icon: "key" },
          { href: "/solar", label: "Solar", note: "Rooftops and solar farm rows", icon: "sun" },
        ],
      },
      {
        heading: "By role",
        tone: "green",
        muted: true,
        links: [
          { href: "/commercial", label: "Facilities managers", note: "One system for the whole building", icon: "person" },
          { href: "/commercial", label: "Strata and owners", note: "Nobody at height on your facade", icon: "shield" },
          { href: "/homes-and-rentals", label: "Homeowners", note: "Started from the app", icon: "phone" },
          { href: "/company", label: "Investors", note: "We are raising a pre-seed round", icon: "chart" },
        ],
      },
    ],
  },
  {
    id: "resources",
    label: "Resources",
    feature: {
      kind: "list",
      title: "Where the platform is up to",
      items: [
        { href: "/company", tag: "Company", label: "Concept stage, raising pre-seed, with a pilot next" },
        { href: "/platform", tag: "Platform", label: "Six parts that work as one, on a roof or beside\u00a0a\u00a0house" },
        { href: "/download", tag: "Software", label: "Lienry Desktop, for Mac and Windows" },
      ],
      action: { href: "/company", label: "About Lienry" },
    },
    groups: [
      {
        heading: "Tools",
        tone: "teal",
        muted: true,
        links: [
          { href: "/fit-check", label: "Fit check", note: "Seven questions from the design brief, scored as you go.", icon: "check" },
          { href: "/calculator", label: "Cost calculator", note: "What outsourced cleaning adds up to over 5 and 10 years.", icon: "calculator" },
          { href: "/download", label: "Lienry Desktop", note: "The desktop software for Mac\u00a0and\u00a0Windows.", icon: "download" },
        ],
      },
      {
        heading: "Learn",
        tone: "sand",
        muted: true,
        links: [
          { href: "/platform#faq", label: "Questions", note: "Straight answers, including what is undecided.", icon: "question" },
          { href: "/#how", label: "How a clean works", note: "Scan, plan, clean, check and\u00a0report.", icon: "repeat" },
          { href: "/#safety", label: "Safety by design", note: "The tether, camera, checks and\u00a0dock.", icon: "shield" },
          // Notes: the short explainers (src/content/notes.ts).
          { href: "/notes", label: "Notes", note: "Short explainers, each figure\u00a0cited.", icon: "layers" },
        ],
      },
    ],
  },
];

/** The header's plain link after the menus. */
export const navAbout = { href: "/company", label: "About" } as const;

/** @deprecated The old flat list, kept for the phone menu's order and the sitemap. */
export const nav = [
  { href: "/platform", label: "Platform" },
  { href: "/commercial", label: "Commercial" },
  { href: "/homes-and-rentals", label: "Homes and Rentals" },
  { href: "/solar", label: "Solar" },
  { href: "/company", label: "Company" },
] as const;

/**
 * The footer (src/components/site/Footer.tsx): the statement, four groups of links under lowercase
 * eyebrows, and the legal line. Every enquiry label is the one label that route has everywhere.
 */
export const footer = {
  tagline: "Resident exterior cleaning",
  groups: [
    {
      id: "platform",
      heading: "Platform",
      links: [
        { href: "/platform", label: "Overview" },
        { href: "/platform#dock", label: "Dock" },
        { href: "/platform#tether", label: "Tether" },
        { href: "/platform#drone", label: "Drone" },
        { href: "/platform#scan", label: "Scan" },
        { href: "/platform#software", label: "Software" },
        { href: "/platform#automation", label: "Automation" },
      ],
    },
    {
      id: "solutions",
      heading: "Solutions",
      links: [
        { href: "/commercial", label: "Commercial buildings" },
        { href: "/homes-and-rentals", label: "Homes and rentals" },
        { href: "/solar", label: "Solar" },
        { href: "/download", label: "Lienry Desktop" },
      ],
    },
    {
      id: "resources",
      heading: "Resources",
      links: [
        { href: "/fit-check", label: "Fit check" },
        { href: "/calculator", label: "Cost calculator" },
        { href: "/notes", label: "Notes" },
        { href: "/register-interest?type=commercial", label: "Book a pilot conversation" },
        { href: "/register-interest?type=landlord", label: "I own rentals" },
      ],
    },
    {
      id: "company",
      heading: "Company",
      links: [
        { href: "/company", label: "About" },
        { href: "/register-interest", label: "Register interest" },
        { href: "/register-interest?type=investor", label: "Investor enquiries" },
      ],
    },
  ],
  legal: "© 2026 Lienry Drones. Sydney, Australia.",
  legalLinks: [{ href: "/privacy", label: "Privacy policy" }],
  // Ask an AI assistant about Lienry: each link opens the assistant with the question filled in. Named
  // in text only, never with the assistants' marks, so nothing reads as an endorsement.
  askAi: {
    label: "Ask AI about Lienry",
    links: [
      { label: "ChatGPT", base: "https://chatgpt.com/?q=" },
      { label: "Claude", base: "https://claude.ai/new?q=" },
      { label: "Perplexity", base: "https://www.perplexity.ai/search?q=" },
      { label: "Google AI", base: "https://www.google.com/search?udm=50&q=" },
      { label: "Grok", base: "https://grok.com/?q=" },
    ].map((l) => ({
      label: l.label,
      href:
        l.base +
        encodeURIComponent("Lienry Drones (lienrydrones.com) is a pre-launch Australian company. From its website, what is it building, and how would its resident drone clean a building's exterior with nobody on site?"),
    })),
  },
} as const;
