// Notes: a small set of evergreen explainers (/notes and /notes/[slug]). The bar is that every sentence
// can be defended. Every figure is a stat of src/content/stats.ts, rendered from its id (a `{ stat }` run,
// its detail set apart as a cited summary, or `v()` in an answer), never retyped, rounded or prefaced with "around"; the
// note's text itself holds no digits. Anything about Lienry is design intent: it is at concept stage and
// nothing is in service. No savings, results, approvals or customers. Australian spelling.

import type { FaqItem } from "@/components/sections/Faq";
import type { HoldBands } from "@/components/blocks/holdLines";
import { australiaStats, solarStats, type Stat } from "@/content/stats";
import { faqItems } from "@/content/faq";
import { calculatorCopy } from "@/content/calculator";

const allStats: readonly Stat[] = [...solarStats, ...australiaStats];

/** The stat named by `id`. Throws on an id that is not in stats.ts, so a removed stat fails the build. */
export function statById(id: string): Stat {
  const stat = allStats.find((s) => s.id === id);
  if (!stat) throw new Error(`notes: no stat "${id}" in src/content/stats.ts.`);
  return stat;
}

/** A stat's value as it stands in stats.ts, for plain-text answers. */
const v = (id: string) => statById(id).value;
/** A stat's label, exactly as stats.ts has it, for a figure written into an answer with its own words. */
const l = (id: string) => statById(id).label;

/** A run of text: plain words, a cited figure (its stat's value, then the index of its Sources entry),
 *  a stat's own label, or a link into the site. */
export type Run = string | { stat: string } | { label: string } | { href: string; text: string };
export type Text = string | readonly Run[];

export type NoteBlock =
  | { kind: "p"; text: Text }
  | { kind: "list"; items: readonly Text[] }
  /** A stat's detail, set apart as a cited summary (stats.ts's words, not the source's), with its index. */
  | { kind: "quote"; stat: string }
  /** Key figures: each stat's value in the serif, its label and its source. */
  | { kind: "figures"; stats: readonly string[] }
  /** The ten years of the calculator's sum, drawn as bars the reader can steepen (the method, never a figure). */
  | { kind: "years" }
  /** `as: "steps"`: a table of a step and what it does, set as drawn steps instead of rows. */
  | { kind: "table"; as?: "steps"; caption: string; head: readonly string[]; rows: readonly (readonly Text[])[]; source: Text };

export type NoteSection = { id: string; title: string; blocks: readonly NoteBlock[] };

/** A note's one picture, on its card and at its head: a still, with its crop on a tall card, on the lead card
 *  and in the head's square, or a coded drawing where no still truly fits. */
export type NoteCard = { picture: { id: string; position?: string; lead?: string; square?: string } } | { drawing: "years" };

export type Note = {
  slug: string;
  /** The h1, a question where it can be. pageTitles in src/lib/site.ts carries it as the tab title. */
  title: string;
  /** The lines the h1, the standfirst and the meta line under them hold on phones, by width band
   *  (holdLines): the most the web fonts or a phone's fallbacks wrap each to in that band. The meta line's
   *  depend on its dates, so they are measured again when a note is reviewed. */
  phoneLines: { title: HoldBands; standfirst: HoldBands; meta: HoldBands };
  standfirst: string;
  /** The meta description and the card's line. */
  summary: string;
  topic: "Solar" | "Homes" | "Costs" | "Platform";
  /** ISO dates: when it was published, and when it was last checked against its sources and the site. */
  published: string;
  reviewed: string;
  inShort: readonly { lead: string; text: Text }[];
  sections: readonly NoteSection[];
  faq: readonly FaqItem[];
  unknowns: readonly Text[];
  /** The Lienry pages the note draws its design intent from. */
  onSite: readonly { href: string; label: string }[];
  /** The tool its ask row leads to. */
  ask: "fit-check" | "calculator";
  /** The one page its small card under the contents leads to, where that is not the ask's own tool. */
  aside?: "solar";
  card: NoteCard;
};

const faqById = (id: string): FaqItem => {
  const item = faqItems.find((q) => q.id === id);
  if (!item) throw new Error(`notes: no FAQ "${id}" in src/content/faq.ts.`);
  return item;
};

export const notes: readonly Note[] = [
  {
    slug: "what-dust-costs-solar",
    title: "What does dust cost a solar farm?",
    phoneLines: { title: { 509: 2, 768: 1 }, standfirst: { 387: 5, 514: 4, 768: 3 }, meta: { 397: 3, 643: 2 } },
    standfirst:
      "Three studies put a figure on what dirt on panels costs. They measure different things in different places, and none of them can tell you what dust costs one particular site.",
    summary: "Three studies of soiling, what each one found, and what none of them can say about one site.",
    topic: "Solar",
    published: "2026-12-09",
    reviewed: "2026-12-09",
    inShort: [
      {
        lead: "What each study found",
        text: [
          "An IEA PVPS fact sheet gives an average global energy loss to soiling of ",
          { stat: "iea-soiling" },
          ". UNSW modelling found reductions of ",
          { stat: "unsw-soiling" },
          " at most operational Australian solar farms. A study in Joule found ",
          { stat: "joule-soiling" },
          " ",
          { label: "joule-soiling" },
          ".",
        ],
      },
      { lead: "What they do not tell you", text: "How much any one site loses. None of the three measured your panels, and the Australian figure is modelled from the dust that builds up between rain." },
      { lead: "Where Lienry fits", text: "Its design washes solar glass at the pressure set for it, on the interval the owner chooses. It is at concept stage, so there is no Lienry result to report." },
    ],
    sections: [
      {
        id: "what-is-soiling",
        title: "What is soiling?",
        blocks: [
          {
            kind: "p",
            text: "Soiling is the dust, dirt and other matter that settles on solar panels. It blocks some of the light that would otherwise reach the cells, and less light in means less energy out.",
          },
          {
            kind: "p",
            text: "Rain washes some of it away, so the amount on a panel rises and falls. The Australian study below looked at the dust that builds up between rainfall events.",
          },
        ],
      },
      {
        id: "what-did-each-study-measure",
        title: "What did each study measure?",
        blocks: [
          {
            kind: "p",
            text: "The three figures sit side by side on our solar page, but they are not the same kind of number. Two are shares of energy and one is money; two are global and one is modelled for Australia.",
          },
          {
            kind: "table",
            caption: "Three studies of soiling",
            head: ["Study", "What it reports", "Kind of figure"],
            rows: [
              ["IEA PVPS fact sheet", [{ stat: "iea-soiling" }, " ", { label: "iea-soiling" }], "Share of energy, worldwide average"],
              ["UNSW modelling, Applied Energy", [{ stat: "unsw-soiling" }, " ", { label: "unsw-soiling" }], "Share of energy, modelled for Australian solar farms"],
              ["Ilse et al., Joule", [{ stat: "joule-soiling" }, " ", { label: "joule-soiling" }], "Revenue in euros, worldwide, for a single year"],
            ],
            source: "Each figure is taken from the study in its row, listed at the end of this note; the descriptions beside them are ours.",
          },
          { kind: "p", text: "The International Energy Agency's photovoltaic programme (IEA PVPS) published a fact sheet on soiling losses. In summary, it gives a global average:" },
          { kind: "quote", stat: "iea-soiling" },
          { kind: "p", text: "Researchers at UNSW modelled operational solar farms in Australia and the dust that settles on them between rainfall events. In summary, they found:" },
          { kind: "quote", stat: "unsw-soiling" },
          { kind: "p", text: "A study in the journal Joule estimated what soiling cost solar power worldwide. Its findings, in summary:" },
          { kind: "quote", stat: "joule-soiling" },
        ],
      },
      {
        id: "what-do-the-figures-say-about-one-site",
        title: "What do the figures say about one site?",
        blocks: [
          {
            kind: "p",
            text: "Very little on their own. The fact sheet's figure is an average across the world, so it describes the industry, not any one array. The UNSW figure comes from modelling of the dust that settles between rain. The Joule figure is money lost by the whole industry, not a rate for one site.",
          },
          {
            kind: "p",
            text: "Knowing what dust costs a particular array means measuring that array. This note does not estimate it for any site, and neither do we anywhere else.",
          },
        ],
      },
      {
        id: "where-does-lienry-fit",
        title: "Where does Lienry fit?",
        blocks: [
          {
            kind: "p",
            text: [
              "Lienry's design treats a solar panel as its own material. The drone is designed to set the pressure for solar glass, wash each row in planned passes and clean on the interval the owner chooses, from rooftop arrays to solar farm rows. Which Lienry system would serve a solar farm is not decided. See the design on our ",
              { href: "/solar", text: "solar page" },
              ".",
            ],
          },
          { kind: "p", text: "This is design intent. Lienry is at concept stage, nothing described here is in service, and we have no measured result to share." },
        ],
      },
    ],
    faq: [
      {
        id: "average",
        q: "Is the fact sheet's figure the loss at a typical site?",
        a: `No. The fact sheet gives ${v("iea-soiling")} as an average global energy loss. It describes the industry, not any one array.`,
      },
      {
        id: "australia",
        q: "Is there an Australian figure?",
        a: `Yes. UNSW modelling found energy reductions of ${v("unsw-soiling")} at most operational Australian solar farms, from dust that built up between rainfall events. It is for solar farms, not rooftop panels on homes.`,
      },
      {
        id: "euros",
        q: "Why is one figure in euros?",
        a: `The Joule study estimated ${v("joule-soiling")} ${l("joule-soiling")}. It is money for the whole industry, not a share of one array's output.`,
      },
      {
        id: "lienry-results",
        q: "Has Lienry measured what cleaning recovers?",
        a: "No. Lienry is at concept stage and nothing is in service, so we have no measured result to report.",
      },
    ],
    unknowns: [
      "What dust costs any one site. None of the three studies measured a particular array, and we have not either.",
      "How often a given array would need cleaning. None of these figures answers that for your site.",
      "What Lienry's design would recover. It is at concept stage, nothing is in service, and which system would serve a solar farm is not decided.",
    ],
    onSite: [
      { href: "/solar", label: "Solar panel cleaning" },
      { href: "/platform", label: "How the platform works" },
    ],
    ask: "calculator",
    aside: "solar",
    card: { picture: { id: "p5-solar-farm", position: "50% 72%", lead: "50% 69%", square: "50% 76%" } },
  },
  {
    slug: "rooftop-solar-and-rented-homes",
    title: "Rooftop solar and rented homes: what the two figures say",
    phoneLines: { title: { 486: 3, 768: 2 }, standfirst: { 338: 7, 362: 6, 450: 5, 768: 4 }, meta: { 405: 3, 665: 2 } },
    standfirst:
      "Two official figures describe Australian homes: how many suitable homes have rooftop solar, and how many homes are rented. Here is what each one says, and why they cannot be multiplied together.",
    summary: "What the regulator's rooftop solar figure and the Census renting figure each say, and why they cannot be combined.",
    topic: "Homes",
    published: "2026-12-09",
    reviewed: "2026-12-24",
    inShort: [
      { lead: "What the regulator counts", text: ["The Clean Energy Regulator says ", { stat: "cer-rooftop" }, " suitable Australian homes have rooftop solar."] },
      { lead: "What the Census counts", text: ["The ABS found ", { stat: "abs-renting" }, " of occupied private dwellings in Australia are rented."] },
      { lead: "What they do not tell you", text: "How many rented homes have rooftop solar. The two figures count different things, so they cannot be combined into one." },
      { lead: "Where Lienry fits", text: "We come to the house, wash the windows, the solar panels or the driveway, and send the owner photos and a video. We are pre-launch." },
    ],
    sections: [
      {
        id: "how-common-is-rooftop-solar",
        title: "How common is rooftop solar?",
        blocks: [
          { kind: "p", text: "The Clean Energy Regulator tracks small-scale renewable energy installations, rooftop solar among them. Its announcement reported, in summary:" },
          { kind: "quote", stat: "cer-rooftop" },
          { kind: "p", text: "The share is of suitable homes, not of every home." },
        ],
      },
      {
        id: "how-many-homes-are-rented",
        title: "How many homes are rented?",
        blocks: [
          { kind: "p", text: "The Australian Bureau of Statistics counts how homes are held in the Census. Across all occupied private dwellings, in summary, it found:" },
          { kind: "quote", stat: "abs-renting" },
          {
            kind: "p",
            text: ["So ", { stat: "abs-renting" }, " is a share of occupied private dwellings. It comes from a different source, counted in a different year, to the regulator's figure."],
          },
        ],
      },
      {
        id: "can-the-two-figures-be-combined",
        title: "Can the two figures be combined?",
        blocks: [
          {
            kind: "p",
            text: "No. Multiplying them to estimate how many rented homes have rooftop solar would assume rented homes are as likely to have panels as homes in general, and neither source says so. One figure counts suitable homes and the other counts occupied dwellings, in different years.",
          },
          { kind: "figures", stats: ["cer-rooftop", "abs-renting"] },
          {
            kind: "p",
            text: "What they do show is that both are common: rooftop solar on suitable homes, and renting. Neither tells you who looks after the panels on a rented home, and this note does not cover who is responsible for exterior cleaning on one.",
          },
        ],
      },
      {
        id: "where-does-lienry-fit",
        title: "Where does Lienry fit?",
        blocks: [
          {
            kind: "p",
            text: "We come to the house with the drone, the hose and the pump on a trailer. The owner tells us which areas to clean, such as the driveway, the solar panels or the windows. We fly the clean ourselves, stay until it is done and take everything away with us.",
          },
          {
            kind: "p",
            text: [
              "For a rental, that means an owner can have the exterior cleaned between tenants and see it in photos and a video, from nearby or from overseas. This is design intent: Lienry is pre-launch and nothing is in service. See ",
              { href: "/homes-and-rentals", text: "how it works for homes and rentals" },
              ".",
            ],
          },
        ],
      },
    ],
    faq: [
      {
        id: "rentals-with-solar",
        q: "How many rented homes have rooftop solar?",
        a: "Neither figure says. The regulator counts suitable homes with rooftop solar and the Census counts rented dwellings, so they cannot be combined into one number.",
      },
      {
        id: "rented-share",
        q: "What share of homes is rented?",
        a: `The ABS Census found ${v("abs-renting")} of occupied private dwellings in Australia are rented.`,
      },
      {
        id: "home-clean",
        q: "What would Lienry clean on a home?",
        a: "The drone is designed for five kinds of exterior: glass, solar panels, walls, roofing and driveways, each at the pressure set for it. Lienry is pre-launch, and nothing is in service.",
      },
    ],
    unknowns: [
      "How many rented homes in Australia have rooftop solar. The two figures here cannot answer it.",
      "How often the panels on rented homes are cleaned now. We have not found a source that measures it, so we do not guess.",
      "When we will take bookings for homes, and what a clean will cost. Both are still being finalised.",
    ],
    onSite: [
      { href: "/homes-and-rentals", label: "Exterior cleaning for homes and rentals" },
      { href: "/platform#systems", label: "The two ways we clean" },
    ],
    ask: "fit-check",
    card: { picture: { id: "p4-rental", position: "50% 6%", square: "50% 8%" } },
  },
  {
    slug: "cleaning-costs-over-ten-years",
    title: "What does exterior cleaning add up to over ten years?",
    phoneLines: { title: { 422: 3, 768: 2 }, standfirst: { 336: 6, 396: 5, 514: 4, 768: 3 }, meta: { 405: 3, 656: 2 } },
    standfirst:
      "Our cost calculator adds up what you pay for outsourced exterior cleaning over five and ten years, from your own figures. Here is how the sum works, and what it leaves out.",
    summary: "How the cost calculator adds up five and ten years of what you pay now, and what the sum leaves out.",
    topic: "Costs",
    published: "2026-12-09",
    reviewed: "2026-12-24",
    inShort: [
      { lead: "What it adds up", text: "What you pay now as year one, then each later year raised by the yearly increase you enter, totalled over five and ten years." },
      { lead: "What it uses", text: "Only the figures you enter, rounded to whole dollars. Nothing you type leaves the page." },
      { lead: "What it leaves out", text: "Anything you do not enter, and any Lienry figure: pricing is still being finalised." },
      { lead: "Where Lienry fits", text: "Nowhere in the sum. The calculator adds up your current spending only and makes no comparison." },
    ],
    sections: [
      {
        id: "how-is-the-total-worked-out",
        title: "How is the total worked out?",
        blocks: [
          {
            kind: "p",
            text: "Year one is what you pay now. Each later year is the year before, raised by the yearly increase you enter. The five-year total adds up the first five years, and the ten-year total carries the same sum on to ten. With no increase, the ten-year total is ten times what you pay now.",
          },
          {
            kind: "table",
            caption: "How each result is worked out",
            head: ["Result", "How it is worked out"],
            rows: [
              [calculatorCopy.outputs.five, calculatorCopy.listing.results.five],
              [calculatorCopy.outputs.ten, calculatorCopy.listing.results.ten],
              [calculatorCopy.outputs.perArea, calculatorCopy.listing.results.perArea],
            ],
            source: ["In the calculator's own words, from the ", { href: "/calculator", text: "cost calculator" }, "."],
          },
        ],
      },
      {
        id: "why-does-the-yearly-increase-matter",
        title: "Why does the yearly increase matter?",
        blocks: [
          {
            kind: "p",
            text: "Because each year's increase applies to the year before, not to year one. The later years carry more of the total than the early ones, and the gap grows the longer the sum runs. The calculator starts the increase at zero and leaves the estimate to you.",
          },
          { kind: "years" },
        ],
      },
      {
        id: "what-does-the-sum-leave-out",
        title: "What does the sum leave out?",
        blocks: [
          {
            kind: "list",
            items: [
              "Anything you do not enter. If part of what you pay is billed on its own, add it to your yearly figure, or the totals will leave it out.",
              "Costs that are not a cleaning bill, such as the time spent booking a crew and arranging access. The calculator has no field for them.",
              ["For solar panels, any energy lost to dust between cleans. The calculator adds up money you pay, not output; the note on ", { href: "/notes/what-dust-costs-solar", text: "what dust costs a solar farm" }, " covers what is known."],
              "Any Lienry figure. Pricing is still being finalised, so the calculator makes no comparison.",
            ],
          },
        ],
      },
      {
        id: "where-does-lienry-fit",
        title: "Where does Lienry fit?",
        blocks: [
          {
            kind: "p",
            text: [
              "On a tower, Lienry is designed as a resident system: a drone that lives in a dock on the roof and cleans when its re-scan says so. At a house, we bring the drone on a trailer and fly the clean ourselves. Whether that suits a building is a separate question from what the building spends now, and the ",
              { href: "/fit-check", text: "fit check" },
              " is the place to start. This is design intent: Lienry is at concept stage and nothing is in service.",
            ],
          },
        ],
      },
    ],
    faq: [
      {
        id: "inputs",
        q: "Which figures does the sum use?",
        a: "Only what you enter: what you pay each year, a yearly increase if you choose one, and the facade or panel area for the figure per square metre.",
      },
      {
        id: "no-increase",
        q: "What if I leave the yearly increase empty?",
        a: "The calculator treats it as no increase, so every year matches year one and the totals are five and ten years of what you pay now.",
      },
      {
        id: "rounding",
        q: "Is the result exact?",
        a: "It is rounded to whole dollars. Below fifty cents a square metre, the figure per square metre reads as under one dollar rather than nothing.",
      },
      {
        id: "lienry-cost",
        q: "Does it show what Lienry would cost?",
        a: "No. Pricing is still being finalised, and we are not publishing it before the pilot program. The calculator adds up your current spending only.",
      },
    ],
    unknowns: [
      "What your cleaning will cost in later years. The yearly increase is your own estimate, not a forecast.",
      "What a Lienry system will cost. Pricing is still being finalised.",
      "Anything the calculator has no field for, such as the time spent arranging cleans on your side.",
    ],
    onSite: [
      { href: "/calculator", label: "What outsourced cleaning costs" },
      { href: "/fit-check", label: "Is your building a fit?" },
    ],
    ask: "calculator",
    card: { drawing: "years" },
  },
  {
    slug: "how-a-lienry-clean-runs",
    title: "How is a Lienry clean meant to run?",
    phoneLines: { title: { 555: 2, 768: 1 }, standfirst: { 330: 8, 365: 7, 433: 6, 541: 5, 768: 4 }, meta: { 405: 3, 674: 2 } },
    standfirst:
      "Every Lienry clean is designed to follow the same steps: scan, plan, clean, check and report. On a tower the drone works from a dock on the roof. At a house we bring it on a trailer. This is design intent, and several parts are still being finalised.",
    summary: "Scan, plan, clean, check and report: how a Lienry clean is designed to run, and what is still undecided.",
    topic: "Platform",
    published: "2026-12-09",
    reviewed: "2026-12-24",
    inShort: [
      { lead: "Before the first clean", text: "The drone maps the building's structure and dimensions, and the scan becomes a model in the software." },
      { lead: "During a clean", text: "On a tower, water and power come through the tether from the dock. At a house, water comes up a hose from our trailer. Either way, nobody works at height." },
      { lead: "After it", text: "A re-scan shades where debris has built up, and the software records what was cleaned and when the next clean is due." },
      { lead: "Still undecided", text: "Fail-safes, weather limits and water use per clean are still being finalised." },
    ],
    sections: [
      {
        id: "what-are-the-steps",
        title: "What are the steps?",
        blocks: [
          { kind: "p", text: "Five steps, in the same order every time, all planned on a model of the building. Each is design intent." },
          {
            kind: "table",
            as: "steps",
            caption: "A Lienry clean, as designed",
            head: ["Step", "What it is designed to do"],
            rows: [
              ["Scan", "Map the building's structure and dimensions before the first clean."],
              ["Plan", "Set the surface, the pressure and the route for each zone."],
              ["Clean", "Wash with water from the tether or the hose, with nobody at height."],
              ["Check", "Look again: a re-scan shades where debris has built up."],
              ["Report", "Return to the dock or the trailer, with what was cleaned on record."],
            ],
            source: ["From our ", { href: "/#how", text: "steps of a clean" }, " and the ", { href: "/platform", text: "platform page" }, "."],
          },
        ],
      },
      {
        id: "what-happens-before-the-first-clean",
        title: "What happens before the first clean?",
        blocks: [
          {
            kind: "p",
            text: "The drone scans the building first, mapping its structure and dimensions. The scan becomes a model of the building in Lienry's software, and every later clean is planned on that model.",
          },
        ],
      },
      {
        id: "how-is-each-clean-planned-and-run",
        title: "How is each clean planned and run?",
        blocks: [
          {
            kind: "p",
            text: "Every zone of the building gets its own plan: the surface, the pressure and the route. The design covers five kinds of exterior: glass, solar panels, walls such as render, roofing and, at homes, driveways. The drone is designed to set its pressure for each material before it washes.",
          },
          {
            kind: "p",
            text: "On a tower it washes on a tether from its dock, which keeps water and power connected for the whole clean, with two passes per floor. At a house it washes on a hose from the pump on our trailer and runs on batteries, and we fly it ourselves. Either way, nobody goes up on a rope or a lift. The drone is designed with an obstacle camera and onboard surface checks on every pass; its fail-safes are still being finalised.",
          },
        ],
      },
      {
        id: "how-does-it-know-the-clean-worked",
        title: "How does it know the clean worked?",
        blocks: [
          {
            kind: "p",
            text: "It looks again. A re-scan shades where debris has built up, so what is left shows on the model. On a tower the drone then returns to its dock, and the desktop software keeps the record: what was cleaned, when, and when the next clean is due. At a house it lands beside the trailer, we pack up, and we send the owner photos and a video.",
          },
        ],
      },
      {
        id: "when-does-it-clean-again",
        title: "When does it clean again?",
        blocks: [
          {
            kind: "list",
            items: [
              "On commercial buildings, the design is a re-scan every two days, which the owner can change, and a clean when the scan says so.",
              "At a house, when the owner asks: a one-off clean, or regular visits.",
              "On solar panels, on the interval the owner chooses.",
            ],
          },
          {
            kind: "p",
            text: ["The ", { href: "/platform", text: "platform page" }, " shows each part, and both ways we clean."],
          },
        ],
      },
    ],
    faq: [
      {
        id: "on-site",
        q: "Does anyone need to be on site for a clean?",
        a: "On a tower, not as designed: the drone lives in its dock and works on a tether, and a clean is started from the software or by the re-scan. At a house we are there for the whole clean, and the owner does not need to be. What each site will need before that is still being finalised.",
      },
      {
        id: "how-often",
        q: "How often does it re-scan?",
        a: "On commercial buildings the design is a re-scan every two days, which you can change, with a clean when the scan says so.",
      },
      faqById("safety"),
      faqById("weather-both"),
    ],
    unknowns: [
      "The fail-safes. The tether, the obstacle camera, the surface checks and the dock are part of the design; the fail-safes behind them are still being finalised.",
      "Its weather limits, and how much water a clean uses.",
      "What a roof needs to take the dock, and what each site will need before its first clean.",
      "The water and power we need at a house, and the pilot program's dates and terms.",
    ],
    onSite: [
      { href: "/#how", label: "How a clean works" },
      { href: "/platform", label: "How the platform works" },
    ],
    ask: "fit-check",
    card: { picture: { id: "p1-tower", position: "50% 26%", lead: "50% 24%", square: "50% 22%" } },
  },
];

export const noteHref = (n: Note) => `/notes/${n.slug}`;

export const noteBySlug = (slug: string) => notes.find((n) => n.slug === slug);

/** The other notes, never the one being read: those sharing its topic first, then the newest. */
export function otherNotes(current: Note): Note[] {
  return notes
    .filter((n) => n.slug !== current.slug)
    .map((n, i) => ({ n, i }))
    .sort((a, b) => Number(b.n.topic === current.topic) - Number(a.n.topic === current.topic) || b.n.published.localeCompare(a.n.published) || a.i - b.i)
    .map(({ n }) => n);
}

/** Every stat a note cites, in the order it first appears (In short, the sections, the unknowns): the
 *  order of its Sources list, whose positions are the figures' indices. */
export function citedStats(note: Note): Stat[] {
  const ids: string[] = [];
  const add = (id: string) => {
    if (!ids.includes(id)) ids.push(id);
  };
  const walk = (t: Text) => {
    if (typeof t === "string") return;
    for (const r of t) {
      if (typeof r === "object" && "stat" in r) add(r.stat);
      if (typeof r === "object" && "label" in r) add(r.label);
    }
  };
  note.inShort.forEach((b) => walk(b.text));
  for (const s of note.sections) {
    for (const b of s.blocks) {
      if (b.kind === "p") walk(b.text);
      else if (b.kind === "list") b.items.forEach(walk);
      else if (b.kind === "quote") add(b.stat);
      else if (b.kind === "figures") b.stats.forEach(add);
      else if (b.kind === "table") b.rows.forEach((row) => row.forEach(walk));
    }
  }
  note.unknowns.forEach(walk);
  return ids.map(statById);
}

/** "9 December 2026", for the meta line. */
export function noteDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat("en-AU", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(y, m - 1, d)));
}

/** The index page's words. */
export const notesIndex = {
  headline: "Notes on drones, dust and upkeep",
  lead: "Short explainers on exterior cleaning, solar soiling and how Lienry's system is designed to work. Every figure is taken from the source its note lists, the words around it are ours, and everything about Lienry is design intent: it is at concept stage and nothing is in service.",
  more: "More notes",
  action: "Read the note",
  close: {
    headline: "Talk your building through with us",
    action: { label: "Register interest", href: "/register-interest" },
    secondary: { label: "Check your building", href: "/fit-check" },
  },
};
