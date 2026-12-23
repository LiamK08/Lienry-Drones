// The last row of the three solution pages (OnwardCards, before the questions): the other two solution pages, the
// platform and the calculator, as tall picture tiles. Each still is set by its subject (`focus`, `zoom`: ExploreTile),
// and none repeats a still on the page it sits on; the calculator has no still, so its tile draws ten rising years.

import type { TileProps } from "@/components/home/ExploreTile";

type SolutionPage = "commercial" | "homes" | "solar";

const tiles: Record<SolutionPage | "platform" | "calculator", TileProps> = {
  commercial: { id: "commercial", kind: "Solutions", title: "A dock on the roof, and nobody on a rope", href: "/commercial", action: "Commercial buildings", image: { id: "c1-commercial-hero", focus: [0.47, 0.44], zoom: 1.12 } },
  homes: { id: "homes", kind: "Solutions", title: "Homes and rentals, cleaned from your phone", href: "/homes-and-rentals", action: "Homes and rentals", image: { id: "ho1-homes-hero", focus: [0.475, 0.52], zoom: 1.5 } },
  solar: { id: "solar", kind: "Solutions", title: "Clean panels, on the interval you choose", href: "/solar", action: "Solar", image: { id: "so1-solar-hero", focus: [0.48, 0.45], zoom: 1.25 } },
  platform: { id: "platform", kind: "Platform", title: "The dock, the tether, the drone and the software", href: "/platform", action: "The platform", image: { id: "f1-tether", focus: [0.55, 0.58], zoom: 1.7 } },
  calculator: { id: "calculator", kind: "Tools", title: "What outsourced cleaning adds up to", href: "/calculator", action: "Calculator" },
};

export const onwardHead = { headline: "Keep exploring Lienry" };

/** The four tiles for a solution page: the other two solution pages, then the platform and the calculator. */
export const onwardFor = (page: SolutionPage): readonly TileProps[] => [
  ...(["commercial", "homes", "solar"] as const).filter((p) => p !== page).map((p) => tiles[p]),
  tiles.platform,
  tiles.calculator,
];
