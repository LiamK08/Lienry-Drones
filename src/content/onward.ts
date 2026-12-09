// The onward cards at the foot of the three solution pages (OnwardCards, before the questions): the
// other two solution pages, the platform and the calculator. Each card's still is one its target page
// already uses (the solution pages' hero stills), or the one the home Explore band gives it (the
// platform's automation still, the calculator's dock); none repeats a still on the page it sits on.

import type { OnwardCard } from "@/components/blocks/OnwardCards";

type SolutionPage = "commercial" | "homes" | "solar";

const cards: Record<SolutionPage | "platform" | "calculator", OnwardCard> = {
  commercial: { href: "/commercial", topic: "Solutions", title: "A dock on the roof, and nobody on a rope", action: "See commercial buildings", picture: { id: "c1-commercial-hero", position: "50% 40%" } },
  homes: { href: "/homes-and-rentals", topic: "Solutions", title: "Homes and rentals, cleaned from your phone", action: "See homes and rentals", picture: { id: "ho1-homes-hero", position: "45% 50%" } },
  solar: { href: "/solar", topic: "Solutions", title: "Clean panels on your schedule", action: "See solar", picture: { id: "so1-solar-hero", position: "50% 40%" } },
  platform: { href: "/platform", topic: "Platform", title: "The dock, the tether, the drone and the software", action: "See the platform", picture: { id: "s6-automation", position: "50% 40%" } },
  calculator: { href: "/calculator", topic: "Tools", title: "What outsourced cleaning adds up to", action: "Open the calculator", picture: { id: "f4-dock", position: "50% 50%" } },
};

export const onwardHead = {
  headline: "Keep exploring Lienry",
  intro: "Where else it is designed for, the system itself, and the calculator.",
};

/** The four cards for a solution page: the other two solution pages, then the platform and the calculator. */
export const onwardFor = (page: SolutionPage): readonly OnwardCard[] => [
  ...(["commercial", "homes", "solar"] as const).filter((p) => p !== page).map((p) => cards[p]),
  cards.platform,
  cards.calculator,
];
