// /company copy. Conventions shared with every content module: `emphasis` is the trailing phrase of
// its `headline`; images are ImageRef-compatible `{ id, alt, position }` with manifest still ids; links
// are Action-compatible `{ label, href }`. Facts come from docs/SITE-PLAN.md only.

/** A founder on /company. Only `published` entries render, and `photo` renders only when the owner supplies a real photograph. */
export type FounderEntry = { name: string; title: string; bio: string; photo: null | { src: string; alt: string; width: number; height: number }; published: boolean };

/** Where a stage of the plan stands. "exploring" is an idea off the main line, never part of the plan's sequence. */
export type PlanPhase = "done" | "now" | "next" | "planned" | "exploring";

/** A stage of the plan: no dates and no amounts, and every line is already said elsewhere on the site. */
export type PlanStage = { id: string; title: string; line: string; phase: PlanPhase; tag: string };

export const companyPage = {
  hero: {
    // A no-break space keeps "people own" together, so the italic line never ends on one word.
    headline: "From Sydney, for the buildings people own",
    emphasis: "for the buildings people own",
    lead: "A small team designing a cleaning drone that stays on the property, so the exterior stays clean and nobody climbs up to do it.",
    // The round pictures, bright in a circle; `zoom` closes in on the drone about its `position`.
    images: [
      { id: "f1-tether", alt: "", position: "58% 66%", zoom: 1.6 },
      { id: "p4-rental", alt: "", position: "78% 10%", zoom: 1.5 },
      { id: "p1-tower", alt: "", position: "55% 22%", zoom: 1.35 },
      { id: "y5-story-done", alt: "", position: "60% 70%" },
      { id: "so1-solar-hero", alt: "", position: "47% 50%" },
      { id: "y3-story-driveway", alt: "", position: "40% 42%", zoom: 1.4 },
    ],
  },
  // The mission, on the accent panel over the hero's foot: the first half of Liam's own sentence (`vision`).
  mission: {
    line: "We are building Lienry so a property can look after its own exterior.",
    action: { label: "See the platform", href: "/platform" },
    // Four stills the page frames nowhere else, taking turns in one round window.
    stills: [
      { id: "c1-commercial-hero", alt: "The Lienry drone lifting off from its open dock on a roof", position: "52% 10%", zoom: 1.5 },
      { id: "so2-solar-closeup", alt: "The drone's nozzle washing dust off a solar panel", position: "60% 50%" },
      { id: "ho1-homes-hero", alt: "The Lienry drone washing the glass doors of a white weatherboard house", position: "46% 60%", zoom: 1.5 },
      { id: "f4-dock", alt: "The Lienry dock, its bay lit blue behind the glass with the drone inside", position: "20% 40%", zoom: 1.4 },
    ],
  },
  // The story, as one pale panel: where the company stands, three framed pictures and the plan.
  story: {
    headline: "From the drawing board to a Sydney roof",
    emphasis: "to a Sydney roof",
    where: "Everything on this site describes the design, and none of it is in service yet. The platform, both systems and the software are designed. We are raising a pre-seed round to build the system and run a pilot with a small number of commercial buildings under 70 metres in Sydney.",
    // Framed once each on the page (the bubble hero's are decorative). Below 768 the first is left out.
    pictures: [
      { id: "p2-apartments", alt: "The Lienry drone washing the rendered front of a low apartment building", position: "50% 34%", zoom: 1.2 },
      { id: "co1-company", alt: "The Lienry drone washing the glass of an office tower, seen from the street", position: "52% 50%" },
      { id: "m1-drone-master", alt: "The Lienry drone washing a glass wall", position: "55% 50%" },
    ],
  },
  // The statement band (PaneTowers): one line between two towers being washed, from the founder's own words below,
  // and what the design does about it.
  towers: {
    headline: "Keep people off ropes",
    emphasis: "off ropes",
    line: "The drone is designed to work at height, so nobody has to.",
  },
  // The plan, as a ruler of stems (PlanTimeline). It opens on the stage marked "now".
  plan: {
    label: "Where Lienry is, and what comes next",
    stages: [
      { id: "designed", title: "Designed", line: "The platform, both systems and the software are designed.", phase: "done", tag: "Done" },
      { id: "pre-seed", title: "Pre-seed", line: "We are raising a pre-seed round to build the system.", phase: "now", tag: "Now" },
      { id: "build", title: "Build", line: "The system itself: the drone, its dock, the tether and the software.", phase: "next", tag: "Next" },
      { id: "pilot", title: "Sydney pilot", line: "A small number of commercial buildings under 70 metres.", phase: "planned", tag: "Planned" },
      { id: "hose-free", title: "Hose-free model", line: "An idea in development for some sites, not part of the pilot.", phase: "exploring", tag: "Exploring" },
    ] satisfies PlanStage[],
  },
  // The three rules, as tilted cards after Liam's statement (ValuesCards), under the line that used to
  // close the story panel. Their words stay exactly as they are: scripts/check-rules.mjs reads them, and
  // check 11 allows "approvals" inside Honest by default.
  values: {
    headline: "How we work",
    // Cut to what Liam's statement just above does not already say (its closing sentence carries the rest).
    lead: "We design safety in rather than leaving it to supervision.",
    // Over each card's words, decorative: the picture fades into the card (ValuesCards).
    pictures: [
      { id: "s4-scan", alt: "", position: "34% 30%", zoom: 1.7 },
      { id: "s2-tether", alt: "", position: "50% 50%" },
      { id: "y2-story-panels", alt: "", position: "50% 50%" },
    ],
    items: [
      { title: "Honest by default", body: "No invented customers, results or approvals, and every statistic is cited." },
      { title: "Safe by design", body: "The tether, camera and surface checks are the design, not add-ons." },
      { title: "Built for owners", body: "If it does not make a property easier to own, it does not ship." },
    ],
  },
  // The founder's vision statement, in the words approved on 7 November 2026: the first two sentences as the
  // display line, the third under it, then the name and title. Over the home hero's still, darkened.
  vision: {
    label: "A note from our founder",
    lead: "Exterior cleaning still means a crew, a rope and a date weeks away.",
    line: "We are building Lienry so a property can look after its own exterior: a drone that lives on site, cleans from a model of the building, and keeps people off ropes.",
    close: "We say only what we can stand behind, and every decision is measured against one question: does this make a property easier to own?",
    name: "Liam Kennedy",
    title: "Founder and CEO",
    image: { id: "h0-hero-still", alt: "", position: "62% 45%" },
  },
  // The pre-seed round, as a light section (RoundPanel): the heading and who replies, three facts from the
  // round's own paragraph, each under its part of one drawing (what it funds, marked with the plan's own "Now"; who we want to hear
  // from; what we share), then the media line and the investor action. No amounts, no backers.
  round: {
    // No italic payoff: the hero and the story carry /company's, about one heading in three.
    headline: "Raising our pre-seed round",
    // The investor tab's own line on /register-interest.
    line: "Liam, our founder, personally replies to investor enquiries.",
    tag: "Now",
    facts: [
      { title: "What the round funds", text: "Building the system and running the Sydney pilot." },
      { title: "Who we want to hear from", text: "Investors in hardware, property technology or automation." },
      { title: "What we share", text: "A walkthrough of the platform and the pilot plan." },
    ] as const,
    action: { label: "Investor enquiries", href: "/register-interest?type=investor" },
  },
  founders: {
    // The co-founder stays unpublished, with no name or title, until the owner supplies them.
    people: [
      { name: "Liam Kennedy", title: "Founder and CEO", bio: "", photo: null, published: true },
      { name: "Co-founder", title: "", bio: "", photo: null, published: false },
    ] satisfies FounderEntry[],
  },
  close: {
    headline: "Own a building that could use this? We would like to hear about it.",
    action: { label: "Register interest", href: "/register-interest" },
    secondary: { label: "Check your building", href: "/fit-check" },
  },
  /** Under the pre-seed round's action. */
  // Check 24: a link to /register-interest reads exactly "Register interest".
  media: { text: "For media enquiries, use the enquiry form on the Register interest page and we will reply directly.", link: { label: "Register interest", href: "/register-interest" } },
};
