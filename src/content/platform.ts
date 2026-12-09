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
  // Each tab panel's id is its part id, so the footer's /platform#dock ... #automation links land on it.
  parts: {
    eyebrow: "How Lienry works",
    headline: "Six parts that work as one",
    emphasis: "as one",
    items: [
      { id: "dock", tab: "Dock", title: "A home on the property", body: "On a commercial building the drone lives in a weatherproof dock on the roof. On a house its dock sits beside the house, near the garden tap. Either way it is powered, sheltered and ready.", link: { label: "Compare the systems", href: "#systems" }, image: { id: "s1-dock", alt: "The Lienry dock shut on a wet roof terrace, the drone parked inside behind its lit front", position: "50% 55%" } },
      { id: "tether", tab: "Tether", title: "Water and power, always connected", body: "A thin tether feeds the drone water for the whole clean. On the roof it is fed from above; from a dock beside a house it runs from the same line that powers the dock. Nothing is carried, so nothing runs out.", image: { id: "s2-tether", alt: "The drone's tether rising past a glass facade to the roof", position: "50% 60%" } },
      { id: "drone", tab: "Drone", title: "Built to wash, not to fly far", body: "Short, planned routes across glass, solar panels, walls, roofing and driveways, keeping the tether clear and its sensors on the surface in front of it.", link: { label: "See the surfaces", href: "#surfaces" }, image: { id: "f3-surface", alt: "The Lienry drone washing a window in a rendered wall", position: "50% 50%" } },
      { id: "scan", tab: "Scan", title: "It maps the building first", body: "Before the first clean the drone scans the property for its structure and dimensions. On commercial buildings it re-scans every two days and decides whether a clean is needed.", link: { label: "How the scan plans a clean", href: "#mapped" }, image: { id: "s4-scan", alt: "The drone holding off the corner of a glass building to scan it", position: "50% 40%" } },
      { id: "software", tab: "Software", title: "Everything runs from one screen", body: "The scan uploads to desktop software that sets the pressure and where to wash, shows a 3D model of the building, tracks the wash live and shades built-up\u00a0debris.", link: { label: "Lienry Desktop", href: "/download" }, image: { id: "s5-software", alt: "A laptop on an office desk showing the desktop software's shaded 3D building, the drone washing the window outside", position: "50% 50%" } },
      { id: "automation", tab: "Automation", title: "Nobody has to be there", body: "Once it is set up, the system runs itself. Start a clean from anywhere, or let the re-scan decide. No cleaners to book, no one on site.", link: { label: "Register interest", href: "/register-interest" }, image: { id: "s6-automation", alt: "The Lienry dock open beside a building, the drone rising above it on its tether", position: "50% 40%" } },
    ],
  },
  // Three outcome chapters (OutcomeChapters), in the order the system works: it maps the building, cleans
  // each surface as its own material, and keeps the record. Each is its own white band with one h2; only
  // the first carries the italic payoff. Every tick is a fact already stated on this page (the six parts,
  // the pair below, the FAQ); the visuals are stills of the owner's model or coded cards, all Demo data.
  chapters: [
    {
      id: "mapped",
      title: "Every clean starts from a scan",
      emphasis: "from a scan",
      body: "Before the first clean the drone scans the property for its structure and dimensions, and the desktop software builds a 3D model from it. On commercial buildings it re-scans every two days, shades where debris has built up and decides whether a clean is needed.",
      ticks: [
        "Structure and dimensions mapped before any clean",
        "A re-scan every two days on commercial buildings, adjustable",
        "Built-up debris shaded on the model",
        "A 3D model of the building in the desktop software",
      ],
      action: { label: "See the desktop software", href: "/download" },
      // The coded facade map and the re-scan week on the glass-blue tint: no still shows the scan's result.
      visual: { kind: "scan" } as const,
    },
    {
      id: "surfaces",
      title: "Each surface cleaned as its own material",
      body: "Glass, solar panels, render, roofing and paving all need different handling. The drone identifies each material as it cleans and sets the pressure to suit; you can change it in the software. The clean moves down the facade in planned passes, fed through its tether.",
      ticks: [
        "Pressure set for each material, adjustable",
        "Two passes per floor, down the facade",
        "Water and power on the tether, so nothing runs out",
        "An obstacle camera, and nobody at height",
      ],
      action: { label: "How it cleans solar panels", href: "/solar" },
      // The pressure card sits on the clear glass at the picture's foot, away from the drone.
      visual: { kind: "picture", image: { id: "m1-drone-master", alt: "The Lienry drone washing a glass wall, its spray lance aimed at the pane", position: "50% 50%" }, card: "pressure", corner: "end" } as const,
    },
    {
      id: "record",
      title: "Cleaned when the building needs it",
      body: "Booked cleans happen on a crew’s calendar. A resident drone works from the scan instead: it checks the building, finds where debris has built up, cleans there, and keeps a record of what was cleaned and when.",
      ticks: [
        "A record of what was cleaned and when",
        "A clean you can start from anywhere",
        "A re-scan that decides when a clean is needed",
        "No cleaners to book, no one on site",
      ],
      action: { label: "Register interest", href: "/register-interest" },
      secondary: { label: "Check your building", href: "/fit-check" },
      visual: { kind: "picture", image: { id: "m2-capsule-master", alt: "The Lienry dock open on a roof deck, the drone parked on its landing pad", position: "0% 50%" }, card: "history" } as const,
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
        tag: "Commercial",
        lead: "Docks on the roof and is fed from above, for buildings under 70 metres",
        ticks: ["A weatherproof dock on the roof", "The tether fed from above", "A re-scan every two days, adjustable", "Two passes per floor, down the facade"],
        action: { label: "See the commercial system", href: "/commercial" },
        image: { id: "c1-commercial-hero", alt: "The Lienry dock open on a rooftop deck, the drone lifting off above it", position: "50% 40%" },
      },
      {
        id: "home",
        tag: "Home",
        lead: "Docks beside the house, where its dock powers the drone and feeds it water",
        ticks: ["A dock beside the house, near the garden tap", "Power and water on one tether", "The drone sheltered between cleans", "A clean you can start from anywhere"],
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
      tiles: [
        { icon: "tether", title: "Water", note: "The roof’s supply, or a garden tap at home" },
        { icon: "dock", title: "Power", note: "For the dock, on the roof or beside the house" },
        { icon: "layers", title: "Desktop", note: "macOS 13 or later, or 64-bit Windows 10 or 11" },
        { icon: "phone", title: "Phone app", note: "Home system, release still being finalised" },
      ],
    },
    safety: {
      title: "Built so nobody works at height",
      body: "The tether, camera and surface checks are the design, not add-ons.",
      tiles: [
        { icon: "tether", title: "Tether", note: "Water and power, always connected" },
        { icon: "camera", title: "Obstacle camera", note: "Avoidance built into the drone" },
        { icon: "check", title: "Surface checks", note: "Onboard, on every pass" },
        { icon: "person", title: "Nobody at height", note: "No rope access, no lift" },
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
