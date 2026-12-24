// /solar copy. Conventions shared with every content module. Facts come from docs/SITE-PLAN.md only.

import { solarProject, solarZones } from "@/content/software";

export const solarPage = {
  hero: {
    eyebrow: "Solar",
    headline: "Dust costs solar owners energy. Clean on your schedule.",
    emphasis: "Clean on your schedule.",
    lead: {
      text: "We bring the drone, set the pressure for solar glass, and wash your panels once or on regular\u00a0visits.",
      lines: { phone: { 328: 4, 453: 3, 768: 2 }, md: 2, lg: 3, xl: 3 },
    },
    primary: { label: "Register interest", href: "/register-interest" },
    secondary: { label: "Check your site", href: "/fit-check" },
    // Design facts the rows below state (from 1024), the page's own hero still, and the story its card plays: a check
    // along the array finds the soiling left on its last two rows, one press, and the drone washes each until it is clear.
    ticks: ["Material identified during the clean", "Pressure set for solar glass", "Rooftops and ground-mounted rows", "One clean, or regular visits"],
    image: { id: "so2-solar-closeup", alt: "The drone's nozzle spraying a solar panel, a clean dark band behind the water", position: "22% 50%" },
    place: { inset: "auto auto 1.5rem -1.5rem", wide: "auto auto 2.5rem -3rem", button: "end" as const },
    cards: {
      story: "array" as const,
      label: "The demo array with rows A and B already washed: a check shades the soiling left on rows C and D, the wash is started, and the drone washes each row until it is clear. It ends with the rows washed and the photos and video sent.",
      title: solarProject.name,
      sub: `${solarZones[0].surface} · ${solarZones[0].pressure}`,
      look: { text: "Checking the rows", note: "Rows A and B are washed" },
      found: { text: "Soiling left on C and D", note: "Shaded on the map", button: "Wash rows" },
      wash: { text: "Washing rows C and D", value: solarZones[2].pressure },
      done: { text: "Rows C and D washed", note: "Photos and video sent" },
    },
  },
  // The widest render, edge to edge under the hero (WideStill), closing on what the service is designed for.
  strip: {
    label: "Designed for solar wherever it stands",
    items: ["rooftop arrays", "solar farm rows", "commercial roofs", "rental rooftops"],
    image: { id: "so1-solar-hero", alt: "The Lienry drone washing a row of ground-mounted solar panels in low sun, a clean band behind its spray", position: "50% 50%" },
  },
  // The cited figures on the night panel, with the cited note.
  stats: {
    headline: "What dust takes from a\u00a0hundred panels",
    emphasis: "a\u00a0hundred panels",
    intro: "Each cited share settles on the array as dust. Choose a figure.",
    figures: "The cited figures",
    noun: "figure",
    // Under the button, what the picture shows for each figure in turn, and what it is not.
    share: "Dusty panels show the low end of the range. Half\u2011dusty ones take it to the high end.",
    range: "The lit stretch of the horizon is the range, on a scale of billions of euros a year.",
    drawing: "A drawing of what the studies found, not a\u00a0result of\u00a0ours.",
    wash: "Wash the array",
    dust: "Let the dust settle",
    pause: "Pause the drawing",
    play: "Play the drawing",
  },
  // Each row is a band of its own (FeatureRows). A picture is brought in on its subject by `position` and
  // `zoom` (GlassScene), with a coded Demo data card on the glass, on the side away from the drone.
  rows: [
    {
      id: "panels",
      title: "It knows a panel is a panel",
      paragraphs: [["Glass that makes power is not washed like a window. The drone identifies the panel, drops to its solar preset and works along the array, with water coming up the ", { text: "hose", href: "/platform#systems" }, " the whole way."]],
      checks: ["The gentlest of its four presets", "Set before it washes"],
      image: { id: "y2-story-panels", alt: "The Lienry drone washing solar panels on a metal roof, the washed half of the array wet and dark", position: "86% 37%", zoom: 1.5, positionSm: "46% 33%", zoomSm: 1.3 },
      panel: { id: "solar-glass" as const, side: "end" as const },
    },
    {
      id: "software",
      title: "Every row planned, washed and tracked",
      paragraphs: [
        "The scan becomes a model of the array. We plan two passes along each row on it, then follow the wash live. This is a demo array with demo data.",
      ],
      checks: ["Live wash progress, row by row", "Soiling shaded where it has built up"],
      link: { label: "The software", href: "/platform#software" },
    },
    {
      id: "rows",
      title: "Rooftops and rows, on regular visits",
      emphasis: "on regular visits",
      paragraphs: [
        ["Book one clean, or have us come back as often as you like, from ", { text: "a home's roof", href: "/homes-and-rentals" }, " to a row of ground-mounted panels. Change it after a dusty month or a run of rain."],
      ],
      checks: ["More visits in dusty months", "A record of each clean"],
      image: { id: "p5-solar-farm", alt: "The drone washing a row of solar panels, its hose dropping into the aisle", position: "53% 58%", zoom: 1.4, positionSm: "62% 52%", zoomSm: 1.3 },
      panel: { id: "row-visits" as const, side: "start" as const },
    },
  ],
  close: {
    headline: "Rooftop or solar farm, tell us about it",
    action: { label: "Register interest", href: "/register-interest" },
    secondary: { label: "Check your site", href: "/fit-check" },
  },
};
