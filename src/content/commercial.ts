// /commercial copy. Conventions shared with every content module. Facts come from docs/SITE-PLAN.md
// only: no price, saving or comparison is claimed (the calculator adds up the visitor's own figures).

import { project, zones } from "@/content/software";

const zone = (id: string) => zones.find((z) => z.id === id)!;

export const commercialPage = {
  hero: {
    eyebrow: "Commercial buildings",
    headline: "Window cleaning that lives on the roof. Nobody on a rope.",
    emphasis: "Nobody on a rope.",
    lead: {
      text: "A weatherproof dock on the roof, a drone on a tether, and software that runs it all, designed for buildings under 70\u00a0metres.",
      lines: { phone: { 374: 4, 568: 3, 768: 2 }, md: 2, lg: 3, xl: 3 },
    },
    primary: { label: "Book a pilot conversation", href: "/register-interest?type=commercial" },
    secondary: { label: "Check your building", href: "/fit-check" },
    // Design facts the rows below state (from 1024), the page's own hero still, and the story its card plays: the
    // re-scan finds debris, the visitor plans the clean, and the drone washes it from the top floor down.
    ticks: ["Weatherproof roof dock", "Tether fed from above", "Re-scan every two days, adjustable", "Pressure set for each surface"],
    image: { id: "c1-commercial-hero", alt: "The Lienry dock open on a rooftop deck in low sun, the drone lifting off above it on its tether", position: "48% 50%", positionSm: "46% 50%" },
    place: { inset: "auto 1.25rem 1.25rem auto", wide: "auto 2.5rem -1.75rem auto", button: "start" as const },
    cards: {
      story: "facade" as const,
      label: "The demo building's north facade in the software: a re-scan shades two debris zones, the clean is planned, and the drone washes the panes from the top floor down. It ends with the facade washed and the next clean due.",
      title: zone("north").name,
      sub: project.name,
      look: { text: "Re-scan", note: "Every two days" },
      // Two of the demo building's three debris zones are on this face, as the software's facade map draws them.
      found: { text: "2 debris zones", note: "Shaded on the map", button: "Plan the clean" },
      wash: { text: "Washing, top floor first", value: zone("north").pressure },
      done: { text: "Washed, and on record", note: `Next clean ${project.nextClean}` },
    },
  },
  // The widest render, edge to edge under the hero (WideStill), closing on what the system is designed for.
  strip: {
    label: "Designed for buildings under 70\u00a0metres",
    items: ["office towers", "apartment blocks", "strata complexes", "mixed-use sites"],
    image: { id: "co1-company", alt: "The Lienry drone washing the glass of an office tower, seen from the street", position: "50% 40%" },
  },
  // The page's own section (HeightTower): a tower the visitor sets to the height of their building.
  height: {
    headline: "How tall is your building?",
    emphasis: "your building?",
    intro: "Set the height and see how the drone would work its way down the\u00a0glass.",
    // The visitor's own number beside the tower, the slider, three quick picks and the line at the limit.
    tool: {
      label: "Height of your building",
      unit: "metres",
      picks: [
        { label: "Office block", metres: 28 },
        { label: "Apartment tower", metres: 56 },
        { label: "High-rise", metres: 84 },
      ],
      covered: "passes down the face, two a\u00a0floor.",
      past: { line: "Taller than the design covers today.", ask: "Tell us about it all the\u00a0same." },
      limit: "Designed for buildings under 70\u00a0metres",
      pause: { on: "Pause the wash", off: "Play the wash" },
    },
    primary: { label: "Check your building", href: "/fit-check" },
    secondary: { label: "Book a pilot conversation", href: "/register-interest?type=commercial" },
    note: "Design intent. Concept stage.",
  },
  // Each row is a band of its own (FeatureRows). A picture is brought in on its subject by `position` and
  // `zoom` (GlassScene), with a coded Demo data card on the glass, on the side away from the drone.
  rows: [
    {
      id: "capsule",
      title: "The drone waits on your roof",
      paragraphs: [["It lives in a ", { text: "weatherproof dock", href: "/platform#dock" }, " between cleans, powered and sheltered. Water reaches it down its tether for the whole clean, so it never carries any and never runs out\u00a0mid-clean."]],
      checks: ["No tank to carry or refill", "Back in the dock after every clean"],
      image: { id: "s1-dock", alt: "The Lienry dock shut on a wet roof terrace, the drone parked inside behind its lit front", position: "75% 52%", zoom: 1.2, positionSm: "36% 50%", zoomSm: 1.3, lift: 1.15 },
      panel: { id: "between-cleans" as const, side: "end" as const },
    },
    {
      id: "scan",
      title: "Scanned first, then every two days",
      paragraphs: [["The drone ", { text: "maps the building's structure and dimensions", href: "/platform#mapped" }, " before it washes anything. Each re-scan then shades where debris has built up, so a clean runs when the building needs it, not when a crew is free."]],
      checks: ["A 3D model built from the scan", "The re-scan decides when to clean"],
      image: { id: "s4-scan", alt: "The Lienry drone on its tether beside the glass face of an office tower, scanning it", position: "45% 21%", zoom: 2.2, positionSm: "33% 20%", zoomSm: 1.5 },
      panel: { id: "rescan-week" as const, side: "end" as const },
    },
    {
      id: "software",
      title: "The whole building on one screen",
      paragraphs: [
        ["The software ", { text: "sets the water pressure", href: "/platform#surfaces" }, " and where to wash, then follows the clean live on a 3D model of the building. This is a demo building with demo data."],
      ],
      checks: ["Live wash progress, panel by panel", "What was cleaned, and when"],
      link: { label: "Lienry Desktop", href: "/download" },
    },
  ],
  // The night panel: what is designed in, as four fact tiles (the honest stand-in for badges).
  safety: {
    headline: "Safety designed in from the dock up",
    emphasis: "from the dock up",
    aside: "Designed in, not supervised in.",
    action: { label: "Read about the tether", href: "/platform#tether" },
    scene: "glass" as const,
    alt: "A line drawing of the H1 close up at a glass wall: a tether full of water runs down to it from above, its camera takes in the whole pane, and the pane it has washed carries a tick.",
    // In the order of the drawing's marks; the last has none.
    facts: [
      { title: "Always tethered", text: "Water and power through one line from the dock, for the whole clean." },
      { title: "Obstacle camera", text: "A camera on the drone watches the surface and what is around it." },
      { title: "Surface checks", text: "The drone checks the surface onboard, on every pass." },
      { title: "Site permissions", text: "We do not claim any approvals. What each site will need is still being finalised." },
    ],
  },
  close: {
    headline: "A small number of buildings, first. Is yours one of them?",
    emphasis: "Is yours one of them?",
    action: { label: "Book a pilot conversation", href: "/register-interest?type=commercial" },
    secondary: { label: "Check your building", href: "/fit-check" },
  },
};

/**
 * The design-intent figures the home settings cards show (src/content/home.ts systems), with the note
 * they carry. check:rules (check 11) reads this export to accept each figure beside its term and note;
 * any other figure must be a cited stat or demo data.
 */
export const designFacts = {
  note: "Design intent. Concept stage.",
  items: [
    { term: "Building height", value: "<70", unit: "m" },
    { term: "Re-scan interval", value: "2", unit: "days" },
    { term: "People at height", value: "0" },
    { term: "Surface types", value: "5" },
    { term: "Dock", value: "1" },
    { term: "Crews to book", value: "0" },
  ],
};
