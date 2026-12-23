// /homes-and-rentals copy. Conventions shared with every content module: `emphasis` is the trailing
// phrase of its `headline`; images are ImageRef-compatible `{ id, alt, position }` with manifest still
// ids; links are Action-compatible `{ label, href }`. Facts come from docs/SITE-PLAN.md only.


export const homesPage = {
  hero: {
    eyebrow: "Homes and rentals",
    headline: "Your property, cleaned from anywhere. Even from overseas.",
    emphasis: "Even from overseas.",
    lead: {
      text: "A dock by the garden tap, a drone that knows each material, and an app that starts the clean wherever you\u00a0are.",
      lines: { phone: { 355: 4, 543: 3, 768: 2 }, md: 2, lg: 3, xl: 3 },
    },
    primary: { label: "Register interest", href: "/register-interest?type=homeowner" },
    secondary: { label: "Check your property", href: "/fit-check" },
    // Design facts the rows below state (from 1024), the page's own hero still, and the story its card plays: three
    // areas chosen, one press, and the drone washes them one by one and goes back to its dock.
    ticks: ["Weatherproof dock", "Power and water through one tether", "Pressure you can adjust", "Started from the app"],
    image: { id: "p4-rental", alt: "The Lienry drone washing the rooftop solar panels of a brick terrace", position: "44% 10%", zoom: 1.3, positionSm: "50% 14%", zoomSm: 1.6 },
    place: { inset: "auto auto 1.5rem -1.5rem", wide: "auto auto 2.5rem -3rem", button: "end" as const },
    cards: {
      story: "home" as const,
      label: "The app on a rental in Sydney: the solar panels, the windows and the driveway are chosen, the clean is started, and the drone washes them one by one. It ends with all three clean and the drone back in its dock.",
      title: "Rental, Sydney",
      sub: "Lienry app",
      look: { text: "Choose the areas", note: "Panels, windows, driveway" },
      found: { text: "3 areas chosen", note: "Ready when you are", button: "Start clean" },
      wash: { text: "Cleaning, one area at a time", value: "3 areas" },
      done: { text: "Clean complete", note: "Drone back in the dock" },
    },
  },
  // The widest render, edge to edge under the hero (WideStill), closing on what the system is designed for.
  strip: {
    label: "Designed for houses, townhouses and rentals",
    items: ["windows", "solar panels", "rendered walls", "roofing", "driveways"],
    image: { id: "ho1-homes-hero", alt: "The Lienry drone washing the glass doors of a white gabled house, its tether trailing to the terrace", position: "50% 50%" },
  },
  // Each row is a band of its own (FeatureRows). A picture is brought in on its subject by `position` and
  // `zoom` (GlassScene), with a coded Demo data card on the glass, on the side away from the drone.
  rows: [
    {
      id: "pod",
      title: "Power and water, by the garden tap",
      paragraphs: [["The dock sits beside the house and does the carrying. It feeds the drone through one ", { text: "tether", href: "/platform#tether" }, " for the whole clean, then takes it back in and shelters it until the next one."]],
      checks: ["Nothing to fill, nothing to recharge", "Sheltered between cleans"],
      image: { id: "m3-pod-master", alt: "The Lienry dock open on a garden patio near the tap, the drone inside", position: "91% 68%", zoom: 1.05, positionSm: "34% 70%", zoomSm: 1.12, lift: 1.12 },
      panel: { id: "home-dock" as const, side: "end" as const },
    },
    {
      id: "materials",
      title: "Soft on render, firm on paving",
      paragraphs: [
        ["The drone maps the property first, so it knows every surface it can reach. As it cleans it identifies each material and sets its pressure to suit, and you can ", { text: "change it in the app", href: "#app" }, "."],
      ],
      checks: ["Glass, panels, render, roofing and paving", "A scan of the property before the first clean"],
      image: { id: "p2-apartments", alt: "The Lienry drone washing the rendered front of a low apartment building", position: "9% 31%", zoom: 1.36, positionSm: "52% 29%", zoomSm: 1.5 },
      panel: { id: "home-surfaces" as const, side: "start" as const },
    },
  ],
  stats: {
    headline: "Why it matters in Australia",
    intro: "Two cited figures about the homes it is designed for.",
    action: { label: "I own rentals", href: "/register-interest?type=landlord" },
  },
  // The night panel: what is designed in, as four fact tiles (the honest stand-in for badges).
  safety: {
    headline: "No ladders, and nobody walking the roof",
    emphasis: "nobody walking the roof",
    aside: "No ladders, no lifts, no crews to book.",
    action: { label: "How the dock works", href: "/platform#dock" },
    scene: "house" as const,
    alt: "A line drawing of a house at night: the drone washes the panels on its roof, fed by a tether from the open dock beside the garden tap. A ladder drawn in dashes at the far wall is crossed out.",
    // In the order of the drawing's marks; the last has none.
    facts: [
      { title: "Nobody at height", text: "No one climbs a ladder or walks the roof, and a camera on the drone watches the surface." },
      { title: "Started from the app", text: "Pick the areas and start the clean from wherever you are." },
      { title: "Dock", text: "It shelters the drone and feeds it power and water on one tether." },
      { title: "Site permissions", text: "We do not claim any approvals. What each site will need is still being finalised." },
    ],
  },
  close: {
    headline: "Tell us about your property and we will reply personally",
    action: { label: "Register interest", href: "/register-interest?type=homeowner" },
    secondary: { label: "Check your property", href: "/fit-check" },
  },
};

/**
 * The app story (AppAnywhere): the working app on a phone, the house that follows it, and a clock for each
 * place. The picture follows the demo: before a clean, each chosen area while the drone washes it, then after.
 * `opening` is the after still's chip while the dock lets the drone out.
 */
export const landlordStory = {
  headline: "Your property, wherever you are",
  emphasis: "wherever you are",
  intro: "You own a rental in Sydney and live overseas. It needs a clean before the next tenant.",
  steps: ["Choose the areas to clean", "Tap start, wherever you are", "Watch each area clean in turn", "See the house after the clean"],
  pictures: {
    before: { id: "y1-story-before", alt: "The house before its clean, the Lienry dock on the patio near the garden tap, its lids closed over the drone", chip: "Before the clean", position: "50% 78%" },
    driveway: { id: "y3-story-driveway", alt: "The Lienry drone washing the brick path in front of the house", chip: "Washing the driveway", position: "50% 50%" },
    panels: { id: "y2-story-panels", alt: "The Lienry drone washing solar panels on a metal roof, the washed half of the array wet and dark", chip: "Washing the solar panels", position: "50% 50%" },
    windows: { id: "p3-house", alt: "The Lienry drone washing the bay window of a house", chip: "Washing the windows", position: "50% 50%" },
    after: { id: "y5-story-done", alt: "The house after its clean, the Lienry dock open on the patio, the drone back inside", chip: "After the clean", position: "50% 78%" },
  },
  opening: { chip: "The dock opens", alt: "The Lienry dock open on the patio beside the house, the drone inside about to leave" },
  // `{here}` and `{there}` are the two times. `resting` is what the server draws, before there is a clock to read.
  clocks: {
    here: { label: "Where you are", example: "If you were in London", exampleShort: "In London" },
    there: { label: "Sydney", zone: "Australia/Sydney" },
    exampleZone: "Europe/London",
    words: {
      resting: "It can be night where you are and morning in Sydney.",
      here: "It is {here} where you are and {there} in Sydney.",
      example: "It is {here} in London and {there} in Sydney.",
    },
  },
};

/**
 * Strings for the illustrative app panel. Demo data: nothing here is a real property or a real clean.
 * `{areas}`, `{area}`, `{i}` and `{n}` are filled in by the panel.
 */
export const appPanel = {
  property: "Rental, Sydney",
  prompt: "Choose the areas to clean",
  areas: [
    { id: "driveway", name: "Driveway", phrase: "the driveway" },
    { id: "panels", name: "Solar panels", phrase: "the solar panels" },
    { id: "windows", name: "Windows", phrase: "the windows" },
  ],
  rowState: { complete: "Complete", skipped: "Not in this clean" },
  buttons: { start: "Start clean", running: "Cleaning…", again: "Clean again", choose: "Choose again" },
  line: {
    none: "Choose at least one area to start.",
    chosen: "Ready to clean {areas}.",
    sending: "Start sent to Sydney.",
    opening: "The dock is opening.",
    running: "Cleaning {area}, {i} of {n}.",
    done: "Clean complete for {areas}.",
  },
  drone: { name: "Drone", resting: "In the dock", opening: "Leaving the dock", washing: "Washing", done: "Back in the dock" },
  live: { started: "Clean started for {areas}.", areaDone: "{area} complete." },
  note: "Illustrative app interface.",
} as const;
