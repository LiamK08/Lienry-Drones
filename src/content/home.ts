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
  headline: "Clean glass shouldn’t need someone on a rope",
  emphasis: "someone on a rope",
  intro: "Lienry is a drone that lives on the property and cleans its exterior on a schedule, with nobody working at height.",
};

/** The framed film after the scan story: the still beside `why`'s words, and the hero's film played clear of its veil. */
export const film = {
  videoId: "h1-hero-film" as const,
  still: { id: "m1-drone-master", alt: "The Lienry drone washing a glass wall, its spray lance aimed at the pane." },
  play: "Play the film",
  /** The film's own name, for the dialog it plays in. */
  title: "The film: the drone washing a window from outside",
  close: "Close the film",
};

/**
 * The fit check: seven yes, partly or no questions drawn from the design brief, scored live out of 100.
 * The three building questions are the site's hard requirements and weigh 20 each; the four about the
 * clean weigh 10 each (3 x 20 + 4 x 10 = 100). A Yes counts its weight in full, a Partly by half. Each
 * question carries the point it raises when it is not a Yes. The three zones split the bar at 40 and 75.
 */
export const fitCheck = {
  /** The check's name: the home band's heading (with the line under it), and the console's label for assistive
   *  technology everywhere (on /fit-check the page's h1 is the visible title). */
  title: "Is your building a fit?",
  emphasis: "a fit?",
  intro: "Answer seven questions and your building draws itself.",
  groups: [
    {
      label: "The building",
      questions: [
        {
          id: "height",
          weight: 20,
          text: "It is under 70 metres tall",
          gap: "Taller than 70 metres, or not sure",
          replies: { yes: "Yes, under 70 metres", partly: "Close to it, or not sure", no: "No, it is taller" },
        },
        {
          id: "dock",
          weight: 20,
          text: "There is room on the roof or the ground for a dock",
          gap: "No clear spot for a dock yet",
          replies: { yes: "Yes, there is a clear spot", partly: "Maybe, it would be tight", no: "No, there is no room" },
        },
        {
          id: "supply",
          weight: 20,
          text: "Water and power are close to that spot",
          gap: "Water or power away from the dock",
          replies: { yes: "Yes, both are close by", partly: "Only one, or not sure", no: "No, neither is close" },
        },
      ],
    },
    {
      label: "The clean",
      questions: [
        {
          id: "surfaces",
          weight: 10,
          text: "Most of the exterior is glass, panels, render, roofing or paving",
          gap: "Surfaces beyond glass, panels, render, roofing or paving",
          replies: { yes: "Yes, nearly all of it", partly: "About half of it", no: "No, mostly something else" },
        },
        {
          id: "regular",
          weight: 10,
          text: "You pay for exterior cleaning at least once a year",
          gap: "Exterior cleaned less than once a year",
          replies: { yes: "Yes, every year", partly: "Less often than that", no: "No, hardly ever" },
        },
        {
          id: "height-work",
          weight: 10,
          text: "You would rather nobody worked at height",
          gap: "Rope or lift access suits you for now",
          replies: { yes: "Yes, nobody up there", partly: "Where it can be avoided", no: "No, ropes or lifts are fine" },
        },
        {
          id: "remote",
          weight: 10,
          text: "You want to start a clean without booking anyone",
          gap: "Booking a crew suits you for now",
          replies: { yes: "Yes, whenever it needs one", partly: "Sometimes, not always", no: "No, I would rather book a crew" },
        },
      ],
    },
  ],
  answers: [
    { id: "yes" as const, label: "Yes", score: 1 },
    { id: "partly" as const, label: "Partly", score: 0.5 },
    { id: "no" as const, label: "No", score: 0 },
  ],
  // The steps: the count beside the bar, the moves under the answers (the last one while an answer is
  // changed from the result), and what the live line says as a new statement arrives.
  steps: {
    count: "{n} of 7",
    announce: "Question {n} of 7.",
    back: "Back",
    next: "Next",
    finish: "See my result",
    keep: "Back to my result",
  },
  panel: {
    label: "Your fit",
    answered: "{n} of 7 answered",
    // A score is partial until all seven are answered, and says so.
    soFar: "so far",
    outOf: "/ 100",
    // The seven answers on the result: each a disc that opens its statement again.
    record: "Your answers",
    change: "Choose an answer to change it.",
    waiting: "Your score builds here",
    pause: "Pause the wash",
    play: "Play the wash",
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
    note: "Indicative only. Site requirements are still being finalised.",
  },
};

/** Five tall cards that widen on hover. Icons are drawn in ExpandCards. */
export const benefits = {
  headline: "What changes when the drone lives on site",
  intro: "Five things a resident system is designed to do, with no crew to book.",
  // Under the cards: their screens are coded previews (CLAUDE.md: Demo data and an illustrative note).
  note: "The panels are illustrative interfaces with demo data.",
  pause: "Pause the screens",
  play: "Play the screens",
  // `first`: the title's first line where it stands on two. `shot`: where the drone's body sits in its still (x
  // across and y down, both shares of the picture's width) and how large the still is drawn, times the open
  // card's width, so the drone lands on the same eye line in every card (ExpandCards.module.css); `light` lifts
  // the darker stills, so the five read as one daylight.
  cards: [
    {
      icon: "shield",
      title: "Nobody at\u00a0height",
      first: "Nobody",
      body: "The drone works on a tether from its dock, so nobody goes up on a rope or a\u00a0lift.",
      image: { id: "p1-tower", alt: "The Lienry drone mid-clean on a glass office building, its tether rising to the roof" },
      shot: { x: 0.53, y: 0.41, z: 1.28, light: 1.05 },
    },
    {
      icon: "repeat",
      title: "Cleaner, more\u00a0often",
      first: "Cleaner,",
      body: "On commercial buildings it re-scans every two days and cleans when\u00a0needed.",
      image: { id: "p2-apartments", alt: "The Lienry drone washing the balcony wall of an apartment building" },
      shot: { x: 0.54, y: 0.48, z: 1.3, light: 1.4 },
    },
    {
      icon: "sliders",
      title: "The right\u00a0pressure",
      first: "The right",
      body: "Glass, panels, render, roofing and paving each get the pressure they\u00a0need.",
      image: { id: "p3-house", alt: "The Lienry drone washing the bay window of a house" },
      shot: { x: 0.485, y: 0.68, z: 1.38, light: 1.4 },
    },
    {
      icon: "phone",
      title: "Started from\u00a0anywhere",
      first: "Started",
      body: "On the home system, start a clean from the app wherever you\u00a0are.",
      image: { id: "p4-rental", alt: "The Lienry drone washing the rooftop solar panels of a brick terrace" },
      shot: { x: 0.5, y: 0.31, z: 1.5, light: 1.15 },
    },
    {
      icon: "record",
      title: "Every clean on\u00a0record",
      first: "Every clean",
      body: "The desktop software shows what was cleaned, when, and what is due\u00a0next.",
      image: { id: "y2-story-panels", alt: "The Lienry drone washing solar panels on a metal roof, the washed half of the array wet and dark" },
      shot: { x: 0.49, y: 0.43, z: 1.36, light: 1.2 },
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
  // Beside the stage's Demo data tag: the scene is a coded preview of the software's demo building.
  note: "Model is illustrative. The software will render each property from its scan.",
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
 * The bento after the reasons: five linked panels, each a title over two lines (`first`, then `rest` closing on
 * the italic `em`), its own picture drawn in code (the drone at work, the supply's rings, the dock, the garden
 * tap, a solar field) and a small coded screen from the software's demo model (src/content/software.ts), in a
 * view neither the reasons nor the scan story shows. `icon` names the panel's tile (site/menuGlyphs.ts). Every
 * screen carries the Demo data tag and the band closes on the illustrative note.
 */
export const bento = {
  headline: "One system, from the dock to the desk",
  emphasis: "from the dock to the desk",
  intro: "The drone, its dock, the tether and the software are designed to work as one.",
  note: "The panels are illustrative interfaces with demo data.",
  track: "The parts of the system. Use the left and right arrow keys to browse.",
  cards: [
    { id: "route", ground: "night", icon: "layers", first: "A wash plan", rest: "for ", em: "every zone", href: "/platform#software" },
    { id: "supply", ground: "sky", icon: "tether", first: "Water and power", rest: "on ", em: "one tether", href: "/platform#tether" },
    { id: "between", ground: "white", icon: "dock", first: "Home on the roof,", rest: "", em: "between cleans", href: "/commercial" },
    { id: "tap", ground: "tint", icon: "home", first: "At a house, fed", rest: "from ", em: "the garden tap", href: "/homes-and-rentals" },
    { id: "rows", ground: "night", icon: "sun", first: "Solar rows, washed", rest: "", em: "on your interval", href: "/solar" },
  ],
} as const;

/**
 * The five cited figures as a row of posters, each drawn exactly (FigureDrawings.tsx) on a ground of its own. A
 * card names its figure by id: the value, the label and the source are read from src/content/stats.ts and never
 * retyped here. `link` opens the page of ours the figure bears on. The cited note (StatBand's CITED_NOTE) sits
 * under the row: check 11 looks for it in the band.
 */
export const factRow = {
  headline: "The figures behind the design",
  intro: "Five of them, each drawn exactly and linked to its source.",
  marker: "Cited figure",
  pause: "Pause the moving row",
  play: "Play the moving row",
  cards: [
    { stat: "abs-renting", ground: "night", link: { label: "See the home system", href: "/homes-and-rentals" } },
    { stat: "cer-rooftop", ground: "tint", link: { label: "Read the note on rooftop solar and rented homes", href: "/notes/rooftop-solar-and-rented-homes" } },
    { stat: "iea-soiling", ground: "accent", link: { label: "Read the note on what dust costs a solar farm", href: "/notes/what-dust-costs-solar" } },
    { stat: "unsw-soiling", ground: "sky", link: { label: "See the system for solar", href: "/solar" } },
    { stat: "joule-soiling", ground: "white", link: { label: "See what dust costs", href: "/solar#soiling" } },
  ],
} as const;

/**
 * Three settings, as three posters: a drawing of the drone at work there (SettingDrawings), the setting's name,
 * a statement (Lienry's own design intent from the brief, never a customer's words), three figures ruled off at
 * the foot and one link. Commercial and home figures are design intent; solar's are cited in
 * src/content/stats.ts. Each kind of figure has its note, said once under the row.
 */
export const systems = {
  headline: "Built for the buildings you own",
  intro: "One platform on a roof, beside a house or along a solar row.",
  action: { label: "See the platform", href: "/platform" },
  cards: [
    {
      id: "commercial",
      name: "Commercial",
      statement: "A dock on the roof, and desktop software that runs the whole building.",
      figures: [
        { value: "<70", unit: "m", label: "Building height" },
        { value: "2", unit: "days", label: "Re-scan interval" },
        { value: "0", label: "People at height" },
      ],
      link: { label: "See the commercial system", href: "/commercial" },
    },
    {
      id: "homes",
      name: "Homes and rentals",
      statement: "A dock beside the house, and a clean you start from your phone.",
      figures: [
        { value: "5", label: "Surface types" },
        { value: "1", label: "Dock" },
        { value: "0", label: "Crews to book" },
      ],
      link: { label: "See the home system", href: "/homes-and-rentals" },
    },
    {
      id: "solar",
      name: "Solar",
      statement: "Panels washed at the pressure set for solar glass, on the interval you choose.",
      // Two cited figures from src/content/stats.ts, by id, each with its whole scope in a short label, and its source's name.
      cited: [
        { id: "unsw-soiling", label: "Energy lost to dust between rain at most Australian solar farms studied", source: "Prasad et al." },
        { id: "iea-soiling", label: "Global solar energy output lost to soiling, on average", source: "IEA PVPS" },
      ],
      link: { label: "See solar", href: "/solar" },
    },
  ],
  // Under the row: the commercial and home cards' note opens on commercial.ts designFacts' own, word for word
  // (check 11 looks for it beside each figure); solar's is the cited note (StatBand's CITED_NOTE).
  designNote: "Design intent. Concept stage. The commercial and home figures are what the system is designed for, not results.",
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
/** A still set in a card's frame by its subject: `focus` is the subject's place in it (shares of its width
 *  and height), `zoom` how far in it stands from a plain cover. */
export type ExploreStill = { id: string; focus: [number, number]; zoom: number };
export type ExploreCard = { id: string; kind: string; tag: string; action?: string; title: string; href: string; image?: ExploreStill };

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
  all: ["company", "note-costs", "platform", "commercial", "fit-check", "homes"],
  cards: [
    { id: "commercial", kind: "Solutions", tag: "Commercial", title: "A dock on the roof, and nobody on a rope", href: "/commercial", image: { id: "c1-commercial-hero", focus: [0.48, 0.42], zoom: 1 } },
    { id: "homes", kind: "Solutions", tag: "Homes", title: "Homes and rentals, cleaned from your phone", href: "/homes-and-rentals", image: { id: "ho1-homes-hero", focus: [0.475, 0.55], zoom: 1.75 } },
    { id: "solar", kind: "Solutions", tag: "Solar", action: "See solar", title: "Solar panels at the right pressure", href: "/solar", image: { id: "so2-solar-closeup", focus: [0.55, 0.42], zoom: 1 } },
    { id: "soiling", kind: "Solutions", tag: "Soiling", action: "See the figures", title: "What dust costs a solar array", href: "/solar#soiling", image: { id: "so1-solar-hero", focus: [0.48, 0.45], zoom: 1.35 } },
    { id: "platform", kind: "Platform", tag: "Six parts", action: "See the platform", title: "Six parts of one platform", href: "/platform", image: { id: "f2-camera", focus: [0.54, 0.3], zoom: 1 } },
    { id: "dock", kind: "Platform", tag: "Dock", title: "A home on the property", href: "/platform#dock", image: { id: "m3-pod-master", focus: [0.38, 0.6], zoom: 1.3 } },
    { id: "tether", kind: "Platform", tag: "Tether", title: "Water and power, always connected", href: "/platform#tether", image: { id: "s2-tether", focus: [0.6, 0.52], zoom: 1.15 } },
    { id: "drone", kind: "Platform", tag: "Drone", title: "Built to wash, not to fly far", href: "/platform#drone", image: { id: "f3-surface", focus: [0.55, 0.42], zoom: 1.1 } },
    { id: "fit-check", kind: "Tools", tag: "Fit check", title: "Seven questions: is your building a fit?", href: "/fit-check" },
    { id: "calculator", kind: "Tools", tag: "Calculator", title: "What outsourced cleaning adds up to", href: "/calculator" },
    { id: "note-costs", kind: "Notes", tag: "Costs", title: "What exterior cleaning adds up to over ten years", href: "/notes/cleaning-costs-over-ten-years", image: { id: "p5-solar-farm", focus: [0.68, 0.47], zoom: 1.7 } },
    { id: "note-clean", kind: "Notes", tag: "Platform", title: "How a Lienry clean is meant to run", href: "/notes/how-a-lienry-clean-runs", image: { id: "s6-automation", focus: [0.5, 0.42], zoom: 1.2 } },
    { id: "company", kind: "Company", tag: "Our story", title: "Why we are building Lienry", href: "/company", image: { id: "co1-company", focus: [0.527, 0.29], zoom: 1.12 } },
    { id: "round", kind: "Company", tag: "Pre-seed", action: "See the round", title: "Concept stage, raising pre-seed, with a pilot next", href: "/company#round", image: { id: "s5-software", focus: [0.5, 0.42], zoom: 1 } },
  ] as ExploreCard[],
};

/** The safety sheet: what a safety or facilities team asks first, each answer lit on one drawing (SafetyDrawing). */
export const safety = {
  headline: "Built so nobody works at height",
  body: "What owners and facilities managers ask first. Choose a point to see it on the drawing.",
  link: { label: "Read about the tether", href: "/platform#tether" },
  points: [
    { id: "tether", title: "Tether", answer: "Water and power run through one line from the dock, so nothing is carried and nothing runs out." },
    { id: "camera", title: "Obstacle camera", answer: "A camera on the drone is designed to steer it clear of what is around it. Its fail-safes are still being finalised." },
    { id: "surface", title: "Surface checks", answer: "The drone checks the surface onboard, on every pass, and sets its pressure to suit the material." },
    { id: "dock", title: "Weatherproof dock", answer: "Between cleans the drone shelters in its dock. Its weather limits are still being finalised." },
    { id: "height", title: "Nobody at height", answer: "No rope access and no lift. The drone does the work at the glass, on buildings under 70 metres." },
    { id: "site", title: "Site permissions", answer: "We do not claim any approvals. What each site will need is still being finalised." },
  ],
  drawing: {
    alt: "A building drawn in section, like a blueprint. A dock on the roof feeds a hose over the parapet to a drone washing the glass. Its camera looks down at a balcony. Beside the far wall an empty rope platform is crossed out.",
    limit: "Under 70 metres",
    scale: "Section, not to scale",
  },
};

export const faq = {
  headline: "Frequently asked\u00a0questions",
  emphasis: "questions",
  link: { label: "Ask us on a call", href: "#book-a-call" },
};

/**
 * The page's last band: the drone home in its dock for the night, with the booking card standing in the
 * scene. The ticks say what the card does, so they change only with it.
 */
export const finale = {
  headline: "Clean glass. Drone home.",
  emphasis: "Drone home.",
  lead: "Tell us about your building on a short\u00a0call.",
  ticks: ["20 minutes, video or phone", "Sydney time, with yours beside it", "Nothing is booked until we confirm it by\u00a0email"],
  link: { label: "Check your building", href: "/fit-check" },
  image: { id: "s1-dock", alt: "The Lienry dock shut for the night on a wet roof terrace, the drone parked inside behind its lit front" },
  card: { title: "Book a call", note: "Lienry is pre-launch. We reply personally." },
};

/**
 * The booking card in the finale and on /register-interest: pick a weekday and a time for a 20 minute call,
 * then leave your details. Lienry has no booking service, so nothing is booked on the spot: the day and time travel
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
  // Before the calendar has its days (no script yet, or none at all), in the same place, with the same way on.
  slow: "Calendar not loading?",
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
