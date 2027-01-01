// /register-interest copy. Conventions shared with every content module.

export const registerPage = {
  eyebrow: "Register interest",
  headline: "Tell us about your property",
  emphasis: "your property",
  lead: "Homes, apartment blocks, rentals or investment. Lienry is pre-launch, and every enquiry gets a personal reply.",
  // Under the lead, before the company's address as a link.
  email: "Prefer email?",
  /** The left side's answer to each choice (keys match enquiryTypes): the still that fills the first screen,
   *  Lienry's own line about what a reply covers, and a link into the page that describes it. No customers or
   *  quotes. `position` and `zoom` crop the still from 1024, the `Sm` pair the strip below it (the drone
   *  stands clear of the cards over the picture); `lift` brightens a dim one. */
  types: {
    homeowner: {
      line: "Tell us about your house. We reply ourselves with what the drone is designed to clean, and keep you posted as we get ready for our first cleans.",
      link: { label: "Homes and rentals", href: "/homes-and-rentals" },
      image: { id: "ho1-homes-hero", alt: "The Lienry drone washing the glass doors of a white gabled house, its hose trailing along the terrace", position: "20% 100%", zoom: 1.25, positionSm: "46% 100%", zoomSm: 1.4, lift: 1.25 },
    },
    landlord: {
      line: "Own rentals, nearby or from overseas? Tell us which areas need a wash between tenants. We bring everything, and send you the photos and video after.",
      link: { label: "Homes and rentals", href: "/homes-and-rentals" },
      image: { id: "p4-rental", alt: "The Lienry drone washing the rooftop solar panels of a brick terrace", position: "0% 13%", zoom: 1.15, positionSm: "54% 7%", zoomSm: 1.3, lift: 1.08 },
    },
    commercial: {
      line: "We are getting ready for our first apartment blocks in Sydney, under 30 metres tall. Tell us about yours, and we will say what a clean would take.",
      link: { label: "Apartment blocks", href: "/commercial" },
      image: { id: "p2-apartments", alt: "The Lienry drone washing the rendered front of an apartment building", position: "0% 26%", zoom: 1.1, positionSm: "60% 27%", zoomSm: 1.15, lift: 1.12 },
    },
    investor: {
      line: "We are raising a pre-seed round to build the system and start cleaning in Sydney. Our founder personally replies to investor enquiries.",
      link: { label: "About the company", href: "/company" },
      image: { id: "m1-drone-master", alt: "The Lienry drone close up at a glass wall, washing it", position: "0% 30%", zoom: 1.1, positionSm: "55% 30%", zoomSm: 1.1, lift: 1.08 },
    },
  },
  next: {
    title: "What happens next",
    steps: [
      { n: "1", text: "We read every enquiry ourselves." },
      { n: "2", text: "We reply with what we can say about your property today." },
      { n: "3", text: "If it looks like a fit, we talk about when we could come to you." },
    ],
  },
  // The form card's switch (EnquiryModes): the enquiry form, or the booking card. ?mode=call or #book opens it
  // on the calendar.
  modes: { label: "How to get in touch", write: "Send a message", call: "Book a demo" },
  // The booking card's status line here: the first open time, worked out from the card's own calendar.
  nextOpen: "Next open",
  // Under the band: three cards on what an enquiry covers, under one run line (ExpectCards), each opening on
  // a line drawing. Each line is copy the site already says (the fit check's first questions; the plan's build
  // stage and the story's "none of it is in service yet"); the last card is what happens next.
  expect: {
    headline: "What to expect when you get in touch",
    building: { title: "About your building", line: "Its height, room for our trailer, and water and power close to it: the fit check's first questions.", link: { label: "Check your building", href: "/fit-check" } },
    system: { title: "See the system", line: "The drone, our trailer, the hose and the software, as designed. None of it is in service yet.", link: { label: "See the platform", href: "/platform" } },
  },
  // The enquiry questions on the night band (faq.ts, set "enquiry"); the payoff in the night's pale glass blue.
  faq: { headline: "Questions before you get in touch", emphasis: "before you get in touch" },
  // The close: back to the booking page, or on to the fit check.
  close: {
    headline: "Rather talk it through? Pick a time for a demo.",
    action: { label: "Book a demo", href: "/demo" },
    secondary: { label: "Check your building", href: "/fit-check" },
  },
  success: {
    headline: "Thanks, we have your details.",
    body: "We read every message ourselves and reply to you personally. If you asked about the pre-seed round, our founder will reply directly.",
  },
};
