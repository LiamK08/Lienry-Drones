// /homes-and-rentals copy. Conventions shared with every content module: `emphasis` is the trailing
// phrase of its `headline`; images are ImageRef-compatible `{ id, alt, position }` with manifest still
// ids; links are Action-compatible `{ label, href }`. Facts come from docs/SITE-PLAN.md only.

import type { HeroCard } from "@/components/blocks/HeroDemoCard";

export const homesPage = {
  hero: {
    eyebrow: "Homes and rentals",
    headline: "Your property, cleaned from anywhere. Even from overseas.",
    emphasis: "Even from overseas.",
    lead: "A waterproof dock that powers the drone and feeds it water, a drone that knows each material, and an app that starts the clean wherever you are. For houses, townhouses and rentals.",
    primary: { label: "Register interest", href: "/register-interest?type=homeowner" },
    secondary: { label: "Check your property", href: "/fit-check" },
    // From 1024 (SplitHero): design facts the rows below state, the page's own hero still, and the
    // three Demo data cards that take turns over it (the app's clean, from choosing to done; appPanel).
    ticks: ["Waterproof dock", "Power and water through one tether", "Pressure you can adjust", "Started from the app"],
    image: { id: "p4-rental", alt: "The Lienry drone washing the rooftop solar panels of a brick terrace", position: "50% 20%" },
    place: { side: "start" as const, y: "bottom" as const },
    cards: [
      {
        kind: "rows",
        label: "The app on a rental in Sydney: the driveway, the solar panels and the windows chosen, ready to start the clean.",
        title: "Choose what to clean",
        sub: "Rental, Sydney",
        rows: [{ text: "Driveway" }, { text: "Solar panels" }, { text: "Windows" }],
        foot: { button: "Start clean" },
      },
      {
        kind: "rows",
        label: "The clean under way: the driveway complete, the solar panels being cleaned, the windows next.",
        title: "Clean in progress",
        sub: "Rental, Sydney",
        rows: [{ text: "Driveway", note: "Complete" }, { text: "Solar panels", note: "Cleaning" }, { text: "Windows", note: "Next", waiting: true }],
        foot: { label: "Cleaning the solar panels", value: "2 of 3" },
      },
      {
        kind: "rows",
        label: "The clean complete: all three areas done and the drone back in its dock.",
        title: "Clean complete",
        sub: "Rental, Sydney",
        rows: [{ text: "Driveway", note: "Complete" }, { text: "Solar panels", note: "Complete" }, { text: "Windows", note: "Complete" }],
        foot: { label: "Drone", value: "Back in the dock" },
      },
    ] as [HeroCard, HeroCard, HeroCard],
  },
  // The widest render, edge to edge under the hero (WideStill), closing on what the system is designed for.
  strip: {
    label: "Designed for the exterior of a home",
    items: ["Windows", "Solar panels", "Rendered walls", "Roofing", "Driveways", "Rentals"],
    image: { id: "ho1-homes-hero", alt: "The Lienry drone washing the glass doors of a white gabled house, its tether trailing to the terrace", position: "50% 50%" },
  },
  // Each row is a band of its own (FeatureRows). A picture is brought in on its subject by `position` and
  // `zoom` (GlassScene), with a coded Demo data card on the glass, on the side away from the drone.
  rows: [
    {
      id: "pod",
      title: "Power and water, by the garden tap",
      paragraphs: [["The dock sits beside the house and does the carrying. It feeds the drone through one ", { text: "tether", href: "/platform#tether" }, " for the whole clean, then takes it back in and shelters it until the next one."]],
      checks: ["Nothing to fill, nothing to recharge", "Sheltered between cleans"],
      image: { id: "m3-pod-master", alt: "The Lienry dock open on a garden patio near the tap, the drone inside", position: "91% 68%", zoom: 1.05, positionSm: "34% 70%", zoomSm: 1.12, lift: 1.12 },
      panel: { id: "home-dock" as const, side: "end" as const },
    },
    {
      id: "materials",
      title: "Soft on render, firm on paving",
      paragraphs: [
        ["The drone maps the property first, so it knows every surface it can reach. As it cleans it identifies each material and sets its pressure to suit, and you can ", { text: "change it in the app", href: "#app" }, "."],
      ],
      checks: ["Glass, panels, render, roofing and paving", "A scan of the property before the first clean"],
      image: { id: "p2-apartments", alt: "The Lienry drone washing the rendered front of a low apartment building", position: "9% 31%", zoom: 1.36, positionSm: "52% 29%", zoomSm: 1.5 },
      panel: { id: "home-surfaces" as const, side: "start" as const },
    },
  ],
  stats: {
    headline: "Why it matters in Australia",
    intro: "Two cited figures about the homes it is designed for.",
    action: { label: "I own rentals", href: "/register-interest?type=landlord" },
  },
  // The night panel: what is designed in, as four fact tiles (the honest stand-in for badges).
  safety: {
    headline: "No ladders, and nobody walking the roof",
    emphasis: "nobody walking the roof",
    aside: "No ladders, no lifts, no crews to book.",
    action: { label: "How the dock works", href: "/platform#dock" },
    tiles: [
      { icon: "person", title: "Nobody at height", text: "No one climbs a ladder or walks the roof, and a camera on the drone watches the surface." },
      { icon: "phone", title: "Started from the app", text: "Pick the areas and start the clean from wherever you are." },
      { icon: "dock", title: "Dock", text: "It shelters the drone and feeds it power and water on one tether." },
      { icon: "doc", title: "Site permissions", text: "We do not claim any approvals. What each site will need is still being finalised." },
    ],
  },
  close: {
    headline: "Tell us about your property and we will reply personally",
    action: { label: "Register interest", href: "/register-interest?type=homeowner" },
    secondary: { label: "Check your property", href: "/fit-check" },
  },
};

/**
 * The app row: the story's steps beside the interactive app panel, and the picture beside the panel.
 * The picture follows the demo: before a clean, each chosen area while the drone washes it, then after.
 */
export const landlordStory = {
  headline: "Your property, wherever you are",
  emphasis: "wherever you are",
  intro: "You own a rental in Sydney and live overseas. It needs a clean before the next tenant.",
  steps: ["Choose the areas to clean", "Tap start, wherever you are", "Watch each area clean in turn", "See the house after the clean"],
  pictures: {
    before: { id: "y1-story-before", alt: "The house before its clean, the Lienry dock on the patio near the garden tap, its lids closed over the drone", chip: "Before the clean", position: "50% 78%" },
    driveway: { id: "y3-story-driveway", alt: "The Lienry drone washing the brick path in front of the house", chip: "Washing the driveway", position: "50% 50%" },
    panels: { id: "y2-story-panels", alt: "The Lienry drone washing solar panels on a metal roof, the washed half of the array wet and dark", chip: "Washing the solar panels", position: "50% 50%" },
    windows: { id: "p3-house", alt: "The Lienry drone washing the bay window of a house", chip: "Washing the windows", position: "50% 50%" },
    after: { id: "y5-story-done", alt: "The house after its clean, the Lienry dock open on the patio, the drone back inside", chip: "After the clean", position: "50% 78%" },
  },
};

/**
 * Strings for the illustrative app panel. Demo data: nothing here is a real property or a real clean.
 * `{areas}`, `{area}`, `{i}` and `{n}` are filled in by the panel.
 */
export const appPanel = {
  property: "Rental, Sydney",
  prompt: "Choose the areas to clean",
  areas: [
    { id: "driveway", name: "Driveway", phrase: "the driveway" },
    { id: "panels", name: "Solar panels", phrase: "the solar panels" },
    { id: "windows", name: "Windows", phrase: "the windows" },
  ],
  rowState: { complete: "Complete", skipped: "Not in this clean" },
  buttons: { start: "Start clean", running: "Cleaning…", again: "Clean again", choose: "Choose again" },
  line: {
    none: "Choose at least one area to start.",
    chosen: "Ready to clean {areas}.",
    running: "Cleaning {area}, {i} of {n}.",
    done: "Clean complete for {areas}.",
  },
  live: { started: "Clean started for {areas}.", areaDone: "{area} complete." },
  note: "Illustrative app interface.",
} as const;
