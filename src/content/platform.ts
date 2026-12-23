// /platform copy. Conventions shared with every content module: `emphasis` is the trailing phrase of
// its `headline`; images are `{ id, alt, position }` with manifest still ids; links are
// `{ label, href }`. Facts come from docs/SITE-PLAN.md only.

export const platformPage = {
  // The page opens on the working software window (ProductHero), not a picture: the home film's still
  // stays on home.
  hero: {
    headline: "One drone platform for every exterior you own",
    emphasis: "every exterior you own",
    lead: "A resident drone, its dock, a tether, a scan and the software that runs it. It maps the property, then cleans glass, panels, walls, roofing and driveways with nobody on site.",
    primary: { label: "Register interest", href: "/register-interest" },
    secondary: { label: "Check your building", href: "/fit-check" },
  },
  // The hub's six parts (PartsHub), in the order they sit round the tether. Each panel's id is its part id, so
  // the footer's /platform#dock ... #automation links land on it.
  parts: {
    headline: "Six parts that work as one",
    emphasis: "as one",
    pause: "Pause the six parts",
    play: "Play the six parts",
    items: [
      { id: "dock", tab: "Dock", title: "A home on the property", body: "On a commercial building the dock sits on the roof. At a house it stands near the garden tap. Either way the drone is powered, sheltered and\u00a0ready.", link: { label: "Compare the systems", href: "#systems" }, image: { id: "s1-dock", alt: "The Lienry dock shut on a wet roof terrace, the drone parked inside behind its lit front", position: "50% 55%", positionSm: "50% 48%" } },
      { id: "tether", tab: "Tether", title: "Water and power, always connected", body: "One thin line feeds the drone for the whole clean, from above on a roof or from the dock beside a house. Nothing is carried, so nothing runs\u00a0out.", link: { label: "What the building provides", href: "#on-site" }, image: { id: "s2-tether", alt: "The Lienry drone on its tether, washing one pane of a glass facade", position: "50% 60%", positionSm: "50% 50%" } },
      { id: "drone", tab: "Drone", title: "Built to wash, not to fly far", body: "Short, planned routes across glass, solar panels, walls, roofing and driveways, with its sensors on the surface in front of\u00a0it.", link: { label: "See the surfaces", href: "#surfaces" }, image: { id: "f2-camera", alt: "The Lienry drone close up beside a glass facade, its lance held out level and its lit ring at the tip", position: "50% 18%" } },
      { id: "scan", tab: "Scan", title: "It maps the building first", body: "Before the first clean the drone scans the property for its structure and dimensions. On commercial buildings it re-scans every two\u00a0days.", link: { label: "How the scan plans a clean", href: "#mapped" }, image: { id: "s4-scan", alt: "The drone holding off the corner of a glass building to scan it", position: "50% 40%", positionSm: "50% 22%" } },
      { id: "software", tab: "Software", title: "Everything runs from one screen", body: "It sets the pressure and where to wash, shows a 3D model of the building, follows the clean live and shades built-up\u00a0debris.", link: { label: "Lienry Desktop", href: "/download" }, image: { id: "s5-software", alt: "A laptop on an office desk showing the desktop software's shaded 3D building, the drone washing the window outside", position: "50% 50%", positionSm: "50% 40%" } },
      { id: "automation", tab: "Automation", title: "Nobody has to be there", body: "Once it is set up, the system runs itself. Start a clean from anywhere, or let the re-scan decide. No cleaners to book, no one on\u00a0site.", link: { label: "Register interest", href: "/register-interest" }, image: { id: "h0-hero-still", alt: "The drone washing high on a glass tower on its own, its reflection in the panes below it", position: "72% 30%" } },
    ],
  },
  // Three outcome chapters (OutcomeChapters), in the order the system works: it maps the building, cleans
  // each surface as its own material, and keeps the record. Each is its own white band with one h2; only
  // the first carries the italic payoff. Every tick is a fact already stated on this page (the six parts,
  // the pair below, the FAQ); `scene` names the chapter's coded picture (ChapterScenes), all Demo data.
  chapters: [
    {
      id: "mapped",
      title: "Every clean starts from a scan",
      emphasis: "from a scan",
      body: "Before the first clean the drone maps the property’s structure and dimensions. On commercial buildings it re-scans every two days, finds where debris has built up and decides whether a clean is needed.",
      ticks: [
        "A 3D model of the building in the desktop software",
        "Built-up debris shaded on the model",
        "A re-scan interval you can adjust",
      ],
      action: { label: "See the desktop software", href: "/download" },
      scene: "scan" as const,
    },
    {
      id: "surfaces",
      title: "Each surface cleaned as its own material",
      body: "Glass, solar panels, render, roofing and paving all need different handling. The drone identifies each material as it cleans and sets the pressure to suit.",
      ticks: [
        "Pressure set for each material, adjustable in the software",
        "Two passes per floor, down the facade",
        "Water and power on the tether, so nothing runs out",
      ],
      action: { label: "How it cleans solar panels", href: "/solar" },
      scene: "surface" as const,
    },
    {
      id: "record",
      title: "Cleaned when the building needs it",
      body: "Booked cleans happen on a crew’s calendar. A resident drone works from the scan instead: it finds where debris has built up, cleans there, and keeps the record.",
      ticks: [
        "A record of what was cleaned and when",
        "A clean you can start from anywhere",
        "No cleaners to book, no one on site",
      ],
      action: { label: "Register interest", href: "/register-interest" },
      secondary: { label: "Check your building", href: "/fit-check" },
      scene: "record" as const,
    },
  ],
  // The two systems as a night band (SystemsBand, #systems: the Dock tab's link lands here). Each column
  // keeps a still its own page uses; every tick is copy already on this page.
  systems: {
    headline: "On the roof, or beside the house",
    intro: "One drone, scan and software, in two systems.",
    columns: [
      {
        id: "commercial",
        lead: "A dock on the roof",
        fact: "Under 70\u00a0metres",
        ticks: ["A weatherproof dock", "The tether fed from above", "A re-scan every two days, adjustable", "Two passes a floor, down the facade"],
        action: { label: "See the commercial system", href: "/commercial" },
        image: { id: "c1-commercial-hero", alt: "The Lienry dock open on a rooftop deck, the drone lifting off above it", position: "50% 40%" },
      },
      {
        id: "home",
        lead: "A dock beside the house",
        fact: "By the garden tap",
        ticks: ["A weatherproof dock", "Power and water on one tether", "The drone sheltered between cleans", "A clean you can start from anywhere"],
        action: { label: "See the home system", href: "/homes-and-rentals" },
        image: { id: "m3-pod-master", alt: "The Lienry dock open on a garden patio near the tap, the drone inside", position: "35% 50%" },
      },
    ],
    shared: { title: "What both systems share", items: ["The same drone, scan and software", "A tether, so nothing is carried", "A clean with nobody on site"] },
  },
  // The honest stand-in for the reference's integrations and security pair: what the site supplies, and
  // how the design keeps people off ropes. Every tile is a design fact already on the site; no logos,
  // badges or certifications.
  pair: {
    label: "What it needs, and how it keeps people safe",
    provides: {
      title: "What the building provides",
      body: "Two supplies on site, and a screen to run it from.",
      pause: "Pause the turning rings",
      play: "Turn the rings",
      rows: [
        { glyph: "water", title: "Water", note: "The roof’s supply, or a garden tap at home" },
        { glyph: "power", title: "Power", note: "For the dock, on the roof or beside the house" },
        { glyph: "desktop", title: "Desktop", note: "macOS 13 or later, or 64-bit Windows 10 or 11" },
        { glyph: "phone", title: "Phone app", note: "Home system, release still being finalised" },
      ] as const,
      link: { label: "See the desktop software", href: "/download" },
    },
    safety: {
      title: "Built so nobody works at height",
      body: "Tether, camera and surface checks are built\u00a0in.",
      rows: [
        { title: "Tether", note: "Water and power, always connected" },
        { title: "Obstacle camera", note: "Avoidance built into the drone" },
        { title: "Surface checks", note: "Onboard, on every pass" },
        { title: "Nobody at height", note: "No rope access, no lift" },
      ],
      link: { label: "How it is kept safe", href: "#faq-safety" },
    },
  },
  // The page's close: the statement in two short lines, the main ask and the lighter step.
  close: {
    headline: "Planned on a model of the building. Cleaned with nobody on site.",
    emphasis: "Cleaned with nobody on site.",
    action: { label: "Register interest", href: "/register-interest" },
    secondary: { label: "Check your building", href: "/fit-check" },
  },
};
