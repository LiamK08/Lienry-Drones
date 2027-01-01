// /platform copy. Conventions shared with every content module: `emphasis` is the trailing phrase of
// its `headline`; images are `{ id, alt, position }` with manifest still ids; links are
// `{ label, href }`. Facts come from docs/SITE-PLAN.md only.

export const platformPage = {
  // The page opens on our software at work (ProductHero), not a picture: the home film's still
  // stays on home.
  hero: {
    headline: "One drone platform for every exterior you own",
    emphasis: "every exterior you own",
    lead: "We bring the drone to your home, your apartment block or your solar panels on one trailer. Our own team plans and runs each clean in the software below, and you get the photos and the video.",
    primary: { label: "Book a demo", href: "/demo" },
    secondary: { label: "Check your building", href: "/fit-check" },
  },
  // The hub's six parts (PartsHub), in the order they sit round the hose. Each panel's id is its part id, so
  // the footer's /platform#trailer ... #visits links land on it.
  parts: {
    headline: "Six parts that work as one",
    emphasis: "as one",
    pause: "Pause the six parts",
    play: "Play the six parts",
    items: [
      { id: "trailer", tab: "Trailer", title: "Everything on one trailer", body: "The drone, the hose, the pump and spare batteries arrive together. We park close by, fly the clean, pack up and take it all\u00a0away.", link: { label: "Homes and apartment blocks", href: "#systems" }, scene: { alt: "A house in the afternoon: the Lienry trailer on the driveway, its hose run out to the drone washing the windows" } },
      { id: "hose", tab: "Hose", title: "Water from the ground, all the way up", body: "One hose carries water from the pump on our trailer to the drone for the whole clean. The drone flies on batteries, and we swap them on\u00a0site.", link: { label: "What we need on the day", href: "#on-site" }, image: { id: "f3-surface", alt: "The Lienry drone washing a window, its blue hose hanging down to the ground", position: "50% 45%", positionSm: "50% 45%" } },
      { id: "drone", tab: "Drone", title: "Built to wash, not to fly far", body: "Short, planned routes across glass, solar panels, walls, roofing and driveways, with its sensors on the surface in front of\u00a0it.", link: { label: "See the surfaces", href: "#surfaces" }, image: { id: "f2-camera", alt: "The Lienry drone close up beside a glass facade, its lance held out level and its lit ring at the tip", position: "50% 18%" } },
      { id: "scan", tab: "Scan", title: "It maps the building first", body: "Before the first clean the drone scans the property for its structure and dimensions. On regular visits it scans again each\u00a0time.", link: { label: "How the scan plans a clean", href: "#mapped" }, image: { id: "s4-scan", alt: "The drone holding off the corner of a glass building to scan it", position: "50% 40%", positionSm: "50% 22%" } },
      { id: "software", tab: "Software", title: "Our team runs it all from one screen", body: "We draw round the property, scan it, see where the dirt is and plan the wash. You get the photos, the debris map and a\u00a0timelapse.", link: { label: "See the software", href: "/download" }, image: { id: "s5-software", alt: "A laptop on an office desk showing the software's map with the example property found on it, the drone washing the window outside", position: "50% 50%", positionSm: "50% 40%" } },
      { id: "visits", tab: "Visits", title: "One clean, or regular visits", body: "Book a single clean, or have us back through the year. You choose the areas, and you get photos and a video each\u00a0time.", link: { label: "Book a demo", href: "/demo" }, image: { id: "p4-rental", alt: "The Lienry drone washing the rooftop solar panels of a brick terrace", position: "60% 16%", positionSm: "55% 14%" } },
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
      body: "Before the first clean the drone maps the property’s structure and dimensions. The scan shows where debris has built up, so we plan each clean around what is really there.",
      ticks: [
        "A 3D model of the building in our software",
        "Built-up debris shaded on the model",
        "A fresh scan on every regular visit",
      ],
      action: { label: "See the software", href: "/download" },
      scene: "scan" as const,
    },
    {
      id: "surfaces",
      title: "Each surface cleaned as its own material",
      body: "Glass, solar panels, render, roofing and paving all need different handling. The drone identifies each material as it cleans and sets the pressure to suit.",
      ticks: [
        "Pressure set for each material, and adjusted by our team",
        "Two passes per floor, down the facade",
        "Water up one hose, for the whole clean",
      ],
      action: { label: "How it cleans solar panels", href: "/solar" },
      scene: "surface" as const,
    },
    {
      id: "record",
      title: "You see what we did",
      body: "We keep a record of what was cleaned and when. After each clean you get photos, a map of where the dirt was and a video, so you never have to take our word for it.",
      ticks: [
        "A record of what was cleaned and when",
        "Photos and a video after every clean",
        "Nobody on a rope, a lift or a ladder",
      ],
      action: { label: "Book a demo", href: "/demo" },
      secondary: { label: "Check your building", href: "/fit-check" },
      scene: "record" as const,
    },
  ],
  // The two places we clean as a night band (SystemsBand, #systems: the Trailer tab's link lands here). Each column
  // keeps a still its own page uses; every tick is copy already on this page or theirs.
  systems: {
    headline: "At your home, or at your block",
    intro: "One drone, one trailer and one scan.",
    columns: [
      {
        id: "home",
        lead: "Homes and rentals",
        fact: "Nothing to install",
        ticks: ["We bring the drone, hose and pump", "Windows, panels, walls, roofs and driveways", "You choose the areas", "Photos and a video after"],
        action: { label: "See homes and rentals", href: "/homes-and-rentals" },
        image: { id: "y3-story-driveway", alt: "The Lienry drone washing the brick path in front of a house", position: "40% 42%" },
      },
      {
        id: "commercial",
        lead: "Apartment blocks",
        fact: "Under 30\u00a0metres",
        ticks: ["One side at a time, from the top", "Two passes a floor", "Balconies marked as no-go areas", "A debris map of every side"],
        action: { label: "See apartment blocks", href: "/commercial" },
        image: { id: "p2-apartments", alt: "The Lienry drone washing the rendered front of an apartment building", position: "50% 32%" },
      },
    ],
    shared: { title: "What both share", items: ["The same drone, scan and software", "Water up a hose, so no tank is lifted", "A clean with nobody at height"] },
  },
  // The honest stand-in for the reference's integrations and security pair: what the site supplies, and
  // how the design keeps people off ropes. Every tile is a design fact already on the site; no logos,
  // badges or certifications.
  pair: {
    label: "What it needs, and how it keeps people safe",
    provides: {
      title: "What we need on the day",
      body: "Room to park our trailer, and a way to reach the areas you want cleaned. The water and power we need on site are still being finalised.",
      pause: "Pause the turning rings",
      play: "Turn the rings",
      rows: [
        { glyph: "water", title: "Water", note: "Pumped up the hose from our trailer" },
        { glyph: "power", title: "Batteries", note: "The drone flies on them, and we bring spares" },
        { glyph: "desktop", title: "Software", note: "Run by our own team, so you have nothing to install" },
        { glyph: "trailer", title: "Trailer", note: "Parked close by while we work, then gone" },
      ] as const,
      link: { label: "See the software", href: "/download" },
    },
    safety: {
      title: "Built so nobody works at height",
      body: "Hose, camera and surface checks are built\u00a0in.",
      rows: [
        { title: "Water from the ground", note: "One hose, so no tank is lifted" },
        { title: "Obstacle camera", note: "Avoidance built into the drone" },
        { title: "Surface checks", note: "Onboard, on every pass" },
        { title: "Nobody at height", note: "No rope access, no lift" },
      ],
      link: { label: "How it is kept safe", href: "#faq-safety" },
    },
  },
  // The page's close: the statement in two short lines, the main ask and the lighter step.
  close: {
    headline: "Planned on a model of the building. Cleaned with nobody at height.",
    emphasis: "Cleaned with nobody at height.",
    action: { label: "Book a demo", href: "/demo" },
    secondary: { label: "Check your building", href: "/fit-check" },
  },
};
