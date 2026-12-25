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

export type FaqId = "surfaces" | "height" | "safety" | "home-safety" | "bring" | "home" | "after" | "site" | "weather" | "weather-visit" | "weather-both" | "water" | "roof" | "approvals" | "pilot" | "cost" | "score" | "result" | "calc-how" | "calc-data" | EnquiryFaqId | FitCheckFaqId;

// r2-company (9 December 2026): the enquiry page's questions (/register-interest, on its night band).
type EnquiryFaqId = "enquiry-who" | "enquiry-ready" | "enquiry-booked" | "enquiry-details" | "enquiry-service";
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
    a: "The commercial system is designed for buildings under 70 metres:",
    points: [
      { label: "Where it lives", text: "a weatherproof dock on the roof" },
      { label: "How it reaches the facade", text: "on a tether fed from above, so it never carries water" },
      { label: "How often it looks", text: "a re-scan every two days, which you can change" },
    ],
  },
  {
    id: "safety",
    q: "How is it kept safe?",
    a: "It is designed so nobody works at height:",
    points: [
      { label: "Tether", text: "water and power stay connected, so nothing is carried" },
      { label: "Obstacle camera", text: "avoidance built into the drone" },
      { label: "Surface checks", text: "onboard, on every pass" },
      { label: "Weatherproof dock", text: "shelter between cleans" },
    ],
    after: "Fail-safes are still being finalised.",
  },
  // At homes, rentals and solar sites we bring everything and fly the clean (24 December 2026).
  {
    id: "home-safety",
    q: "How is it kept safe?",
    a: "It is designed so nobody works at height:",
    points: [
      { label: "Flown by us", text: "we fly the drone ourselves and stay for the whole clean" },
      { label: "Hose", text: "water comes up from the ground, so no tank is lifted" },
      { label: "Obstacle camera", text: "avoidance built into the drone" },
      { label: "Surface checks", text: "onboard, on every pass" },
    ],
    after: "Fail-safes are still being finalised.",
  },
  {
    id: "bring",
    q: "What do you bring with you?",
    a: "At a house or a solar site, everything the clean needs, on one trailer:",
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
    a: "At a house or a solar site, photos and a video of the clean, with a record of what we washed and when. There is nothing for you to install.",
  },
  { id: "site", q: "What do you need on the day?", a: "Room to park a trailer nearby, and a way to reach the areas you want cleaned. The water and power we need on site are still being finalised, and so is how much water a clean uses. The litres in our software demo are an example." },
  { id: "weather", q: "What happens in bad weather?", a: "Between cleans it shelters in its weatherproof dock. Its weather limits are still being finalised." },
  { id: "weather-visit", q: "What happens in bad weather?", a: "We pick another day. The drone's weather limits are still being finalised." },
  { id: "weather-both", q: "What happens in bad weather?", a: "On a tower the drone waits in its weatherproof dock. At a house or a solar site we pick another day. Its weather limits are still being finalised." },
  { id: "water", q: "How much water does it use?", a: "On the roof system the tether is fed from above. Water use per clean is still being finalised. The litres in our software demo are an example." },
  { id: "roof", q: "Does it need rooftop access?", a: "On commercial buildings it lives in a dock on the roof. What the roof needs is still being finalised." },
  { id: "approvals", q: "What permissions will it need?", a: "We do not claim any approvals. Lienry is at concept stage, and what each site will need is still being finalised." },
  {
    id: "pilot",
    q: "How does the pilot program work?",
    a: "We are preparing a pilot program for commercial buildings under 70 metres:",
    points: [
      { label: "Who it is for", text: "building owners and facilities managers in Sydney" },
      { label: "What runs", text: "the roof dock, its tether and our software" },
      { label: "The first step", text: "a conversation about your building" },
    ],
    after: "Dates and terms are still being finalised.",
    link: { label: "Book a pilot conversation", href: "/register-interest?type=commercial" },
  },
  {
    id: "cost",
    q: "What will it cost?",
    a: "Pricing is still being finalised. We are not publishing prices before the pilot program.",
    link: { label: "Add up what outsourced cleaning costs you now", href: "/calculator" },
  },
  // The two tools explain themselves. Each answer restates the tool's own logic (FitCheck.tsx's weights
  // and capOf; src/lib/calculator.ts) or its own copy, and nothing more.
  {
    id: "score",
    q: "How is the score worked out?",
    a: "Your seven answers make a score out of 100, weighted as the design brief is:",
    points: [
      { label: "The building", text: "height, a place to work from, and water and power count 20 each" },
      { label: "The clean", text: "the other four questions count 10 each" },
      { label: "Yes and Partly", text: "a Yes counts in full and a Partly counts half" },
      { label: "A No on the building", text: "keeps the score under 40, and a Partly there keeps it under 75, because the design needs all three" },
    ],
    after: "It is indicative, from the design brief, and not a site survey.",
  },
  {
    id: "result",
    q: "What happens if I ask for my result?",
    a: "Nothing is sent until you ask. Then your answers and your score come to us with your name and email, and we read every one and reply personally with your result and what a pilot would need.",
  },
  // r2-fitcheck-page: the small print of the retired "Indicative, not a site survey" card lives here now.
  {
    id: "questions",
    q: "Where do the questions come from?",
    a: "From the Lienry design brief. Each one is a thing the design rests on: the building's height, room for a dock or a trailer, water and power nearby, what the outside is made of and what you want from a clean.",
    after: "Lienry is at concept stage and site requirements are still being finalised, so treat the result as the start of a conversation.",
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
      { label: "Height", text: "whether it is under 70 metres tall" },
      { label: "A place to work from", text: "room for a dock on the roof, or a trailer close by" },
      { label: "Water and power", text: "whether they are close to that spot" },
    ],
    after: "The fit check asks them too, among its seven questions from the design brief.",
    link: { label: "Check your building", href: "/fit-check" },
  },
  {
    id: "enquiry-booked",
    q: "Is the call booked when I pick a time?",
    a: "No. The day and time travel with your enquiry, and nothing is booked until we confirm it by email. The times are Sydney time.",
  },
  {
    id: "enquiry-details",
    q: "What happens to my details?",
    a: "We use your details to reply to your enquiry, to keep you informed about the pilot program and the product, and to understand which kinds of properties people are asking about. We do not sell your details and we do not share them with advertisers.",
    link: { label: "Privacy policy", href: "/privacy" },
  },
  {
    id: "enquiry-service",
    q: "Is Lienry in service yet?",
    a: "No. Everything on this site describes the design, and none of it is in service yet. We are raising a pre-seed round to build the system and run a pilot with a small number of commercial buildings under 70 metres in Sydney.",
    link: { label: "About the company", href: "/company" },
  },
];

/** The questions each page shows, in display order. */
export const faqSets = {
  home: ["bring", "home", "after", "safety", "weather-both", "roof", "approvals", "pilot"],
  platform: ["surfaces", "height", "safety", "weather-both", "water", "roof", "bring", "home", "after", "site", "approvals", "pilot", "cost"],
  commercial: ["roof", "safety", "weather", "water", "approvals", "pilot", "cost"],
  homes: ["bring", "home", "weather-visit", "after", "site", "home-safety", "approvals", "cost"],
  solar: ["surfaces", "bring", "weather-visit", "site", "approvals"],
  fitCheck: ["score", "questions", "change", "result", "height", "roof", "surfaces", "pilot"],
  calculator: ["calc-how", "calc-data", "cost", "pilot"],
  // r2-company: /register-interest.
  enquiry: ["enquiry-who", "enquiry-ready", "enquiry-booked", "enquiry-details", "enquiry-service"],
} as const satisfies Record<"home" | "platform" | "commercial" | "homes" | "solar" | "fitCheck" | "calculator" | "enquiry", readonly FaqId[]>;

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
