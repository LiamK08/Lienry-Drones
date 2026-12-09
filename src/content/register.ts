// /register-interest copy. Conventions shared with every content module.

export const registerPage = {
  eyebrow: "Register interest",
  headline: "Tell us about your property",
  emphasis: "your property",
  lead: "Homes, commercial buildings, rentals or investment. Lienry is pre-launch, and every enquiry gets a personal reply.",
  checks: ["Commercial buildings under 70 metres: a pilot in Sydney is being prepared", "Homes and rentals: the home system and its app", "Investors: we are raising a pre-seed round"],
  /** The left card: one tab per enquirer type (keys match enquiryTypes), each with Lienry's own line
   *  about what a reply covers and a link into the page that describes it. No customers or quotes. */
  types: {
    label: "Who is asking",
    items: {
      homeowner: {
        tab: "Homeowners",
        line: "Tell us about your house. We reply ourselves with what the home system is designed to clean, and keep you posted as it takes shape.",
        link: { label: "The home system", href: "/homes-and-rentals" },
      },
      landlord: {
        tab: "Landlords",
        line: "Own rentals, nearby or from overseas? We explain how the dock and the app are designed to clean a property between tenants with nobody on site.",
        link: { label: "Homes and rentals", href: "/homes-and-rentals" },
      },
      commercial: {
        tab: "Commercial",
        line: "We are preparing a pilot with a small number of commercial buildings under 70 metres in Sydney. If yours could be one, we set up a conversation.",
        link: { label: "The commercial system", href: "/commercial" },
      },
      investor: {
        tab: "Investors",
        line: "We are raising a pre-seed round to build the system and run the Sydney pilot. Liam, our founder, replies to investor enquiries himself.",
        link: { label: "About the company", href: "/company" },
      },
    },
  },
  next: {
    title: "What happens next",
    steps: [
      { n: "1", text: "We read every enquiry ourselves." },
      { n: "2", text: "We reply with what we can say about your property today." },
      { n: "3", text: "If it suits the pilot, we set up a conversation." },
    ],
  },
  // The form card's switch (EnquiryModes): the enquiry form, or the booking card. ?mode=call, or the
  // close's own #book, opens it on the call.
  modes: { label: "How to get in touch", write: "Write to us", call: "Book a call" },
  // The booking card's status line here: the first open time, worked out from the card's own calendar.
  nextOpen: "Next open time",
  // Under the band: three cards on what an enquiry covers (ExpectCards). Each line is copy the site
  // already says (the fit check's first questions; the plan's build stage and the story's "none of it is
  // in service yet"); the night card is what happens next, moved here from the enquirer card. Each still
  // is used once on the page, with its alt from the home page.
  expect: {
    headline: "What to expect when you get in touch",
    building: {
      title: "About your building",
      line: "Its height, a spot for the dock, and water and power close to it: the fit check's first questions.",
      image: { id: "p1-tower", alt: "The Lienry drone mid-clean on a glass office building, its tether rising to the roof", position: "50% 30%" },
    },
    system: {
      title: "See the system",
      line: "The drone, its dock, the tether and the software, as designed. None of it is in service yet.",
      image: { id: "s1-dock", alt: "The Lienry dock shut on a wet roof terrace, the drone parked inside behind its lit front", position: "50% 55%" },
      chip: "Software preview",
    },
  },
  // The enquiry questions on the night band (faq.ts, set "enquiry"); the payoff in the night's pale glass blue.
  faq: { headline: "Questions before you get in touch", emphasis: "before you get in touch" },
  // The close: back up to the form card on its call (#book), or on to the fit check.
  close: {
    headline: "Rather talk it through? Pick a time for a call.",
    action: { label: "Book a call", href: "#book" },
    secondary: { label: "Check your building", href: "/fit-check" },
  },
  success: {
    headline: "Thanks, we have your details.",
    body: "We will be in touch as the pilot program takes shape. If you asked about the pre-seed round, Liam will reply directly.",
  },
};
