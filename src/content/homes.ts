// /homes-and-rentals copy. Conventions shared with every content module: `emphasis` is the trailing
// phrase of its `headline`; images are ImageRef-compatible `{ id, alt, position }` with manifest still
// ids; links are Action-compatible `{ label, href }`. Facts come from docs/SITE-PLAN.md only.


export const homesPage = {
  hero: {
    eyebrow: "Homes and rentals",
    headline: "Your property, cleaned by drone. We bring everything.",
    emphasis: "We bring everything.",
    lead: {
      text: "We come to your house with the drone, the hose and the pump. We fly the clean, pack up and send you the photos and video.",
      lines: { phone: { 380: 4, 553: 3, 768: 2 }, md: 2, lg: 3, xl: 3 },
    },
    primary: { label: "Register interest", href: "/register-interest?type=homeowner" },
    secondary: { label: "Check your property", href: "/fit-check" },
    // Design facts the rows below state (from 1024), the page's own hero still, and the story its card plays: three
    // areas chosen, one request, and the drone lifts off beside its trailer and washes them one by one.
    ticks: ["We come to you", "Nothing to install", "Pressure set for each surface", "Photos and video after"],
    image: { id: "p4-rental", alt: "The Lienry drone washing the rooftop solar panels of a brick terrace", position: "44% 10%", zoom: 1.3 },
    place: { inset: "auto auto 1.5rem -1.5rem", wide: "auto auto 2.5rem -3rem", button: "end" as const },
    cards: {
      story: "home" as const,
      label: "A clean request for a rental in Sydney: the solar panels, the windows and the driveway are chosen and the request is sent. The drone lifts off beside its trailer and washes them one by one. It ends with all three clean and the drone back beside the trailer.",
      title: "Rental, Sydney",
      sub: "Clean request",
      look: { text: "Choose the areas", note: "Panels, windows, driveway" },
      found: { text: "3 areas chosen", note: "Ready when you are", button: "Send request" },
      wash: { text: "We wash one area at a time", value: "3 areas" },
      done: { text: "Clean complete", note: "Photos and video sent" },
    },
  },
  // The widest render, edge to edge under the hero (WideStill), closing on what the service is designed for.
  strip: {
    label: "Designed for houses, townhouses and rentals",
    items: ["windows", "solar panels", "rendered walls", "roofing", "driveways"],
    image: { id: "ho1-homes-hero", alt: "The Lienry drone washing the glass doors of a white gabled house, its hose trailing along the terrace", position: "50% 50%" },
  },
  // Our software over the example house (SoftwareBand), straight after the wide picture.
  software: {
    title: "We plan it on screen. You get the video.",
    emphasis: "You get the video.",
    text: "Our own team runs the software. Here it is over an example house. We scan it, map the dirt and wash the roof, then send you the video and the\u00a0report.",
    link: { label: "See how you ask for a clean", href: "#request" },
  },
  // Each row is a band of its own (FeatureRows). A picture is brought in on its subject by `position` and
  // `zoom` (GlassScene), with a coded Demo data card on the glass, on the side away from the drone. The first
  // row's picture is a scene drawn in code (TrailerScene): no render shows the trailer.
  rows: [
    {
      id: "trailer",
      title: "Everything arrives on one trailer",
      paragraphs: [["We park at your place with the drone, the hose, the pump and spare batteries. The ", { text: "hose", href: "/platform#systems" }, " carries water up to the drone for the whole clean. Then we pack up and take it all with\u00a0us."]],
      checks: ["Nothing to install", "Nothing left behind"],
      scene: { alt: "A house in the afternoon: the Lienry trailer on the driveway, its hose run out to the drone washing the windows" },
      panel: { id: "home-trailer" as const, side: "end" as const },
    },
    {
      id: "materials",
      title: "Soft on render, firm on paving",
      paragraphs: [
        ["The drone maps the property first, so we know every surface it can reach. As it cleans it identifies each material and sets its pressure to suit. You ", { text: "choose the areas", href: "#request" }, "."],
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
    aside: "We fly it from the ground and stay until it is done.",
    action: { label: "What we bring", href: "#faq-bring" },
    scene: "house" as const,
    alt: "A line drawing of a house at night: the drone washes the panels on its roof, fed by a hose from the trailer parked beside the house. A ladder drawn in dashes at the far wall is crossed out.",
    // In the order of the drawing's marks; the last has none.
    facts: [
      { title: "Nobody at height", text: "No one climbs a ladder or walks the roof, and a camera on the drone watches the surface." },
      { title: "Flown by us", text: "We fly the drone ourselves and stay on site for the whole clean." },
      { title: "Water from the ground", text: "The hose runs from the pump on the trailer, so the drone never lifts a tank." },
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
 * The request story (RequestStory): a clean request on a phone, the house that follows it, and a clock for each
 * place. The picture follows the demo: our trailer arriving, each chosen area while the drone washes it, then the
 * clean house with the trailer packed up. The first and the last picture are drawn in code (HouseScene). `arriving`
 * is the first picture's chip while we set up.
 */
export const landlordStory = {
  headline: "Your property, wherever you are",
  emphasis: "wherever you are",
  intro: "You own a rental in Sydney and live overseas. It needs a clean before the next tenant, so you ask us.",
  steps: ["Choose the areas", "Send the request", "We arrive and wash each area", "Get the photos and video"],
  pictures: {
    before: { scene: "arriving" as const, alt: "A drawing of the house before its clean: the Lienry trailer arriving on the driveway with the drone packed on top", chip: "Before the clean" },
    driveway: { id: "y3-story-driveway", alt: "The Lienry drone washing the brick path in front of the house", chip: "Washing the driveway", position: "50% 50%" },
    panels: { id: "y2-story-panels", alt: "The Lienry drone washing solar panels on a metal roof, the washed half of the array wet and dark", chip: "Washing the solar panels", position: "50% 50%" },
    windows: { id: "p3-house", alt: "The Lienry drone washing the bay window of a house", chip: "Washing the windows", position: "50% 50%" },
    after: { scene: "packed" as const, alt: "A drawing of the house after its clean: the windows, the panels and the driveway washed, and the Lienry trailer packed up to leave", chip: "After the clean" },
  },
  arriving: { chip: "We arrive", alt: "A drawing of the Lienry trailer parked at the house, the drone lifting off beside it" },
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
 * Strings for the illustrative clean request on the phone. Demo data: nothing here is a real property or a real
 * clean, and it is a request, not an app. `{areas}`, `{area}`, `{i}` and `{n}` are filled in by the panel.
 */
export const requestPanel = {
  property: "Rental, Sydney",
  prompt: "Choose the areas to clean",
  areas: [
    { id: "driveway", name: "Driveway", phrase: "the driveway" },
    { id: "panels", name: "Solar panels", phrase: "the solar panels" },
    { id: "windows", name: "Windows", phrase: "the windows" },
  ],
  rowState: { complete: "Washed", skipped: "Not in this clean" },
  buttons: { start: "Send request", running: "In progress", again: "Ask again", choose: "Choose again" },
  line: {
    none: "Choose at least one area to ask for.",
    chosen: "Ready to ask for {areas}.",
    sending: "Request sent to Sydney.",
    arriving: "We are at the house with the trailer.",
    running: "Washing {area}, {i} of {n}.",
    done: "We washed {areas} and packed up.",
  },
  visit: { name: "Our visit", resting: "Not booked yet", arriving: "We have arrived", washing: "Washing", done: "Packed up" },
  /** What arrives when the clean is done: small drawn stills and one clip, in place of the map. */
  sent: { title: "Your photos and video", photo: "Photo", video: "Video" },
  live: { started: "Request sent for {areas}.", areaDone: "{area} washed." },
  note: "Illustrative clean request.",
} as const;
