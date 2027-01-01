// /commercial copy. Conventions shared with every content module. Facts come from docs/SITE-PLAN.md
// only: no price, saving or comparison is claimed (the calculator adds up the visitor's own figures).

import { project, zones } from "@/content/software";

const zone = (id: string) => zones.find((z) => z.id === id)!;

export const commercialPage = {
  hero: {
    eyebrow: "Apartment blocks",
    headline: "Your apartment block, washed by drone. Nobody on a rope.",
    emphasis: "Nobody on a rope.",
    lead: {
      text: "We park our trailer beside the block, send the drone up on a hose and wash one side at a time, on buildings under 30\u00a0metres.",
      lines: { phone: { 374: 4, 568: 3, 768: 2 }, md: 2, lg: 3, xl: 3 },
    },
    primary: { label: "Book a demo", href: "/demo" },
    secondary: { label: "Check your building", href: "/fit-check" },
    // Design facts the rows below state (from 1024), the page's own hero still, and the story its card plays: the
    // scan finds debris, the clean is planned, and the drone lifts off beside its trailer and washes from the top floor down.
    ticks: ["We come to you", "Nothing on your roof", "One side at a time", "Pressure set for each surface"],
    image: { id: "p2-apartments", alt: "The Lienry drone washing the rendered front of an apartment building, its hose running up from the ground", position: "50% 30%" },
    place: { inset: "auto 1.25rem 1.25rem auto", wide: "auto 2.5rem -1.75rem auto", button: "start" as const },
    cards: {
      story: "facade" as const,
      label: "The demo building's north facade in the software: the scan shades two debris zones, the clean is planned, and the drone lifts off beside its trailer and washes the panes from the top floor down. It ends with the facade washed and the drone back beside the trailer.",
      title: zone("north").name,
      sub: project.name,
      look: { text: "Scan", note: "Before we wash" },
      // Two of the demo building's three debris zones are on this face, as the software's facade map draws them.
      found: { text: "2 debris zones", note: "Shaded on the map", button: "Plan the clean" },
      wash: { text: "Washing, top floor first", value: zone("north").pressure },
      done: { text: "Washed, and on record", note: "Photos and video sent" },
    },
  },
  // The widest render, edge to edge under the hero (WideStill), closing on what the system is designed for.
  strip: {
    label: "Designed for buildings under 30\u00a0metres",
    items: ["apartment blocks", "townhouses", "strata complexes", "low offices"],
    image: { id: "co1-company", alt: "The Lienry drone washing the glass of a building, seen from the street", position: "50% 40%" },
  },
  // The page's own section (HeightTower): a block the visitor sets to the height of their building.
  height: {
    headline: "How tall is your building?",
    emphasis: "your building?",
    intro: "Set the height and see how the drone would work its way down the\u00a0glass.",
    // The visitor's own number beside the tower, the slider, three quick picks and the line at the limit.
    tool: {
      label: "Height of your building",
      unit: "metres",
      picks: [
        { label: "Three floors", metres: 9 },
        { label: "Six floors", metres: 18 },
        { label: "Twelve floors", metres: 36 },
      ],
      covered: "passes down the face, two a\u00a0floor.",
      past: { line: "Taller than we wash from the ground.", ask: "Tell us about it all the\u00a0same." },
      limit: "Designed for buildings under 30\u00a0metres",
      pause: { on: "Pause the wash", off: "Play the wash" },
    },
    primary: { label: "Check your building", href: "/fit-check" },
    secondary: { label: "Book a demo", href: "/demo" },
    note: "Design intent. Pre-launch.",
  },
  // Each row is a band of its own (FeatureRows). A picture is brought in on its subject by `position` and
  // `zoom` (GlassScene), with a coded Demo data card on the glass, on the side away from the drone.
  rows: [
    {
      id: "trailer",
      title: "We park, wash and pack up",
      paragraphs: [["Everything arrives on ", { text: "one trailer", href: "/platform#trailer" }, ": the drone, the hose, the pump and spare batteries. We set up beside the block, fly the clean ourselves and stay until it is done. Then it all leaves with\u00a0us."]],
      checks: ["Nothing installed, nothing on the roof", "One side of the building at a time"],
      scene: { kind: "block" as const, alt: "An apartment block in the afternoon: the Lienry trailer parked beside it, its hose run up to the drone washing the windows" },
      panel: { id: "block-trailer" as const, side: "end" as const },
    },
    {
      id: "scan",
      title: "Scanned first, then washed",
      paragraphs: [["The drone ", { text: "maps the building's structure and dimensions", href: "/platform#mapped" }, " before it washes anything. The scan shades where debris has built up, so we plan the clean around it. On regular visits we scan again each\u00a0time."]],
      checks: ["A 3D model built from the scan", "One clean, or regular visits"],
      image: { id: "s4-scan", alt: "The Lienry drone beside the glass face of a building, scanning it", position: "45% 21%", zoom: 2.2, positionSm: "33% 20%", zoomSm: 1.5 },
      panel: { id: "visit-plan" as const, side: "end" as const },
    },
  ],
  // Our software over the example apartment block (SoftwareBand).
  software: {
    title: "Every side of the building, on one screen",
    emphasis: "on one screen",
    text: "Our own team runs the software. Here it is over an example apartment block. It maps the dirt on each side, and the drone washes one side at a time from the top. You get the before and after, the debris map and a\u00a0timelapse.",
    link: { label: "The software", href: "/platform#software" },
  },
  // The night panel: what is designed in, as four fact tiles (the honest stand-in for badges).
  safety: {
    headline: "Safety designed in from the ground up",
    emphasis: "from the ground up",
    aside: "We fly it ourselves and stay until it is done.",
    action: { label: "What we bring", href: "#faq-bring" },
    scene: "glass" as const,
    alt: "A line drawing of the drone close up at a glass wall: a hose full of water runs up to it from the ground, its camera takes in the whole pane, and the pane it has washed carries a tick.",
    // In the order of the drawing's marks; the last has none.
    facts: [
      { title: "Water from the ground", text: "One hose runs up from the pump on our trailer, so the drone never lifts a tank." },
      { title: "Obstacle camera", text: "A camera on the drone watches the surface and what is around it." },
      { title: "Surface checks", text: "The drone checks the surface onboard, on every pass." },
      { title: "Site permissions", text: "We do not claim any approvals. What each site will need is still being finalised." },
    ],
  },
  close: {
    headline: "We are lining up our first buildings. Is yours one of them?",
    emphasis: "Is yours one of them?",
    action: { label: "Book a demo", href: "/demo" },
    secondary: { label: "Check your building", href: "/fit-check" },
  },
};

/**
 * The design-intent figures the home settings cards show (src/content/home.ts systems), with the note
 * they carry. check:rules (check 11) reads this export to accept each figure beside its term and note;
 * any other figure must be a cited stat or demo data.
 */
export const designFacts = {
  note: "Design intent. Pre-launch.",
  items: [
    { term: "Building height", value: "<30", unit: "m" },
    { term: "Passes a floor", value: "2" },
    { term: "People at height", value: "0" },
    { term: "Surface types", value: "5" },
    { term: "Trailer", value: "1" },
    { term: "Things to install", value: "0" },
  ],
};
