/**
 * Copy and demo data for the software view. Everything here is illustrative: the
 * window shows what the desktop software tracks, not a real customer's building.
 */
export const softwareSection = {
  headline: "The software sees the whole building.",
  body: "Every clean starts from the scan. The desktop software renders the building as a model, plans the wash route, tracks progress live and shades the areas where debris has built up.",
};

/**
 * The home software band's four steps, in Lienry's own process words. Each tab applies a preset to the
 * window; none of them shares a name with a layer toggle (Scan, Wash, Debris, Zones). `short` is the line
 * in the static list shown when the window is a recording (phones, reduced motion, no WebGL).
 */
/** "report" is the home flow's last step: the clean finished, paused at 100% with debris shaded. */
export type StepId = "map" | "plan" | "clean" | "rescan" | "report";

export const softwareSteps: { id: StepId; tab: string; caption: string; hint?: string; short: string }[] = [
  {
    id: "map",
    tab: "Map",
    caption: "The drone maps the structure and dimensions of the building, and the software builds its model from that scan.",
    short: "The drone maps the building, and the model is built from the scan.",
  },
  {
    id: "plan",
    tab: "Plan",
    caption: "Each zone has its own surface, preset and pressure.",
    hint: "Select a zone in the window to fly to it.",
    short: "Each zone gets its own surface, preset and pressure.",
  },
  {
    id: "clean",
    tab: "Clean",
    caption: "The clean moves down the facade, two passes per floor, top down.",
    hint: "Drag the timeline to scrub it.",
    short: "The clean moves down the facade, two passes per floor.",
  },
  {
    id: "rescan",
    tab: "Re-scan",
    caption: "On its interval the drone re-scans the building, and built-up debris is shaded where the next clean is needed.",
    short: "The re-scan shades built-up debris where the next clean is needed.",
  },
];

export const softwareDefaultStep: StepId = "clean";

export const softwareStepsLabel = "Software steps";

export type BuildingZoneId = "north" | "east" | "roof" | "shopfront";
export type SolarZoneId = "row-a" | "row-b" | "row-c" | "row-d";
/** A zone of either model the window can show: the building's four, or the solar array's four rows. */
export type ZoneId = BuildingZoneId | SolarZoneId;

export type Zone<Id extends ZoneId = ZoneId> = {
  id: Id;
  name: string;
  surface: string;
  preset: string;
  pressure: string;
  /** Ordinal in the wash route. */
  order: number;
};

export const zones: Zone<BuildingZoneId>[] = [
  { id: "north", name: "North facade", surface: "Curtain wall glass", preset: "Standard", pressure: "70 bar", order: 1 },
  { id: "east", name: "East facade", surface: "Curtain wall glass", preset: "Standard", pressure: "70 bar", order: 2 },
  { id: "roof", name: "Roof glazing", surface: "Laminated skylight", preset: "Gentle", pressure: "45 bar", order: 3 },
  { id: "shopfront", name: "Ground floor shopfront", surface: "Toughened glass", preset: "Low, wide fan", pressure: "35 bar", order: 4 },
];

export type Project = { name: string; app: string; view: string; scanAge: string; nextClean: string; debrisZones: number };

export const project: Project = {
  name: "Demo building, 12 storeys",
  app: "Lienry Desktop",
  view: "Wash plan",
  scanAge: "2 days",
  nextClean: "Thu 07:00",
  debrisZones: 3,
};

export const layers = [
  { id: "scan", label: "Scan" },
  { id: "wash", label: "Wash" },
  { id: "debris", label: "Debris" },
  { id: "zones", label: "Zones" },
] as const;

export type LayerId = (typeof layers)[number]["id"];

/**
 * The solar array model: a demo ground-mounted array of four rows. Like the building, everything here
 * is illustrative demo data. We bring the drone to an array on our trailer, so it is scanned at the visit.
 */
export const solarZones: Zone<SolarZoneId>[] = [
  { id: "row-a", name: "Row A", surface: "Solar glass", preset: "Solar", pressure: "30 bar", order: 1 },
  { id: "row-b", name: "Row B", surface: "Solar glass", preset: "Solar", pressure: "30 bar", order: 2 },
  { id: "row-c", name: "Row C", surface: "Solar glass", preset: "Solar", pressure: "30 bar", order: 3 },
  { id: "row-d", name: "Row D", surface: "Solar glass", preset: "Solar", pressure: "30 bar", order: 4 },
];

// The array's window names no app: we run the software ourselves at a visit, so nothing on /solar points at the
// tower's desktop software.
export const solarProject: Project = {
  name: "Demo array, 4 rows",
  app: "Lienry",
  view: "Wash plan",
  scanAge: "Today, 06:20",
  nextClean: "In 4 weeks",
  debrisZones: 4,
};

/**
 * The Demo-data cards on the glass over the solution pages' row pictures (RowPanel). Illustrative, like
 * everything here: no real building, home or array. Presets, pressures and times are the ones above.
 * `betweenCleans`, `request` and `rowSchedule` also dress the home page's one-system panels (PlatformBento).
 */
export const rowPanels = {
  betweenCleans: {
    label: "The drone in its dock on the roof between cleans: parked, its tether reeled in, the lids closed, the next clean due on Thursday at 07:00.",
    title: "Between cleans",
    sub: "Roof dock",
    rows: ["In the dock", "Tether reeled in"],
    next: "Next clean",
    stations: ["Last clean", "Now", "Next clean"],
    facts: [
      { term: "Drone", value: "Parked" },
      { term: "Tether", value: "Reeled in" },
      { term: "Lids", value: "Closed" },
    ],
    status: "Sheltered and ready",
  },
  /** A week of re-scans, two days apart (0 is Monday): Monday's finds debris (the window's scan is two days old), and Thursday's clean follows. */
  rescanWeek: {
    label: "A week on the demo building: a re-scan every two days, debris shaded on Monday and a clean booked for Thursday.",
    title: "Re-scan schedule",
    sub: "Every two days",
    days: ["M", "T", "W", "T", "F", "S", "S"],
    scans: [0, 2, 4, 6],
    debris: 0,
    clean: 3,
    found: { term: "Debris shaded", value: `${project.debrisZones} zones` },
    next: "Next clean",
    status: "Next re-scan Wednesday",
  },
  /** The home page's request panel. */
  request: {
    label: "A clean request for a rental in Sydney, with the windows, the solar panels and the driveway chosen.",
    title: "Clean request",
    sub: "Rental, Sydney",
    rows: ["Windows", "Solar panels", "Driveway"],
  },
  /** /homes-and-rentals' trailer row: the pump feeds the hose, the hose feeds the drone. */
  homeTrailer: {
    label: "The trailer at the house: the pump sends water up the hose to the drone, which runs on its batteries.",
    title: "On the trailer",
    sub: "At the house",
    pump: "Pump",
    batteries: "Spare batteries",
    line: "Water only",
    status: "Nothing to install",
  },
  /** Five home surfaces, each with one of the software's own presets. The render is being washed. */
  homeSurfaces: {
    label: "The home wash plan: windows, solar panels, rendered walls, roofing and the driveway, each with its own pressure preset. The rendered walls are being washed on a low, wide fan.",
    title: "Pressure by surface",
    sub: "Home wash plan",
    rows: [
      { id: "windows", name: "Windows", preset: zones[0].preset },
      { id: "panels", name: "Solar panels", preset: solarZones[0].preset },
      { id: "render", name: "Rendered walls", preset: zones[3].preset },
      { id: "roofing", name: "Roofing", preset: zones[2].preset },
      { id: "driveway", name: "Driveway", preset: zones[0].preset },
    ],
    active: "render",
    status: "Washing the render",
  },
  solarGlass: {
    label: "The drone's view of a panel, identified as solar glass, and the water pressure set to the solar preset, the gentlest of the four.",
    title: "Material identified",
    sub: solarZones[0].surface,
    /** The software's four presets, gentlest first; the first is the one set. */
    presets: [solarZones[0], zones[3], zones[2], zones[0]].map((z) => ({ name: z.preset.split(",")[0], pressure: z.pressure })),
    status: "Set before it washes",
  },
  /** Seven months of visits to the demo array, its four rows washed at each: every second month, or every month. */
  rowVisits: {
    label: "The demo array's visits over seven months, changed from every two months to every month, with all four rows washed at each visit.",
    title: "Regular visits",
    sub: solarProject.name,
    options: ["Every two months", "Every month"],
    months: ["J", "F", "M", "A", "M", "J", "J"],
    rows: solarZones.map((z) => z.name.replace("Row ", "")),
    next: { term: "Next visit", value: solarProject.nextClean },
    status: "Changed for the dry months",
  },
  rowSchedule: {
    label: "The demo array's four rows during a visit: rows A and B washed, rows C and D queued.",
    title: "Row schedule",
    /** The first `washed` rows of solarZones are washed; the rest are queued. */
    washed: 2,
    states: { washed: "Washed", queued: "Queued" },
  },
} as const;
