// /download copy. Moved verbatim from pages.ts (downloadPage) by the design-pass foundation;
// the /download page package owns this module. Conventions: `emphasis` is the trailing phrase of its
// `headline`, images are ImageRef-compatible `{ id, alt, position }` with manifest still ids, and links
// are Action-compatible `{ label, href }`.

/**
 * /download: Lienry Desktop for Mac and Windows. Whether the buttons are live, the installer URLs and
 * the version live in src/lib/download.ts, and the tab title with the others in src/lib/site.ts; this
 * is the copy around them.
 */
export const downloadPage = {
  meta: {
    description: {
      soon: "Lienry Desktop is coming soon for Mac and Windows. See the 3D scan of your building, set cleaning zones and surface pressure, and watch every wash as it happens.",
      live: "Download Lienry Desktop for Mac and Windows. See the 3D scan of your building, set cleaning zones and surface pressure, and watch every wash as it happens.",
    },
  },
  hero: {
    headline: "Your building, on your desk",
    emphasis: "on your desk",
    lead: "See the 3D scan of your building, set zones and pressure, and watch every wash live.",
  },
  actions: {
    platforms: { mac: "Mac", windows: "Windows" },
    download: "Download for",
    soon: "Coming soon",
    version: "Version",
    /** The availability line under Register interest while neither download is live. */
    status: "Coming soon for Mac and Windows",
    register: { label: "Register interest", href: "/register-interest" },
  },
  /** The four things the software does, one big coded picture each. */
  rows: {
    model: {
      id: "model",
      title: "A model from the scan",
      text: "The drone maps your building, and the software builds the model from that scan. Turn it and look over every\u00a0side.",
      note: "Model is illustrative. The software will render each property from its scan.",
    },
    zones: {
      id: "zones",
      title: "Pressure, zone by zone",
      emphasis: "zone by zone",
      text: "Group the surfaces into zones and set the pressure for each: gentle for skylights, standard for facade\u00a0glass.",
      note: "The panels are illustrative interfaces with demo data.",
    },
    live: {
      id: "live",
      title: "Watch the wash live",
      text: "Follow the clean down the building from your desk, panel by panel, two passes on every\u00a0floor.",
      note: "The panels are illustrative interfaces with demo data.",
    },
    record: {
      id: "record",
      title: "What was cleaned, and when",
      text: "Scans and cleans sit on one calendar: the zones each clean covers, the debris each scan finds and the day the next one is\u00a0due.",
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
      { id: "automation", title: "Automation", text: "Start a clean from anywhere, or let a scan\u00a0decide.", href: "/platform#automation" },
      { id: "surfaces", title: "Surfaces", text: "Glass, solar panels, walls, roofing and\u00a0driveways.", href: "/platform#surfaces" },
    ],
  },
  faq: {
    headline: "Before you download",
    intro: "Including what is still being finalised.",
    link: { label: "Register interest", href: "/register-interest" },
    items: [
      { id: "drone", q: "Do I need a drone to use it?", a: "Yes. Everything it shows comes from your drone's scan. What signing in needs is still being finalised." },
      { id: "requirements", q: "What does my computer need?", a: "macOS 13 or later on Apple silicon or Intel, or 64-bit Windows 10 or 11." },
      { id: "mobile", q: "Is there a mobile app?", a: "No. Lienry Desktop runs on a Mac or a Windows computer. A clean at a house needs no software: we come and fly\u00a0it." },
      { id: "updates", q: "How do updates work?", a: "How Lienry Desktop is updated is still being finalised." },
    ],
  },
  /** The page's close: the main ask and the lighter step back to the platform. */
  close: {
    headline: "A model of your building on your desk, and every clean on it.",
    emphasis: "every clean on it.",
    action: { label: "Register interest", href: "/register-interest" },
    secondary: { label: "See the platform", href: "/platform" },
  },
} as const;
