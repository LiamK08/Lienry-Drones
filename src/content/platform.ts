// /platform copy. Conventions shared with every content module: `emphasis` is the trailing phrase of
// its `headline`; images are `{ id, alt, position }` with manifest still ids; links are
// `{ label, href }`. Facts come from docs/SITE-PLAN.md only.

export const platformPage = {
  // The page opens on our software at work (ProductHero), not a picture: the home film's still
  // stays on home.
  hero: {
    headline: "One drone platform for every exterior you own",
    emphasis: "every exterior you own",
    lead: "On a tower, the drone lives in a dock on the roof. For homes and solar, we bring it on a trailer. Either way, our own team plans and runs each clean in the software below, and you get the results.",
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
      { id: "dock", tab: "Dock", title: "A home on the roof", body: "On a tower the dock sits on the roof, and keeps the drone powered, sheltered and ready. Homes and solar need no dock: we bring everything on a\u00a0trailer.", link: { label: "Compare the two", href: "#systems" }, image: { id: "s1-dock", alt: "The Lienry dock shut on a wet roof terrace, the drone parked inside behind its lit front", position: "50% 55%", positionSm: "50% 48%" } },
      { id: "tether", tab: "Tether", title: "Water and power, always connected", body: "On a tower, one thin line feeds the drone from the dock for the whole clean. For homes and solar, a hose brings the water and the drone runs on\u00a0batteries.", link: { label: "What the building provides", href: "#on-site" }, image: { id: "s2-tether", alt: "The Lienry drone on its tether, washing one pane of a glass facade", position: "50% 60%", positionSm: "50% 50%" } },
      { id: "drone", tab: "Drone", title: "Built to wash, not to fly far", body: "Short, planned routes across glass, solar panels, walls, roofing and driveways, with its sensors on the surface in front of\u00a0it.", link: { label: "See the surfaces", href: "#surfaces" }, image: { id: "f2-camera", alt: "The Lienry drone close up beside a glass facade, its lance held out level and its lit ring at the tip", position: "50% 18%" } },
      { id: "scan", tab: "Scan", title: "It maps the building first", body: "Before the first clean the drone scans the property for its structure and dimensions. On commercial buildings it re-scans every two\u00a0days.", link: { label: "How the scan plans a clean", href: "#mapped" }, image: { id: "s4-scan", alt: "The drone holding off the corner of a glass building to scan it", position: "50% 40%", positionSm: "50% 22%" } },
      { id: "software", tab: "Software", title: "Our team runs it all from one screen", body: "We draw round the property, scan it, see where the dirt is and plan the wash. You get the photos, the debris map and a\u00a0timelapse.", link: { label: "See the software", href: "/download" }, image: { id: "s5-software", alt: "A laptop on an office desk showing the software's map with the example property found on it, the drone washing the window outside", position: "50% 50%", positionSm: "50% 40%" } },
      { id: "automation", tab: "Automation", title: "It knows when to clean", body: "On a tower, the re-scan finds the debris and decides when a clean is due. For a home or an array you book a clean, and we come and fly\u00a0it.", link: { label: "Register interest", href: "/register-interest" }, image: { id: "h0-hero-still", alt: "The drone washing high on a glass tower on its own, its reflection in the panes below it", position: "72% 30%" } },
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
        "A 3D model of the building in our software",
        "Built-up debris shaded on the model",
        "A re-scan interval you can adjust",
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
        "Water and power on the tether, so nothing runs out",
      ],
      action: { label: "How it cleans solar panels", href: "/solar" },
      scene: "surface" as const,
    },
    {
      id: "record",
      title: "Cleaned when the building needs it",
      body: "Booked cleans happen on a crew’s calendar. On a tower, a resident drone works from the scan instead: it finds where debris has built up, cleans there, and keeps the record.",
      ticks: [
        "A record of what was cleaned and when",
        "The next clean due, worked out from the scan",
        "Nobody on a rope, a lift or a ladder",
      ],
      action: { label: "Register interest", href: "/register-interest" },
      secondary: { label: "Check your building", href: "/fit-check" },
      scene: "record" as const,
    },
  ],
  // The two systems as a night band (SystemsBand, #systems: the Dock tab's link lands here). Each column
  // keeps a still its own page uses; every tick is copy already on this page.
  systems: {
    headline: "On your roof, or on our trailer",
    intro: "One drone and one scan. Two ways to clean.",
    columns: [
      {
        id: "commercial",
        lead: "A dock on the roof",
        fact: "Under 70\u00a0metres",
        ticks: ["A weatherproof dock", "The tether fed from above", "A re-scan every two days, adjustable", "Two passes a floor, down the facade"],
        action: { label: "See apartments and offices", href: "/commercial" },
        image: { id: "c1-commercial-hero", alt: "The Lienry dock open on a rooftop deck, the drone lifting off above it", position: "50% 40%" },
      },
      {
        id: "home",
        lead: "A trailer for homes and solar",
        fact: "Nothing to install",
        ticks: ["We bring the drone, hose and pump", "We fly the clean and stay on site", "Water up the hose, power from batteries", "Photos and a video after"],
        action: { label: "See homes and rentals", href: "/homes-and-rentals" },
        image: { id: "y3-story-driveway", alt: "The Lienry drone washing the brick path in front of a house", position: "40% 42%" },
      },
    ],
    shared: { title: "What both share", items: ["The same drone, scan and software", "Water through a line, so no tank is lifted", "A clean with nobody at height"] },
  },
  // The honest stand-in for the reference's integrations and security pair: what the site supplies, and
  // how the design keeps people off ropes. Every tile is a design fact already on the site; no logos,
  // badges or certifications.
  pair: {
    label: "What it needs, and how it keeps people safe",
    provides: {
      title: "What the building provides",
      body: "On a tower, water and power on the roof. For homes and solar, our trailer. Our own team runs the software.",
      pause: "Pause the turning rings",
      play: "Turn the rings",
      rows: [
        { glyph: "water", title: "Water", note: "From the roof’s supply" },
        { glyph: "power", title: "Power", note: "For the dock on the roof" },
        { glyph: "desktop", title: "Software", note: "Run by our own team, so you have nothing to install" },
        { glyph: "trailer", title: "Trailer", note: "For homes and solar. The water and power we need there are still being finalised" },
      ] as const,
      link: { label: "See the software", href: "/download" },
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
    headline: "Planned on a model of the building. Cleaned with nobody at height.",
    emphasis: "Cleaned with nobody at height.",
    action: { label: "Register interest", href: "/register-interest" },
    secondary: { label: "Check your building", href: "/fit-check" },
  },
};
