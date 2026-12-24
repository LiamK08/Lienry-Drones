// The two tool pages: /fit-check and /calculator. Conventions as in every content module. Each page
// closes on the accent panel (`close`), its main ask and a lighter step on to the other tool; a link to
// /register-interest carries the one label of its ?type= (check 24).

export const fitCheckPage = {
  hero: {
    headline: "See whether your building suits a drone clean",
    emphasis: "a drone clean",
    /** Under the h1, over the check (the card has no title of its own): where the questions come from,
     *  how long they take, and that nothing leaves the page unless asked. */
    lead: "Seven questions from the design brief, for one building. It takes a minute, and nothing is sent unless you ask.",
  },
  /** The way back up to the check from each section under it: the check's anchor and the link's label. */
  back: { to: "check", label: "Start the check" },
  /** Under the check, three sections (r2, 9 December 2026: refresh replaced its three why-cards). First what
   *  the result gives you: five numbered rows, one per part of the result sheet, beside two tilted copies
   *  of an example sheet (tagged as one). It promises no emailed report: a person replies. */
  gives: {
    headline: "What the result gives you",
    emphasis: "gives you",
    lead: "It is worked out on the page from your seven answers, and nothing is sent unless you ask.",
    rows: [
      // In the order they stand on the result, whose example beside them carries the same numbers.
      { id: "zone", title: "Where your building lands", body: "One of three results: Worth a conversation, A likely fit or A strong fit." },
      { id: "score", title: "A score out of 100", body: "Your answers, weighted as the design brief is: a Yes counts in full and a Partly counts half." },
      { id: "points", title: "The points to talk through", body: "Up to three of your answers come back as points worth a conversation: your Nos first, then your Partlys." },
      { id: "answers", title: "Your seven answers", body: "Each statement with its Yes, Partly or No, and each one can be changed in place." },
      { id: "next", title: "A next step", body: "Book a pilot conversation, or send us your result. We read every one and reply personally." },
    ],
    // A made-up set of answers, scored by the check's own sums (74, "A likely fit", two points).
    example: { tag: "Example", answers: { height: "yes", dock: "partly", supply: "yes", surfaces: "yes", regular: "no", "height-work": "yes", photos: "yes" } },
  },
  /** What each question checks: the seven statements one by one, each with what a Yes means and a tag
   *  for the design need it tests (the building's three) or the point it raises when it is not a Yes. */
  checks: {
    headline: "What each question checks",
    body: "Each question is one of the seven things the Lienry design brief rests on. The first three are what the building needs, so they count most. The other four are about the clean.",
    links: [
      { label: "See how it works on a roof and at a house", href: "/platform#systems" },
      { label: "Read how the roof system works", href: "/commercial" },
      { label: "See how nobody works at height", href: "/commercial#safety" },
    ],
    need: "Design need",
    otherwise: "Otherwise",
    /** "{n}": the question's weight, from the check's own sums. */
    weight: "Counts {n} of 100",
    /** One per question id, in the check's order. `need` is set for the building's three. */
    rows: [
      { id: "height", title: "Height", yes: "Yes if the building is under 70 metres tall.", need: "Under 70 metres tall" },
      { id: "dock", title: "A place to work from", yes: "Yes if there is room for a dock on the roof, or for our trailer near the house.", need: "Room for a dock on the roof, or a trailer near the house" },
      { id: "supply", title: "Water and power", yes: "Yes if water and power are close to that spot.", need: "Water and power close to that spot" },
      { id: "surfaces", title: "The exterior", yes: "Yes if most of it is glass, panels, render, roofing or paving." },
      { id: "regular", title: "How often it is cleaned", yes: "Yes if you pay for exterior cleaning at least once a year." },
      { id: "height-work", title: "Work at height", yes: "Yes if you would rather nobody worked at height." },
      { id: "photos", title: "Photos and a video", yes: "Yes if you want photos and a video of every clean." },
    ],
  },
  /** What each result means, before anyone answers: one card per zone of the check (its thresholds at 40
   *  and 75, from home.ts), its range, its verdict and a next step. The bodies follow the verdicts in
   *  home.ts, the middle one without the sheet's "below". The strong fit links on with check 24's label. */
  means: {
    headline: "What each result means",
    lead: "The score sets the result. A No on height, a place to work from, or water and power keeps it under 40, and a Partly there keeps it under 75, because the design needs all three.",
    next: "What to do next",
    cards: [
      {
        zone: "low",
        range: "0 to 39",
        body: "Some of it may not match the design yet. Tell us about the building and we will say what we can.",
        next: "Talk through the points your answers raise, starting with any No.",
        link: { label: "How the score is worked out", href: "#faq-score" },
      },
      {
        zone: "mid",
        range: "40 to 74",
        body: "Most of it matches. The points your answers raise are worth a conversation before a pilot.",
        next: "Check them against what the design needs, then talk them through with us.",
        link: { label: "See what the design needs", href: "/platform#systems" },
      },
      {
        zone: "high",
        range: "75 to 100",
        body: "Your building matches the design closely. Tell us about it and we will be in touch about the pilot.",
        next: "Start the pilot conversation. It covers the rest of the site.",
        link: { label: "Book a pilot conversation", href: "/register-interest?type=commercial" },
      },
    ],
    unsure: "Not sure where yours would land?",
  },
  faq: { headline: "Questions about the fit check" },
  close: {
    headline: "Talk your building through with us",
    action: { label: "Book a pilot conversation", href: "/register-interest?type=commercial" },
    secondary: { label: "Add up what you spend now", href: "/calculator" },
  },
};

export const calculatorPage = {
  hero: {
    headline: "Add up what outsourced cleaning costs you",
    emphasis: "costs you",
    lead: "Enter what you pay each year, then drag the yearly increase.",
  },
  /** The results panel's heading; it also labels the band and the form. */
  head: {
    headline: "Your spend, over five and ten years",
  },
  /** "How it adds up": the chart three ways, then the sum in four steps. The words follow the ten-year note (notes.ts). */
  sum: {
    headline: "How it adds up",
    link: { label: "Read the note on ten years of cleaning", href: "/notes/cleaning-costs-over-ten-years" },
    cards: [
      { id: "now" as const, title: "What you pay now", body: "Year one is the figure you enter. With no increase, every later year matches it." },
      { id: "rise" as const, title: "What a yearly increase does", body: "Each rise applies to the year before, so the later years carry more of the total." },
      { id: "out" as const, title: "What the total leaves out", body: "Anything you do not enter, such as the time spent booking a crew and arranging access." },
    ],
    example: {
      tag: "Example",
      title: "The sum in four steps",
      note: "Round dollar figures, made up to show the steps.",
      steps: [
        { figure: "10,000", text: "Year one is what you pay now." },
        { figure: "11,000", text: "Year two is year one, raised by 10%." },
        { figure: "12,100", text: "Year three is year two, raised by 10%." },
        { figure: "61,051", text: "Years one to five, added together." },
      ],
    },
  },
  faq: { headline: "Questions about the calculator" },
  close: {
    headline: "Next, see whether your building is a fit",
    action: { label: "Check your building", href: "/fit-check" },
    secondary: { label: "Register interest", href: "/register-interest" },
  },
};
