// Home page copy, and only the home page's objects (the inner pages' copy is one module per route).
// Conventions shared with every content module:
// - `emphasis` is always the trailing phrase of its `headline`; `Headline` sets it in the italic.
// - Images are `{ id, alt, position }`, where `id` is a still in scripts/media/manifest.json.
// - Links are `{ label, href }`.
// - Facts come from docs/SITE-PLAN.md only. Nothing here claims a customer, result, price, saving or
//   approval. Figures are design intent (marked as such) or cited in src/content/stats.ts.

export const hero = {
  headline: "Clean exteriors. Nobody on site.",
  emphasis: "Nobody on site.",
  support: "A cleaning drone that lives on your property, maps it, and washes glass, panels, walls, roofing and driveways.",
  videoId: "h1-hero-film" as const,
  posterId: "h2-hero-frame" as const,
  /** Below 768 the hero plays the portrait cut of the same film, over its own first frame. */
  tall: { videoId: "h3-hero-film-tall" as const, posterId: "h4-hero-frame-tall" as const },
};

/** The slow strip of words under the hero: what the system is designed for. */
export const strip = {
  label: "Designed for",
  // Not customers or partners: the kinds of property and surface the system is designed for, set as marks.
  items: [
    { label: "Glass facades", icon: "building" },
    { label: "Solar panels", icon: "sun" },
    { label: "Rendered walls", icon: "layers" },
    { label: "Metal roofing", icon: "home" },
    { label: "Driveways", icon: "grid" },
    { label: "Office towers", icon: "building" },
    { label: "Apartment blocks", icon: "apartments" },
    { label: "Rental homes", icon: "key" },
    { label: "Solar farms", icon: "sun" },
  ],
};

export const why = {
  headline: "Clean glass shouldn't need someone on a rope",
  emphasis: "someone on a rope",
  intro: "Lienry is a drone that lives on the property and cleans its exterior on a schedule, with nobody working at height.",
};

/**
 * The fit check: seven yes, partly or no questions drawn from the design brief, scored live out of 100.
 * The three building questions are the site's hard requirements and weigh 20 each; the four about the
 * clean weigh 10 each (3 x 20 + 4 x 10 = 100). A Yes counts its weight in full, a Partly by half. Each
 * question carries the point it raises when it is not a Yes. The three zones split the bar at 40 and 75.
 */
export const fitCheck = {
  /** The card's name: its title on the home page (with the line under it), and its label for assistive
   *  technology everywhere (on /fit-check the page's h1 is the visible title). */
  title: "Is your building a fit?",
  intro: "Seven questions from the design brief. Your score builds as you answer.",
  groups: [
    {
      label: "The building",
      questions: [
        { id: "height", weight: 20, text: "It is under 70 metres tall", gap: "Taller than 70 metres, or not sure" },
        { id: "dock", weight: 20, text: "There is room on the roof or the ground for a dock", gap: "No clear spot for a dock yet" },
        { id: "supply", weight: 20, text: "Water and power are close to that spot", gap: "Water or power away from the dock" },
      ],
    },
    {
      label: "The clean",
      questions: [
        { id: "surfaces", weight: 10, text: "Most of the exterior is glass, panels, render, roofing or paving", gap: "Surfaces beyond glass, panels, render, roofing or paving" },
        { id: "regular", weight: 10, text: "You pay for exterior cleaning at least once a year", gap: "Exterior cleaned less than once a year" },
        { id: "height-work", weight: 10, text: "You would rather nobody worked at height", gap: "Rope or lift access suits you for now" },
        { id: "remote", weight: 10, text: "You want to start a clean without booking anyone", gap: "Booking a crew suits you for now" },
      ],
    },
  ],
  answers: [
    { id: "yes", label: "Yes", score: 1 },
    { id: "partly", label: "Partly", score: 0.5 },
    { id: "no", label: "No", score: 0 },
  ],
  // The steps: the status row's count beside the bar, the two moves under the answers, and what the
  // live line says as a new statement arrives.
  steps: {
    count: "{n} of 7",
    announce: "Question {n} of 7.",
    back: "Back",
    next: "Next",
    finish: "See my result",
  },
  panel: {
    label: "Your fit",
    answered: "{n} of 7 answered",
    // A score is partial until all seven are answered, and says so.
    soFar: "so far",
    outOf: "/ 100",
    // The sheet's list of the seven statements: a record while answering, then where answers are changed.
    record: "Your answers",
    check: "Check your answers",
    pending: "Not answered yet",
    // The score bar's zones, low to high: each runs from its own `from` to the next zone's.
    zones: [
      { id: "low", from: 0, label: "Worth a conversation" },
      { id: "mid", from: 40, label: "A likely fit" },
      { id: "high", from: 75, label: "A strong fit" },
    ],
    // The verdict once all seven are answered, by score out of 100; before that, the zone is judged on
    // the share of the weight answered so far. A No on a building question caps the verdict at
    // "Worth a conversation" and a Partly there at "A likely fit": they are the site's hard requirements.
    verdicts: [
      { min: 75, zone: "high", title: "A strong fit", body: "Your building matches the design closely. Tell us about it and we will be in touch about the pilot." },
      { min: 40, zone: "mid", title: "A likely fit", body: "Most of it matches. The points below are worth a conversation before a pilot." },
      { min: 0, zone: "low", title: "Worth a conversation", body: "Some of it may not match the design yet. Tell us about the building and we will say what we can." },
    ],
    gaps: "Worth talking through:",
    clear: "No gaps in your answers. A pilot conversation covers the rest of the site.",
    action: { label: "Book a pilot conversation", href: "/register-interest?type=commercial" },
    restart: "Start again",
    // At the foot of the result: the answers and the score sent to Lienry with a name and an email, and
    // answered by a person. No report is sent, and none is promised.
    send: {
      title: "Send me my result",
      who: "I am a",
      body: "We read every one and reply personally with your result and what a pilot would need.",
      submit: "Send my result",
      sending: "Sending",
      sent: { title: "Sent. Thank you.", body: "We will reply to {email} personally, with your result and what a pilot would need." },
      failed: "We could not send it just now. Please try again later, or register interest instead.",
    },
    note: "Indicative only, from the design brief. Site requirements are still being finalised.",
  },
};

/** Five tall cards that widen on hover. Icons are drawn in ExpandCards. */
export const benefits = {
  headline: "What changes when the drone lives on site",
  intro: "Five things a resident system does that a booked crew cannot.",
  // Under the cards: their panels are coded previews (CLAUDE.md: Demo data and an illustrative note).
  note: "The panels are illustrative interfaces with demo data.",
  cards: [
    {
      icon: "shield",
      title: "Nobody at height",
      body: "The drone works on a tether from its dock, so nobody goes up on a rope or a lift.",
      image: { id: "p1-tower", alt: "The Lienry drone mid-clean on a glass office building, its tether rising to the roof", position: "50% 20%" },
    },
    {
      icon: "repeat",
      title: "Cleaner, more often",
      body: "On commercial buildings it re-scans every two days and cleans when the scan says so.",
      image: { id: "p2-apartments", alt: "The Lienry drone washing the balcony wall of an apartment building", position: "50% 40%" },
    },
    {
      icon: "sliders",
      // Held together, so the 32px title never leaves "pressure" alone on its last line.
      title: "The right pressure",
      body: "Glass, panels, render, roofing and paving each get the pressure they need.",
      image: { id: "p3-house", alt: "The Lienry drone washing the bay window of a house", position: "50% 40%" },
    },
    {
      icon: "phone",
      title: "Started from\u00a0anywhere",
      body: "On the home system, start a clean from the app wherever you are.",
      image: { id: "p4-rental", alt: "The Lienry drone washing the rooftop solar panels of a brick terrace", position: "50% 12%" },
    },
    {
      icon: "record",
      title: "Every clean on record",
      body: "The desktop software shows what was cleaned, when, and what is due next.",
      image: { id: "y2-story-panels", alt: "The Lienry drone washing solar panels on a metal roof, the washed half of the array wet and dark", position: "50% 45%" },
    },
  ],
};

/**
 * How a clean runs: five timed steps over one large picture, each with a coded panel that follows the
 * software's one demo building (src/content/software.ts) through the step. Each tab shows its number
 * and name; `short` is the name on phones, where the five tabs share one row.
 */
export const how = {
  headline: "From scan to report, on its own",
  emphasis: "on its own",
  intro: "Every clean follows the same five steps, planned on a model of your building.",
  // Under the stage: its panels are coded previews of the software's demo building.
  note: "Demo data. The building is illustrative; the software will model each property from its scan.",
  label: "Steps of a clean",
  steps: [
    { id: "scan", n: "01", short: "Scan", tab: "Scans it", title: "Maps the building first.", body: "Structure and dimensions, before the first clean.", image: { id: "s4-scan", alt: "The Lienry drone on its tether beside the glass face of an office tower, scanning it", position: "50% 40%" } },
    { id: "plan", n: "02", short: "Plan", tab: "Plans it", title: "Every zone gets a plan.", body: "Surface, pressure and route for each part of the building.", image: { id: "s5-software", alt: "A laptop on an office desk showing the desktop software's shaded 3D building, the drone washing the window outside", position: "50% 50%" } },
    { id: "clean", n: "03", short: "Clean", tab: "Cleans it", title: "Washes with nobody on site.", body: "Water through the tether, two passes per floor.", image: { id: "m1-drone-master", alt: "The Lienry drone washing a glass wall, its spray lance aimed at the pane", position: "50% 50%" } },
    { id: "check", n: "04", short: "Check", tab: "Checks it", title: "Looks again.", body: "A re-scan shades where debris has built up.", image: { id: "f2-camera", alt: "The Lienry drone hovering close to a dark glass facade, its spray lance held out toward the pane", position: "50% 15%" } },
    { id: "report", n: "05", short: "Report", tab: "Reports it", title: "Back to the dock, on record.", body: "What was cleaned, and when the next clean is due.", image: { id: "s6-automation", alt: "The Lienry dock open beside a building, the drone rising above it on its tether", position: "50% 40%" } },
  ],
};

/**
 * The bento between the reasons and the steps: five linked panels on night, tint and white grounds.
 * Each has a title, one line of design intent the site already states, and a small coded screen drawn
 * from the software's demo model (src/content/software.ts) in a view neither the reasons nor the steps
 * show. Every screen carries the Demo data tag and the band closes on the illustrative note.
 */
export const bento = {
  headline: "One system, from the dock to the desk",
  intro: "The drone, its dock, the tether and the software are designed to work as one. Each panel opens the part it shows.",
  note: "The panels are illustrative interfaces with demo data.",
  cards: [
    { id: "route", ground: "night", icon: "layers", title: "A plan for every zone", line: "Surface, pressure and route for each part of the building.", href: "/platform#software" },
    { id: "supply", ground: "tint", icon: "tether", title: "One tether, water and power", line: "Fed from the dock for the whole clean, so nothing is carried and nothing runs out.", href: "/platform#tether" },
    { id: "between", ground: "white", icon: "dock", title: "Home between cleans", line: "A weatherproof dock on the roof shelters the drone.", href: "/commercial" },
    { id: "rows", ground: "night", icon: "sun", title: "Rows on your interval", line: "Panels washed at the pressure set for solar glass.", href: "/solar" },
    { id: "tap", ground: "tint", icon: "home", title: "Fed from the garden tap", line: "Beside a house, power and water run on one tether.", href: "/homes-and-rentals" },
  ],
} as const;

/**
 * The slow row between the steps and the settings, in place of the reference's row of quotes (Lienry
 * has none): three looks in turn. A night card states a design fact the site already makes, marked
 * Design intent; a mist card sets one figure from src/content/stats.ts, quoted exactly, with its label,
 * a Cited figure line and its linked source; a picture card sets a design fact over a render of the
 * H1 the home page shows nowhere else (check 14), under a night scrim. Each opens the page that explains
 * it. The cited note (StatBand's CITED_NOTE) sits under the row: check 11 looks for it in the band.
 */
export const factRow = {
  label: "Design facts and industry figures",
  intent: "Design intent",
  industry: "Cited figure",
  pause: "Pause the moving row",
  play: "Play the moving row",
  cards: [
    { id: "height", look: "night", text: "The drone works on a tether from its dock, so nobody goes up on a rope or a lift.", link: { label: "Read about the tether", href: "/platform#tether" } },
    { id: "abs-renting", look: "figure", stat: "abs-renting", link: { label: "See the home system", href: "/homes-and-rentals" } },
    { id: "rescan", look: "picture", text: "On commercial buildings it re-scans every two days and cleans when the scan says so.", image: { id: "h0-hero-still", alt: "", position: "62% 45%" }, link: { label: "See the commercial system", href: "/commercial" } },
    { id: "record", look: "night", text: "The desktop software shows what was cleaned, when, and what is due next.", link: { label: "See the software", href: "/platform#software" } },
    { id: "joule-soiling", look: "figure", stat: "joule-soiling", link: { label: "See what dust costs", href: "/solar#soiling" } },
    { id: "pressure", look: "picture", text: "Glass, panels, render, roofing and paving each get the pressure they need.", image: { id: "y3-story-driveway", alt: "", position: "50% 50%" }, link: { label: "See the drone", href: "/platform#drone" } },
  ],
} as const;

/**
 * Three settings, as even white cards in the shape of a story card: the setting's icon and name, a
 * meta line, a statement in the serif (Lienry's own design intent from the brief, never a customer's
 * words), the part that does the work, three figures ruled off at the foot, one note and a link.
 * Commercial and home figures are design intent; solar's are cited in src/content/stats.ts.
 */
// The design-intent figures' note: commercial.ts designFacts holds the same note and figures for check 11.
const designNote = "Design intent. Concept stage.";

export const systems = {
  headline: "Built for the buildings you own",
  intro: "One platform on a roof, beside a house or along a solar row. Figures are design intent at concept stage, not results.",
  action: { label: "See the platform", href: "/platform" },
  cards: [
    {
      id: "commercial",
      icon: "building",
      name: "Commercial",
      meta: ["Office and apartment buildings", "Pilot in preparation"],
      statement: "A dock on the roof feeds the drone from above, and the desktop software runs the whole building.",
      part: { icon: "dock", name: "Roof dock", line: "Shelters, powers and feeds the drone" },
      figures: [
        { value: "<70", unit: "m", label: "Building height" },
        { value: "2", unit: "days", label: "Re-scan interval" },
        { value: "0", label: "People at height" },
      ],
      note: designNote,
      link: { label: "See the commercial system", href: "/commercial" },
    },
    {
      id: "homes",
      icon: "home",
      name: "Homes and rentals",
      meta: ["Houses and rentals", "Home system"],
      statement: "A dock beside the house powers the drone and feeds it water. You start the clean from your phone.",
      part: { icon: "phone", name: "Phone app", line: "Pick the areas, then start the clean" },
      figures: [
        { value: "5", label: "Surface types" },
        { value: "1", label: "Dock" },
        { value: "0", label: "Crews to book" },
      ],
      note: designNote,
      link: { label: "See the home system", href: "/homes-and-rentals" },
    },
    {
      id: "solar",
      icon: "sun",
      name: "Solar",
      meta: ["Rooftop arrays", "Solar farm rows"],
      statement: "Panels are washed at the pressure set for solar glass, on the interval you choose.",
      part: { icon: "sliders", name: "Solar glass setting", line: "Pressure and passes set for panels" },
      // Cited figures from src/content/stats.ts, by id, each with a short label and source name for the card.
      cited: [
        { id: "unsw-soiling", label: "Lost to dust, Australian farms", source: "Prasad et al." },
        { id: "iea-soiling", label: "Global output lost to soiling", source: "IEA PVPS" },
        { id: "cer-rooftop", label: "Suitable homes with solar", source: "CER" },
      ],
      // The cited note, word for word (check 11 looks for it beside every cited figure).
      note: "These figures come from the sources cited, not from Lienry's results. Lienry Drones is pre-launch and has no customer results to report.",
      link: { label: "See solar", href: "/solar" },
    },
  ],
};

/**
 * The dark band of link cards into the rest of the site, filtered by kind. Each card's foot carries the
 * action its kind leads to (`actions`, or the card's own `action` where the kind's would not fit) and its
 * subject, `tag`, on the right: the honest stand-in for the reference's dates (the filter already says
 * its kind; no date is invented). Every card links to a page or an anchor that exists, and each picture
 * appears nowhere else on the home page (check 14), with no open dock beside the closed ones (the
 * dock pairing rule). `all` is the six that "All" shows, one of each kind at least; a filter shows its
 * own, six at most. Notes are two of the short explainers (src/content/notes.ts), each on a still of the
 * owner's model that no other card or band of the home page shows.
 */
export const explore = {
  headline: "Inside the platform",
  link: { label: "See the six parts", href: "/platform#parts" },
  filters: [
    { id: "all", label: "All" },
    { id: "solutions", label: "Solutions" },
    { id: "platform", label: "Platform" },
    { id: "tools", label: "Tools" },
    { id: "notes", label: "Notes" },
    { id: "company", label: "Company" },
  ],
  // What a card of each kind leads to, said on its pill.
  actions: { Solutions: "See the system", Platform: "Open the part", Tools: "Try the tool", Notes: "Read the note", Company: "Read our story" } as Record<string, string>,
  all: ["commercial", "homes", "platform", "fit-check", "note-costs", "company"],
  cards: [
    { id: "commercial", kind: "Solutions", tag: "Commercial", title: "A dock on the roof, and nobody on a rope", href: "/commercial", image: { id: "c1-commercial-hero", alt: "The Lienry dock open on a rooftop deck, the drone lifting off above it", position: "50% 40%" } },
    { id: "homes", kind: "Solutions", tag: "Homes", title: "Homes and rentals, cleaned from your phone", href: "/homes-and-rentals", image: { id: "ho1-homes-hero", alt: "The Lienry drone washing the glass doors of a white house", position: "45% 50%" } },
    { id: "solar", kind: "Solutions", tag: "Solar", action: "See solar", title: "Solar panels at the right pressure", href: "/solar", image: { id: "so2-solar-closeup", alt: "The drone's nozzle washing a dusty solar panel, close up", position: "50% 15%" } },
    { id: "soiling", kind: "Solutions", tag: "Soiling", action: "See the figures", title: "What dust costs a solar array", href: "/solar#soiling", image: { id: "so1-solar-hero", alt: "The Lienry drone washing a row of ground-mounted solar panels", position: "60% 55%" } },
    { id: "platform", kind: "Platform", tag: "Six parts", action: "See the platform", title: "Six parts of one platform", href: "/platform", image: { id: "m2-capsule-master", alt: "The Lienry dock open on a roof deck, the drone parked inside", position: "50% 50%" } },
    { id: "dock", kind: "Platform", tag: "Dock", title: "A home on the property", href: "/platform#dock", image: { id: "s1-dock", alt: "The Lienry dock shut on a wet roof terrace, the drone parked inside behind its lit front", position: "50% 55%" } },
    { id: "tether", kind: "Platform", tag: "Tether", title: "Water and power, always connected", href: "/platform#tether", image: { id: "s2-tether", alt: "The drone's tether rising past a glass facade to the roof", position: "50% 60%" } },
    { id: "drone", kind: "Platform", tag: "Drone", title: "Built to wash, not to fly far", href: "/platform#drone", image: { id: "f3-surface", alt: "The Lienry drone washing a window in a rendered wall", position: "50% 50%" } },
    { id: "fit-check", kind: "Tools", tag: "Fit check", title: "Seven questions: is your building a fit?", href: "/fit-check", image: { id: "p5-solar-farm", alt: "The drone low over a solar farm row", position: "50% 60%" } },
    { id: "calculator", kind: "Tools", tag: "Calculator", title: "What outsourced cleaning adds up to", href: "/calculator", image: { id: "f4-dock", alt: "The Lienry dock closed on a wet roof, the drone inside", position: "50% 50%" } },
    { id: "note-costs", kind: "Notes", tag: "Costs", title: "What exterior cleaning adds up to over ten years", href: "/notes/cleaning-costs-over-ten-years", image: { id: "y1-story-before", alt: "A house before its clean, the Lienry dock on the patio near the garden tap, its lids closed over the drone", position: "50% 50%" } },
    { id: "note-clean", kind: "Notes", tag: "Platform", title: "How a Lienry clean is meant to run", href: "/notes/how-a-lienry-clean-runs", image: { id: "m3-pod-master", alt: "The Lienry dock open on a garden patio near the tap, the drone inside", position: "35% 50%" } },
    { id: "company", kind: "Company", tag: "Our story", title: "Why we are building Lienry", href: "/company", image: { id: "co1-company", alt: "The Lienry drone washing the glass of an office tower, seen from the street", position: "50% 50%" } },
    { id: "round", kind: "Company", tag: "Pre-seed", action: "See the round", title: "Concept stage, raising pre-seed, with a pilot next", href: "/company#round", image: { id: "f1-tether", alt: "The drone on its tether at the corner of a glass tower", position: "43% 45%" } },
  ],
};

/** The black panel: what a safety or facilities team asks first. */
export const safety = {
  headline: "Built so nobody works at height",
  body: "The safety questions owners and facilities managers raise, answered up front.",
  link: { label: "Read about the tether", href: "/platform#tether" },
  tiles: [
    { icon: "tether", title: "Tether", note: "Water and power, always connected" },
    { icon: "camera", title: "Obstacle camera", note: "Avoidance built into the drone" },
    { icon: "check", title: "Surface checks", note: "Onboard, on every pass" },
    { icon: "dock", title: "Weatherproof dock", note: "Shelter between cleans" },
    { icon: "person", title: "Nobody at height", note: "No rope access, no lift" },
    { icon: "doc", title: "Site permissions", note: "Still being finalised" },
  ],
};

export const faq = {
  headline: "Frequently asked questions",
  emphasis: "questions",
  formTitle: "Book a call",
  formNote: "Lienry is pre-launch. We reply personally.",
};

/**
 * The booking card beside the questions: pick a weekday and a time for a 20 minute call, then leave
 * your details. Lienry has no booking service, so nothing is booked on the spot: the day and time travel
 * with the enquiry and a person confirms them by email. Times are Sydney time; a visitor elsewhere also
 * sees each in their own.
 */
export const booking = {
  facts: [
    { icon: "clock", text: "20 minutes" },
    { icon: "video", text: "Video or phone" },
    { icon: "globe", text: "Sydney time" },
  ],
  pick: "Pick a day",
  // Read by assistive technology in place of the muted time placeholders, before a day is picked.
  previewNote: "Pick a day to see its times",
  allDays: "All days",
  times: ["9:30 am", "10:30 am", "11:30 am", "1:30 pm", "2:30 pm", "3:30 pm"],
  // Weekdays from tomorrow, up to four weeks out.
  daysAhead: 28,
  yours: "your time",
  skip: "Rather not pick a time? Register interest instead.",
  change: "Change",
  callBy: { legend: "Call me by", video: "Video call", phone: "Phone" },
  cover: { label: "What should we cover?", placeholder: "Your building, which surfaces, and when." },
  submit: "Request this time",
  note: "Nothing is booked until we confirm it by email.",
  closed: "That day is no longer open. Please pick another.",
  success: (when: string) => ({
    headline: "Request sent.",
    body: `We will reply by email to confirm ${when}, or to offer another time. Nothing is booked until we reply.`,
  }),
};
