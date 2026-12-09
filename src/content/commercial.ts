// /commercial copy. Conventions shared with every content module. Facts come from docs/SITE-PLAN.md
// only: no price, saving or comparison is claimed (the calculator adds up the visitor's own figures).

import type { HeroCard } from "@/components/blocks/HeroDemoCard";
import { project, zones } from "@/content/software";

const zone = (id: string) => zones.find((z) => z.id === id)!;

export const commercialPage = {
  hero: {
    eyebrow: "Commercial buildings",
    headline: "Window cleaning that lives on the roof. Nobody on a rope.",
    emphasis: "Nobody on a rope.",
    lead: "A weatherproof dock on the roof, a tether fed from above, and desktop software that runs the whole building. Designed for office and apartment buildings under 70 metres.",
    primary: { label: "Book a pilot conversation", href: "/register-interest?type=commercial" },
    secondary: { label: "Check your building", href: "/fit-check" },
    // From 1024 (SplitHero): design facts the rows below state, the page's own hero still, and the
    // three Demo data cards that take turns over it (the plan, the live wash, the record).
    ticks: ["Weatherproof roof dock", "Tether fed from above", "Re-scan every two days, adjustable", "Pressure set for each surface"],
    image: { id: "c1-commercial-hero", alt: "The Lienry dock open on a rooftop deck in low sun, the drone lifting off above it on its tether", position: "50% 50%" },
    place: { side: "start" as const, y: "middle" as const },
    cards: [
      {
        kind: "bars",
        label: "The demo building's wash plan: the water pressure set for three zones, strongest on the curtain wall glass.",
        title: "Pressure by zone",
        sub: "Wash plan",
        rows: ["north", "roof", "shopfront"].map((id) => ({ name: zone(id).name, note: zone(id).pressure, share: parseInt(zone(id).pressure, 10) / 70 })),
        foot: { label: "Last scan", value: `${project.scanAge} ago` },
      },
      {
        kind: "map",
        label: "The live wash on the demo building's north facade: the top rows of panes washed, three shaded for debris, the rest still to wash.",
        title: "Live wash",
        sub: zone("north").name,
        cols: 10,
        cells: "wwwwwwwwww" + "wwwwwwwwww" + "wwwww..d.." + ".d......d.",
        legend: { washed: "Washed", debris: "Debris shaded" },
        foot: { label: "Next zone", value: zone("east").name },
      },
      {
        kind: "rows",
        label: "The demo building's clean history: three zones washed and the next clean due.",
        title: "Clean history",
        sub: project.app,
        rows: ["north", "east", "roof"].map((id) => ({ text: zone(id).name, note: "Washed" })),
        foot: { label: "Next clean", value: project.nextClean },
      },
    ] as [HeroCard, HeroCard, HeroCard],
  },
  strip: { label: "Designed for buildings under 70 metres", items: ["Office towers", "Apartment blocks", "Mixed use", "Strata", "Glass facades", "Rendered walls"] },
  // Each row is a chapter band (tint, white, tint). A row's `panel` is a still Demo-data card over its
  // picture, on the side away from the subject.
  rows: [
    {
      id: "capsule",
      title: "A dock on the roof that keeps the drone ready between cleans",
      paragraphs: [["The drone lives in a ", { text: "weatherproof dock", href: "/platform#dock" }, " on the roof. Its water tether is fed from above, so the drone never carries water and never runs out\u00a0mid-clean."]],
      checks: ["Weatherproof roof dock", "Tether fed from above", "No water carried by the drone", "Back to the dock after every clean"],
      image: { id: "m2-capsule-master", alt: "The Lienry dock open on a roof deck, the drone parked on its landing pad", position: "0% 50%" },
      panel: { id: "between-cleans" as const, corner: "end" as const },
    },
    {
      id: "scan",
      title: "The building is scanned before the first clean, and re-scanned every two days",
      paragraphs: [["The drone ", { text: "maps the building's structure and dimensions", href: "/platform#mapped" }, ", and the scan becomes a model in the desktop software. Every clean is planned on that model."]],
      checks: ["Structure and dimensions mapped first", "Re-scan every two days, adjustable", "Debris shaded where it has built up", "The re-scan decides when to clean"],
      image: { id: "s4-scan", alt: "The Lienry drone on its tether beside the glass face of an office tower, scanning it", position: "50% 40%" },
      panel: { id: "more-often" as const, corner: "end" as const },
    },
    {
      id: "software",
      title: "The whole building, run from the desktop software",
      paragraphs: [
        ["The software ", { text: "sets the water pressure", href: "/platform#surfaces" }, " and where to wash, then follows the clean live on a 3D model of the building. This is a demo building with demo data."],
      ],
      checks: ["A 3D model from the scan", "Pressure set for each surface", "Live wash progress", "What was cleaned, and when"],
      link: { label: "Lienry Desktop", href: "/download" },
    },
  ],
  // The night panel: what is designed in, as four fact tiles (the honest stand-in for badges).
  safety: {
    headline: "Safety designed in from the dock up",
    emphasis: "from the dock up",
    aside: "Designed in, not supervised in.",
    action: { label: "Read about the tether", href: "/platform#tether" },
    tiles: [
      { icon: "tether", title: "Always tethered", text: "Water and power through one line from the dock, for the whole clean." },
      { icon: "camera", title: "Obstacle camera", text: "A camera on the drone watches the surface and what is around it." },
      { icon: "check", title: "Surface checks", text: "The drone checks the surface onboard, on every pass." },
      { icon: "doc", title: "Site permissions", text: "We do not claim any approvals. What each site will need is still being finalised." },
    ],
  },
  close: {
    headline: "A small number of buildings, first. Is yours one of them?",
    emphasis: "Is yours one of them?",
    action: { label: "Book a pilot conversation", href: "/register-interest?type=commercial" },
    secondary: { label: "Check your building", href: "/fit-check" },
  },
};

/**
 * The design-intent figures the home settings cards show (src/content/home.ts systems), with the note
 * they carry. check:rules (check 11) reads this export to accept each figure beside its term and note;
 * any other figure must be a cited stat or demo data.
 */
export const designFacts = {
  note: "Design intent. Concept stage.",
  items: [
    { term: "Building height", value: "<70", unit: "m" },
    { term: "Re-scan interval", value: "2", unit: "days" },
    { term: "People at height", value: "0" },
    { term: "Surface types", value: "5" },
    { term: "Dock", value: "1" },
    { term: "Crews to book", value: "0" },
  ],
};
