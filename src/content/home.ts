// Home page copy, and only the home page's objects (the inner pages' copy is one module per route).
// Conventions shared with every content module:
// - `emphasis` is always the trailing phrase of its `headline`; `Headline` sets it in the italic.
// - Images are `{ id, alt, position }`, where `id` is a still in scripts/media/manifest.json.
// - Links are `{ label, href }`.
// - Facts come from docs/SITE-PLAN.md only. Nothing here claims a customer, result, price, saving or
//   approval. Figures are design intent (marked as such) or cited in src/content/stats.ts.

export const hero = {
  headline: "Clean exteriors. Nobody up a ladder.",
  emphasis: "Nobody up a ladder.",
  support: "We bring a cleaning drone to your home or apartment block. It washes windows, solar panels, walls, roofing and driveways.",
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
    { label: "Homes", icon: "home" },
    { label: "Apartment blocks", icon: "apartments" },
    { label: "Rental homes", icon: "key" },
    { label: "Windows and glass", icon: "building" },
    { label: "Solar panels", icon: "sun" },
    { label: "Rendered walls", icon: "layers" },
    { label: "Metal roofing", icon: "home" },
    { label: "Driveways", icon: "grid" },
    { label: "Solar farms", icon: "sun" },
  ],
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
          text: "It is under 30 metres tall, about nine floors",
          gap: "Taller than 30 metres, or not sure",
          replies: { yes: "Yes, under 30 metres", partly: "Close to it, or not sure", no: "No, it is taller" },
        },
        {
          id: "trailer",
          weight: 20,
          text: "There is room to park our trailer close by",
          gap: "No clear spot for our trailer yet",
          replies: { yes: "Yes, there is a clear spot", partly: "Maybe, it would be tight", no: "No, there is no room" },
        },
        {
          id: "supply",
          weight: 20,
          text: "Water and power are close to that spot",
          gap: "Water or power away from that spot",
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
          id: "photos",
          weight: 10,
          text: "You want photos and a video of every clean",
          gap: "No need for photos or a video",
          replies: { yes: "Yes, every time", partly: "Sometimes, not always", no: "No, I do not need them" },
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
      { min: 75, zone: "high", title: "A strong fit", body: "Your building matches the design closely. Tell us about it and we will talk through a first clean." },
      { min: 40, zone: "mid", title: "A likely fit", body: "Most of it matches. The points below are worth a conversation before a first clean." },
      { min: 0, zone: "low", title: "Worth a conversation", body: "Some of it may not match the design yet. Tell us about the building and we will say what we can." },
    ],
    gaps: "Worth talking through:",
    clear: "No gaps in your answers. A demo covers the rest of the site.",
    action: { label: "Book a demo", href: "/demo" },
    restart: "Start again",
    // At the foot of the result: the answers and the score sent to Lienry with a name and an email, and
    // answered by a person. No report is sent, and none is promised.
    send: {
      title: "Send me my result",
      who: "I am a",
      body: "We read every one and reply personally with your result and what a clean would need.",
      submit: "Send my result",
      sending: "Sending",
      sent: { title: "Sent. Thank you.", body: "We will reply to {email} personally, with your result and what a clean would need." },
      // {email} is the company's address, as a link.
      failed: "We could not send it just now. Please email us at {email} instead.",
    },
    note: "Indicative only. Site requirements are still being finalised.",
  },
};

/** Five tall cards that widen on hover. Icons are drawn in ExpandCards. */
export const benefits = {
  headline: "What changes when a drone does the washing",
  intro: "Five things it is designed to do, at a home or an apartment\u00a0block.",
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
      body: "The drone does the work up there, so nobody goes up on a rope, a lift or a\u00a0ladder.",
      image: { id: "p2-apartments", alt: "The Lienry drone washing the balcony wall of an apartment building" },
      shot: { x: 0.54, y: 0.48, z: 1.3, light: 1.12 },
    },
    {
      icon: "repeat",
      title: "Cleaner, more\u00a0often",
      first: "Cleaner,",
      body: "Book one clean or regular visits. We scan the property again each time we\u00a0come.",
      image: { id: "p5-solar-farm", alt: "The Lienry drone washing a row of solar panels at first light" },
      shot: { x: 0.67, y: 0.71, z: 1.3, light: 1.15 },
    },
    {
      icon: "sliders",
      title: "The right water\u00a0pressure",
      first: "The right",
      body: "Glass, panels, render, roofing and paving each get the pressure they\u00a0need.",
      image: { id: "p3-house", alt: "The Lienry drone washing the bay window of a house" },
      shot: { x: 0.485, y: 0.68, z: 1.38, light: 1.4 },
    },
    {
      icon: "trailer",
      title: "Nothing to\u00a0install",
      first: "Nothing",
      body: "Everything arrives on one trailer, and it all leaves with us when we\u00a0finish.",
      image: { id: "p4-rental", alt: "The Lienry drone washing the rooftop solar panels of a brick terrace" },
      shot: { x: 0.5, y: 0.31, z: 1.5, light: 1.15 },
    },
    {
      icon: "record",
      title: "Every clean on\u00a0record",
      first: "Every clean",
      body: "Our software keeps what was cleaned and when. You get the photos and the\u00a0video.",
      image: { id: "y2-story-panels", alt: "The Lienry drone washing solar panels on a metal roof, the washed half of the array wet and dark" },
      shot: { x: 0.49, y: 0.43, z: 1.36, light: 1.2 },
    },
  ],
};

/**
 * How a clean runs: five steps, told by the page's own scroll over a coded model of the software's one demo
 * building (src/content/software.ts; components/home/ScanStory.tsx). `n` and `short` name the step on the rail
 * under the scene.
 */
export const how = {
  headline: "From scan to report, in one visit",
  emphasis: "in one visit",
  intro: "Every clean follows the same five steps, planned on a model of your building.",
  // Beside the stage's Demo data tag: the scene is a coded preview of the software's demo building.
  note: "Model is illustrative. The software will render each property from its scan.",
  label: "Steps of a clean",
  steps: [
    { id: "scan", n: "01", short: "Scan", title: "Maps the building first.", body: "Structure and dimensions, before the first clean." },
    { id: "plan", n: "02", short: "Plan", title: "Every zone gets a plan.", body: "Surface, pressure and route for each part of the building." },
    { id: "clean", n: "03", short: "Clean", title: "Washes with nobody at height.", body: "Water up the hose from our trailer, two passes per floor." },
    { id: "check", n: "04", short: "Check", title: "Looks again.", body: "A re-scan shades where debris has built up." },
    { id: "report", n: "05", short: "Report", title: "Back to the trailer, on record.", body: "What was cleaned, with photos and a video for you." },
  ],
};

/**
 * The bento after the reasons: five linked panels, each a title over two lines (`first`, then `rest` closing on
 * the italic `em`), its own picture drawn in code (the drone at work, what the trailer brings, the trailer packed up,
 * a house with the trailer beside it, a solar field) and a small coded screen from the software's demo model (src/content/software.ts), in a
 * view neither the reasons nor the scan story shows. `icon` names the panel's tile (site/menuGlyphs.ts). Every
 * screen carries the Demo data tag and the band closes on the illustrative note.
 */
export const bento = {
  headline: "One system, from the trailer to the screen",
  emphasis: "from the trailer to the screen",
  intro: "The drone, the trailer, the hose and the software are designed to work as one.",
  note: "The panels are illustrative interfaces with demo data.",
  track: "The parts of the system. Use the left and right arrow keys to browse.",
  cards: [
    { id: "route", ground: "night", icon: "layers", first: "A wash plan", rest: "for ", em: "every zone", href: "/platform#software" },
    { id: "supply", ground: "sky", icon: "hose", first: "Water and batteries", rest: "on ", em: "one trailer", href: "/platform#hose" },
    { id: "between", ground: "white", icon: "trailer", first: "Packed and gone,", rest: "", em: "between visits", href: "/platform#trailer" },
    { id: "house", ground: "tint", icon: "home", first: "At a house, just", rest: "", em: "tell us where", href: "/homes-and-rentals" },
    { id: "rows", ground: "night", icon: "sun", first: "Solar rows, washed", rest: "", em: "once or regularly", href: "/solar" },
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
    { stat: "abs-renting", ground: "night", link: { label: "See cleaning for homes and rentals", href: "/homes-and-rentals" } },
    { stat: "cer-rooftop", ground: "tint", link: { label: "Read the note on rooftop solar and rented homes", href: "/notes/rooftop-solar-and-rented-homes" } },
    { stat: "iea-soiling", ground: "accent", link: { label: "Read the note on what dust costs a solar farm", href: "/notes/what-dust-costs-solar" } },
    { stat: "unsw-soiling", ground: "sky", link: { label: "See cleaning for solar", href: "/solar" } },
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
  intro: "One drone and one trailer, at a home, an apartment block or a solar\u00a0row.",
  action: { label: "See the platform", href: "/platform" },
  cards: [
    {
      id: "homes",
      name: "Homes and rentals",
      statement: "We come to your house, wash the areas you choose and take everything with us.",
      figures: [
        { value: "5", label: "Surface types" },
        { value: "1", label: "Trailer" },
        { value: "0", label: "Things to install" },
      ],
      link: { label: "See homes and rentals", href: "/homes-and-rentals" },
    },
    {
      id: "commercial",
      name: "Apartment blocks",
      statement: "We park beside the block, wash one side at a time and leave nothing behind.",
      figures: [
        { value: "<30", unit: "m", label: "Building height" },
        { value: "2", label: "Passes a floor" },
        { value: "0", label: "People at height" },
      ],
      link: { label: "See apartment blocks", href: "/commercial" },
    },
    {
      id: "solar",
      name: "Solar",
      statement: "Panels washed at the pressure set for solar glass, once or on regular visits.",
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
  designNote: "Design intent. Pre-launch. The figures for homes and apartment blocks are what the system is designed for, not results.",
};

/**
 * The dark band of link cards into the rest of the site, filtered by kind. Each card's foot carries the
 * action its kind leads to (`actions`, or the card's own `action` where the kind's would not fit) and its
 * subject, `tag`, on the right: the honest stand-in for the reference's dates (the filter already says
 * its kind; no date is invented). Every card links to a page or an anchor that exists, and each picture
 * appears nowhere else on the home page (check 14). `all` is the six that "All" shows, one of each kind at least; a filter shows its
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
  all: ["homes", "commercial", "platform", "note-costs", "fit-check", "company"],
  cards: [
    { id: "homes", kind: "Solutions", tag: "Homes and rentals", title: "Homes and rentals, cleaned by drone", href: "/homes-and-rentals", image: { id: "y3-story-driveway", focus: [0.38, 0.45], zoom: 1.15 } },
    { id: "commercial", kind: "Solutions", tag: "Apartment blocks", title: "An apartment block, and nobody on a rope", href: "/commercial", image: { id: "s4-scan", focus: [0.36, 0.28], zoom: 1.3 } },
    { id: "solar", kind: "Solutions", tag: "Solar", action: "See solar", title: "Solar panels at the right pressure", href: "/solar", image: { id: "so2-solar-closeup", focus: [0.55, 0.42], zoom: 1 } },
    { id: "soiling", kind: "Solutions", tag: "Soiling", action: "See the figures", title: "What dust costs a solar array", href: "/solar#soiling", image: { id: "so1-solar-hero", focus: [0.48, 0.45], zoom: 1.35 } },
    { id: "platform", kind: "Platform", tag: "Six parts", action: "See the platform", title: "Six parts of one platform", href: "/platform", image: { id: "f2-camera", focus: [0.54, 0.3], zoom: 1 } },
    { id: "hose", kind: "Platform", tag: "Hose", title: "Water from the ground, all the way up", href: "/platform#hose", image: { id: "f3-surface", focus: [0.5, 0.45], zoom: 1.05 } },
    { id: "drone", kind: "Platform", tag: "Drone", title: "Built to wash, not to fly far", href: "/platform#drone", image: { id: "m1-drone-master", focus: [0.52, 0.36], zoom: 1 } },
    { id: "fit-check", kind: "Tools", tag: "Fit check", title: "Seven questions: is your building a fit?", href: "/fit-check" },
    { id: "calculator", kind: "Tools", tag: "Calculator", title: "What outsourced cleaning adds up to", href: "/calculator" },
    { id: "note-costs", kind: "Notes", tag: "Costs", title: "What exterior cleaning adds up to over ten years", href: "/notes/cleaning-costs-over-ten-years", image: { id: "h0-hero-still", focus: [0.6, 0.3], zoom: 1.2 } },
    { id: "note-clean", kind: "Notes", tag: "Platform", title: "How a Lienry clean is meant to run", href: "/notes/how-a-lienry-clean-runs", image: { id: "f1-tether", focus: [0.57, 0.64], zoom: 1.3 } },
    { id: "company", kind: "Company", tag: "Our story", title: "Why we are building Lienry", href: "/company", image: { id: "co1-company", focus: [0.527, 0.29], zoom: 1.12 } },
    { id: "round", kind: "Company", tag: "Pre-seed", action: "See the round", title: "Pre-launch, raising pre-seed, with first cleans next", href: "/company#round", image: { id: "s5-software", focus: [0.5, 0.42], zoom: 1 } },
  ] as ExploreCard[],
};

/** The safety sheet: what a safety or facilities team asks first, each answer lit on one drawing (SafetyDrawing). */
export const safety = {
  headline: "Built so nobody works at height",
  body: "What owners and facilities managers ask first. Choose a point to see it on the drawing.",
  link: { label: "Read about the hose", href: "/platform#hose" },
  points: [
    { id: "hose", title: "Water from the ground", answer: "Water runs up one hose from our trailer, so the drone never lifts a tank. It flies on batteries." },
    { id: "camera", title: "Obstacle camera", answer: "A camera on the drone is designed to steer it clear of what is around it. Its fail-safes are still being finalised." },
    { id: "surface", title: "Surface checks", answer: "The drone checks the surface onboard, on every pass, and sets its pressure to suit the material." },
    { id: "signal", title: "Lost signal", answer: "If the drone loses its link, it is designed to hover, try to reconnect, then come down and land by itself." },
    { id: "height", title: "Nobody at height", answer: "No rope access and no lift. The drone does the work at the glass, on buildings under 30 metres." },
    { id: "site", title: "Site permissions", answer: "We do not claim any approvals. What each site will need is still being finalised." },
  ],
  drawing: {
    alt: "A building drawn in section, like a blueprint. Our trailer stands on the ground beside it and feeds a hose up to a drone washing the glass. Its camera looks down at a balcony. Beside the far wall an empty rope platform is crossed out.",
    limit: "Under 30 metres",
    scale: "Section, not to scale",
  },
};

export const faq = {
  headline: "Frequently asked\u00a0questions",
  emphasis: "questions",
  link: { label: "Ask us in a demo", href: "/demo" },
};

/**
 * The page's last band: the drone washing the doors of a house, with the booking card standing in the
 * scene. The ticks say what the card does, so they change only with it.
 */
export const finale = {
  headline: "Clean glass. Feet on the ground.",
  emphasis: "Feet on the ground.",
  lead: "See how we would clean your home or apartment\u00a0block.",
  ticks: ["Free, 20 minutes, video or phone", "Sydney time, with yours beside it", "You talk to one of our founders"],
  link: { label: "Check your building", href: "/fit-check" },
  image: { id: "ho1-homes-hero", alt: "The Lienry drone washing the glass doors of a white gabled house, its hose trailing along the terrace" },
  card: { title: "Book a demo", note: "Pick a time that suits you." },
};

/**
 * The booking card on /demo, in the finale and on /register-interest: pick a weekday and a time for a 20 minute demo by
 * video or phone, then leave your details. Where our calendar answers (integrations/google), taken times are shown
 * as taken and the demo is booked on the spot; without it the day and time travel with the enquiry and a person confirms
 * them by email. Times are Sydney time; a visitor elsewhere also sees each in their own.
 */
export const booking = {
  minutes: 20,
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
  skip: "Rather not pick a time? Send us a message instead.",
  // Before the calendar has its days (no script yet, or none at all), in the same place, with the same way on.
  slow: "Calendar not loading?",
  change: "Change",
  callBy: { legend: "How should we talk?", video: "Video call", phone: "Phone" },
  cover: { label: "What should we look at? (optional)", placeholder: "Windows, roof, walls or driveway, and how many floors." },
  // With our calendar answering, a demo is booked; without it, asked for.
  submit: { live: "Book my demo", ask: "Request this time" },
  message: "Send message",
  // When nothing could be delivered: the way that still works. {email} is the company's address, as a link, whose
  // message opens with the time they picked.
  failed: {
    call: "We could not book that just now. Email us at {email} and we will sort out a time with you.",
    message: "We could not send that just now. Please email us at {email} instead.",
    subject: "Demo request",
    body: (when: string, by: "video" | "phone") => `Hi, I would like a demo on ${when}, by ${by}.`,
  },
  note: { live: "You get an email and a calendar invitation straight away.", ask: "Nothing is booked until we confirm it by email." },
  closed: "That day is no longer open. Please pick another.",
  taken: "Someone has just taken that time. Please pick another.",
  takenLabel: "taken",
  full: "You already have two demos coming up. Reply to one of our emails to change it.",
  booked: {
    headline: "Your demo is booked",
    when: "When",
    how: "How",
    video: "Video call. The link is in your invitation.",
    phone: (number: string) => `We call you on ${number}.`,
    invite: "Invitation",
    sentTo: (email: string) => `On its way to ${email}.`,
    change: "Need another time? Reply to our email and we will move it.",
  },
  success: (when: string) => ({
    headline: "Request sent",
    body: `We will reply by email to confirm ${when}, or to offer another time. Nothing is booked until we reply.`,
  }),
  sent: { headline: "Message sent", body: "Thank you. One of us will read it and reply to you personally." },
};
