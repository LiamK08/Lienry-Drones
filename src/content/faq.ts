// The one bank of questions and answers. Every page's FAQ is a set of ids from this bank, so an answer
// reads the same wherever it appears: page packages pick a set, they never edit an answer. Since 26
// October an answer may open with a line, list labelled points and close with a line, as the
// reference's do. Every claim is in docs/SITE-PLAN.md or the site's own content, or is marked "still
// being finalised".
import type { Action } from "@/lib/types";
import type { FaqPoint, FaqSource } from "@/components/sections/Faq";
import { solarStats } from "@/content/stats";

// The one figure an answer cites, rendered from stats.ts with its primary source, never retyped.
const unsw = solarStats.find((s) => s.id === "unsw-soiling")!;

export type FaqId = "surfaces" | "height" | "safety" | "bring" | "home" | "after" | "site" | "weather" | "water" | "roof" | "approvals" | "start" | "cost" | "score" | "result" | "calc-how" | "calc-data" | DemoFaqId | EnquiryFaqId | FitCheckFaqId;

// r2-company (9 December 2026): the enquiry page's questions (/register-interest, on its night band).
type EnquiryFaqId = "enquiry-who" | "enquiry-ready" | "enquiry-booked" | "enquiry-details" | "enquiry-service";
// /demo (31 December 2026): the questions before a booking.
type DemoFaqId = "demo-who" | "demo-free" | "demo-ready" | "demo-change" | "demo-place";
// r2-fitcheck-page (9 December 2026): where the fit check's questions come from, and changing an answer.
type FitCheckFaqId = "questions" | "change";

export type FaqEntry = { id: FaqId; q: string; a: string; points?: readonly FaqPoint[]; after?: string; source?: FaqSource; link?: Action };

export const faqIntro = "Straight answers, including what is still being finalised.";

export const faqItems: readonly FaqEntry[] = [
  {
    id: "surfaces",
    q: "Which surfaces does it clean?",
    a: "Five kinds of exterior, each at the pressure set for it:",
    points: [
      { label: "Glass", text: "facades, windows and roof glazing" },
      { label: "Solar panels", text: "rooftop arrays and solar farm rows, at the pressure set for solar glass" },
      { label: "Walls", text: "render and other wall finishes" },
      { label: "Roofing", text: "metal roofing among them" },
      { label: "Driveways", text: "at homes and rentals, in brick or paving" },
    ],
    // Where an answer rests on a figure, the figure and its label come from src/content/stats.ts
    // (unsw-soiling) and the answer links its primary source, then Lienry's own page on it.
    after: `The drone sets its pressure for each material before it washes. On solar, dust matters: one study found ${unsw.value} ${unsw.label}.`,
    source: { label: unsw.source.split(", doi:")[0], href: unsw.sourceUrl },
    // The cited explainer, not /solar#soiling: the answer also shows on /solar, where that was a jump to itself.
    link: { label: "Read what dust costs a solar farm", href: "/notes/what-dust-costs-solar" },
  },
  {
    id: "height",
    q: "How tall a building can it clean?",
    a: "Buildings under 30 metres tall, about nine floors:",
    points: [
      { label: "Where it starts", text: "on the ground, beside our trailer" },
      { label: "How the water gets there", text: "up a hose from the pump on the trailer, so the drone never lifts a tank" },
      { label: "How it works down", text: "one side at a time from the top, two passes a floor" },
    ],
    after: "If yours is taller, tell us about it all the same.",
  },
  {
    id: "safety",
    q: "How is it kept safe?",
    a: "It is designed so nobody works at height:",
    points: [
      { label: "Flown by us", text: "we fly the drone ourselves and stay for the whole clean" },
      { label: "Hose", text: "water comes up from the ground, so no tank is lifted" },
      { label: "Obstacle camera", text: "avoidance built into the drone" },
      { label: "Surface checks", text: "onboard, on every pass" },
      { label: "Lost signal", text: "the drone is designed to hover, try to reconnect, then land by itself" },
    ],
    after: "Some of its fail-safes are still being finalised.",
  },
  // We come to every property, bring everything and fly the clean ourselves (24 and 31 December 2026).
  {
    id: "bring",
    q: "What do you bring with you?",
    a: "Everything the clean needs, on one trailer:",
    points: [
      { label: "The drone", text: "flown by us" },
      { label: "The hose", text: "on a reel, for water only" },
      { label: "The pump", text: "it feeds the hose at the pressure set" },
      { label: "Spare batteries", text: "the drone runs on batteries" },
    ],
    after: "When we finish we pack up, and all of it leaves with us.",
  },
  {
    id: "home",
    q: "Do I need to be home?",
    a: "No, if we can reach the areas you want cleaned and we have your okay. We stay on site for the whole clean, and send you photos and a video after it.",
  },
  {
    id: "after",
    q: "What do I get after a clean?",
    a: "Photos and a video of the clean, a map of where the dirt was, and a record of what we washed and when. There is nothing for you to install.",
  },
  { id: "site", q: "What do you need on the day?", a: "Room to park a trailer nearby, and a way to reach the areas you want cleaned. The water and power we need on site are still being finalised, and so is how much water a clean uses. The litres in our software demo are an example." },
  { id: "weather", q: "What happens in bad weather?", a: "We pick another day. The drone's weather limits are still being finalised." },
  { id: "water", q: "How much water does it use?", a: "Water comes up the hose from the pump on our trailer. How much a clean uses is still being finalised. The litres in our software demo are an example." },
  { id: "roof", q: "Do you need to go on the roof?", a: "No. The drone lifts off from the ground beside our trailer, and nothing is left on your roof." },
  { id: "approvals", q: "What permissions will it need?", a: "We do not claim any approvals. We are pre-launch, and what each site will need is still being finalised." },
  {
    id: "start",
    q: "When can you clean my property?",
    a: "We are pre-launch and getting ready for our first cleans in Sydney:",
    points: [
      { label: "Who they are for", text: "home owners, landlords and apartment blocks" },
      { label: "The first step", text: "a free 20 minute demo by video or phone" },
      { label: "What you find out", text: "what we could clean, and what we would need on the day" },
    ],
    after: "Dates are still being finalised.",
    link: { label: "Book a demo", href: "/demo" },
  },
  {
    id: "cost",
    q: "What will it cost?",
    a: "Pricing is still being finalised. We are not publishing prices before our first cleans.",
    link: { label: "Add up what outsourced cleaning costs you now", href: "/calculator" },
  },
  // The two tools explain themselves. Each answer restates the tool's own logic (FitCheck.tsx's weights
  // and capOf; src/lib/calculator.ts) or its own copy, and nothing more.
  {
    id: "score",
    q: "How is the score worked out?",
    a: "Your seven answers make a score out of 100, weighted as the design brief is:",
    points: [
      { label: "The building", text: "height, room for our trailer, and water and power count 20 each" },
      { label: "The clean", text: "the other four questions count 10 each" },
      { label: "Yes and Partly", text: "a Yes counts in full and a Partly counts half" },
      { label: "A No on the building", text: "keeps the score under 40, and a Partly there keeps it under 75, because the design needs all three" },
    ],
    after: "It is indicative, from the design brief, and not a site survey.",
  },
  {
    id: "result",
    q: "What happens if I ask for my result?",
    a: "Nothing is sent until you ask. Then your answers and your score come to us with your name and email, and we read every one and reply personally with your result and what a clean would need.",
  },
  // r2-fitcheck-page: the small print of the retired "Indicative, not a site survey" card lives here now.
  {
    id: "questions",
    q: "Where do the questions come from?",
    a: "From the Lienry design brief. Each one is a thing the design rests on: the building's height, room for our trailer, water and power nearby, what the outside is made of and what you want from a clean.",
    after: "We are pre-launch and site requirements are still being finalised, so treat the result as the start of a conversation.",
  },
  {
    id: "change",
    q: "Can I change an answer?",
    a: "Yes. Back returns to the statement before, and once all seven are answered your result lists them, each with its Yes, Partly and No to change in place. The score and the result follow.",
  },
  {
    id: "calc-how",
    q: "How are the totals worked out?",
    a: "Only from the figures you enter, rounded to whole dollars:",
    points: [
      { label: "Year one", text: "what you pay now" },
      { label: "Each later year", text: "the year before, raised by your yearly increase" },
      { label: "Over 5 and 10 years", text: "those years added up" },
      { label: "Per m² each year", text: "one year of your spend over your facade or panel area" },
    ],
    // Further reading (only /calculator shows this question): the note that walks through the same sums.
    link: { label: "Further reading: what cleaning adds up to over ten years", href: "/notes/cleaning-costs-over-ten-years" },
  },
  {
    id: "calc-data",
    q: "Does anything I type leave this page?",
    a: "No. The calculator works in your browser, and it does not send or store your figures.",
  },
  // r2-company (9 December 2026): the enquiry page's questions. Every answer is copy the site already
  // says: register.ts (who replies), the fit check's first three questions, the booking card's note, the
  // privacy policy's "How we use it" and the company story's line on where Lienry stands.
  {
    id: "enquiry-who",
    q: "Who replies to my enquiry?",
    a: "We read every enquiry ourselves, and each one gets a personal reply. Investor enquiries go to our founder.",
  },
  {
    id: "enquiry-ready",
    q: "What should I have ready?",
    a: "If you know them, three things help us say more about your property:",
    points: [
      { label: "Height", text: "whether it is under 30 metres tall, about nine floors" },
      { label: "Room to park", text: "space for our trailer close by" },
      { label: "Water and power", text: "whether they are close to that spot" },
    ],
    after: "The fit check asks them too, among its seven questions from the design brief.",
    link: { label: "Check your building", href: "/fit-check" },
  },
  {
    id: "enquiry-booked",
    q: "Is my demo booked when I pick a time?",
    a: "The page tells you as soon as you press the button. If it says your demo is booked, an email and a calendar invitation are on their way. If it says request sent, we reply by email to confirm the time. The times are Sydney time.",
  },
  {
    id: "demo-who",
    q: "Who will I speak to?",
    a: "One of our founders. We are a small team, and we take these calls ourselves.",
  },
  {
    id: "demo-free",
    q: "Is it free?",
    a: "Yes. There is no cost and no obligation. It takes about 20 minutes.",
  },
  {
    id: "demo-ready",
    q: "Do I need to prepare anything?",
    a: "No. If you can, tell us how many floors your property has and which parts need a clean. A photo of the outside helps too.",
  },
  {
    id: "demo-change",
    q: "Can I change the time?",
    a: "Yes. Reply to the email we send you, and we will move it.",
  },
  {
    id: "demo-place",
    q: "Will you come to my property for the demo?",
    a: "The demo is a video or phone call. If your property looks like a fit, we talk about when we could come to you.",
  },
  {
    id: "enquiry-details",
    q: "What happens to my details?",
    a: "We use your details to reply to your enquiry, to keep you informed about our service, and to understand which kinds of properties people are asking about. We do not sell your details and we do not share them with advertisers.",
    link: { label: "Privacy policy", href: "/privacy" },
  },
  {
    id: "enquiry-service",
    q: "Is Lienry in service yet?",
    a: "No. Everything on this site describes the design, and none of it is in service yet. We are getting ready for our first cleans in Sydney, at homes and apartment blocks.",
    link: { label: "About the company", href: "/company" },
  },
];

/** The questions each page shows, in display order. */
export const faqSets = {
  home: ["bring", "home", "after", "height", "safety", "weather", "start", "cost"],
  platform: ["surfaces", "height", "safety", "bring", "home", "after", "site", "weather", "water", "roof", "approvals", "start", "cost"],
  commercial: ["bring", "height", "roof", "safety", "weather", "after", "approvals", "start", "cost"],
  homes: ["bring", "home", "weather", "after", "site", "safety", "approvals", "cost"],
  solar: ["surfaces", "bring", "weather", "site", "approvals"],
  fitCheck: ["score", "questions", "change", "result", "height", "site", "surfaces", "start"],
  calculator: ["calc-how", "calc-data", "cost", "start"],
  // r2-company: /register-interest.
  demo: ["demo-who", "demo-free", "demo-ready", "demo-place", "enquiry-booked", "demo-change", "enquiry-service"],
  enquiry: ["enquiry-who", "enquiry-ready", "enquiry-booked", "enquiry-details", "enquiry-service"],
} as const satisfies Record<"home" | "platform" | "commercial" | "homes" | "solar" | "fitCheck" | "calculator" | "demo" | "enquiry", readonly FaqId[]>;

/**
 * A page's questions from the bank, in its set's order. Given the page's own path (`here`), an answer
 * drops a link to that page (the cost answer's link on /calculator), so no answer links to where it is.
 */
export const faqFor = (set: keyof typeof faqSets, here?: string): FaqEntry[] =>
  faqSets[set].map((id) => {
    const item = faqItems.find((i) => i.id === id)!;
    return here && item.link?.href === here ? { ...item, link: undefined } : item;
  });

/** The tool pages' link on to the platform's own set of questions. */
export const homeFaqLink = { label: "More questions", href: "/platform#faq" };
