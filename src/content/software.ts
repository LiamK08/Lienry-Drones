/**
 * The demo building's data, for the site's coded screens (the scan story, the solution pages' cards, the drawn facade
 * maps). Everything here is illustrative: no real building. The software window has its own example house,
 * apartment block and solar farm (components/three/house, block and farm).
 */
export type BuildingZoneId = "north" | "east" | "roof" | "shopfront";
export type SolarZoneId = "row-a" | "row-b" | "row-c" | "row-d";
/** A zone of the demo building, or a row of the demo solar array. */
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

export type Project = { name: string; scanAge: string; nextClean: string; debrisZones: number };

export const project: Project = {
  name: "Demo building, 9 storeys",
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

export const solarProject: Project = {
  name: "Demo array, 4 rows",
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
    label: "Our trailer between visits: the drone packed on top, its hose reeled in, the batteries charged, the next clean on Thursday at 07:00.",
    title: "Between visits",
    sub: "Our trailer",
    rows: ["Packed", "Batteries charged"],
    next: "Next clean",
  },
  /** Seven months of visits to the demo building, two months apart (0 is January): each starts with a scan, January's found debris, and March's is next. */
  visitPlan: {
    label: "Seven months of visits to the demo building: one every two months, each starting with a scan. January's scan found debris, and the next visit is in March.",
    title: "Regular visits",
    sub: "Every two months",
    days: ["J", "F", "M", "A", "M", "J", "J"],
    scans: [0, 2, 4, 6],
    debris: 0,
    clean: 2,
    found: { term: "Debris on the last scan", value: `${project.debrisZones} zones` },
    next: "Next visit",
    when: "In 3 weeks",
    status: "Scanned at every visit",
  },
  /** The home page's request panel. */
  request: {
    label: "A clean request for a rental in Sydney, with the windows, the solar panels and the driveway chosen.",
    title: "Clean request",
    sub: "Rental, Sydney",
    rows: ["Windows", "Solar panels", "Driveway"],
  },
  /** /homes-and-rentals' trailer row, and /commercial's: the pump feeds the hose, the hose feeds the drone. */
  homeTrailer: {
    label: "The trailer at the house: the pump sends water up the hose to the drone, which runs on its batteries.",
    title: "On the trailer",
    sub: "At the house",
    pump: "Pump",
    batteries: "Spare batteries",
    line: "Water only",
    status: "Nothing to install",
  },
  blockTrailer: {
    label: "The trailer beside the block: the pump sends water up the hose to the drone, which runs on its batteries.",
    title: "On the trailer",
    sub: "Beside the block",
    pump: "Pump",
    batteries: "Spare batteries",
    line: "Water only",
    status: "Nothing on the roof",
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
