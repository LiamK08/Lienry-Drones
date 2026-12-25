// /register-interest copy. Conventions shared with every content module.

export const registerPage = {
  eyebrow: "Register interest",
  headline: "Tell us about your property",
  emphasis: "your property",
  lead: "Homes, commercial buildings, rentals or investment. Lienry is pre-launch, and every enquiry gets a personal reply.",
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
      line: "We are preparing a pilot with a small number of commercial buildings under 70 metres in Sydney. If yours could be one, we set up a conversation.",
      link: { label: "Apartments and offices", href: "/commercial" },
      image: { id: "p1-tower", alt: "The Lienry drone mid-clean on a glass office building, its tether rising to the roof", position: "0% 21%", zoom: 1.1, positionSm: "72% 17%", zoomSm: 1.15, lift: 1 },
    },
    investor: {
      line: "We are raising a pre-seed round to build the system and run the Sydney pilot. Our founder personally replies to investor enquiries.",
      link: { label: "About the company", href: "/company" },
      image: { id: "c1-commercial-hero", alt: "The Lienry dock open on a rooftop deck in low sun, the drone lifting off above it on its tether", position: "0% 0%", zoom: 1.3, positionSm: "50% 0%", zoomSm: 1.25, lift: 1.15 },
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
  nextOpen: "Next open",
  // Under the band: three cards on what an enquiry covers, under one run line (ExpectCards), each opening on
  // a line drawing. Each line is copy the site already says (the fit check's first questions; the plan's build
  // stage and the story's "none of it is in service yet"); the last card is what happens next.
  expect: {
    headline: "What to expect when you get in touch",
    building: { title: "About your building", line: "Its height, a spot for a dock or our trailer, and water and power close to it: the fit check's first questions.", link: { label: "Check your building", href: "/fit-check" } },
    system: { title: "See the system", line: "The drone, its dock, our trailer and the software, as designed. None of it is in service yet.", link: { label: "See the platform", href: "/platform" } },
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
    body: "We will be in touch as the pilot program takes shape. If you asked about the pre-seed round, our founder will reply directly.",
  },
};
