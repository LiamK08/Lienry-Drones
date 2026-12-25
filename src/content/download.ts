// /download copy: the software our own team runs. Conventions: `emphasis` is the trailing phrase of its `headline`,
// images are ImageRef-compatible `{ id, alt, position }` with manifest still ids, and links are Action-compatible
// `{ label, href }`. The tab title is in src/lib/site.ts.

/** Nobody else runs the software: we do, and what it makes goes to the owner. So the page never offers it to a visitor. */
export const downloadPage = {
  meta: {
    description: "The software our own team runs. See how we find a property, draw round it, scan it, map the dirt, wash it and send the results, on an example house and an example apartment block in Sydney.",
  },
  hero: {
    headline: "The software behind every clean",
    emphasis: "behind every clean",
    lead: "Our own team runs it. It scans the property, maps the dirt and plans the wash. You get the photos, the debris map and a timelapse.",
    primary: { label: "Register interest", href: "/register-interest" },
    secondary: { label: "See the platform", href: "/platform" },
  },
  /** The same software on a tower, one big coded picture each. */
  rows: {
    model: {
      id: "model",
      title: "The same scan, on a tower",
      emphasis: "on a tower",
      text: "The drone flies round the building before the first clean, and our software builds the model from that\u00a0scan.",
      note: "Model is illustrative. The software will render each property from its scan.",
    },
    live: {
      id: "live",
      title: "We watch every wash",
      text: "Our team follows the clean down the building, panel by panel, two passes on every\u00a0floor.",
      note: "The panels are illustrative interfaces with demo data.",
    },
  },
  night: {
    headline: "One clean, from plan to record",
    emphasis: "from plan to record",
    intro: "The plan before it starts, the wash as it runs, and what it leaves for next\u00a0time.",
    note: "The cards are illustrative interfaces with demo data.",
    image: { id: "h0-hero-still", alt: "The drone washing high on a glass tower, its reflection in the panes beside it" },
  },
  parts: {
    headline: "Where the software gets to work",
    items: [
      { id: "scan", title: "The scan", text: "The drone maps the building before the first\u00a0clean.", href: "/platform#scan" },
      { id: "dock", title: "The dock", text: "Powered and sheltered, up on the\u00a0roof.", href: "/platform#dock" },
      { id: "automation", title: "Automation", text: "On a tower, the scan decides when a clean is\u00a0due.", href: "/platform#automation" },
      { id: "surfaces", title: "Surfaces", text: "Glass, solar panels, walls, roofing and\u00a0driveways.", href: "/platform#surfaces" },
    ],
  },
  faq: {
    items: [
      { id: "who", q: "Do I need to run the software?", a: "No. Our own team runs it, on a tower and at a house. You have nothing to install and nothing to\u00a0learn." },
      { id: "results", q: "What do I get after a clean?", a: "Before and after photos, a map of where the dirt was, and a timelapse. What else goes in the pack is still being\u00a0finalised." },
      { id: "example", q: "Are the buildings in the demo finished jobs?", a: "No. The house and the apartment block are examples with demo data, each drawn over an aerial photo. We are pre-launch and getting ready for our first cleans in\u00a0Sydney." },
      { id: "tower", q: "Is it the same software for a tower?", a: "Yes. Choose Apartment block above the demo to see it. The same screen maps, plans and washes the building, with the drone working from its dock on the\u00a0roof." },
    ],
  },
  /** The page's close: the main ask and the lighter step back to the platform. */
  close: {
    headline: "Tell us what needs cleaning. We run the rest.",
    emphasis: "We run the rest.",
    action: { label: "Register interest", href: "/register-interest" },
    secondary: { label: "See the platform", href: "/platform" },
  },
} as const;
