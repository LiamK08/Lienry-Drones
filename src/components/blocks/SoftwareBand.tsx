import type { Action } from "@/lib/types";
import { BlockWindow } from "@/components/software/BlockWindow";
import { FarmWindow } from "@/components/software/FarmWindow";
import { HouseWindow } from "@/components/software/HouseWindow";
import { Band, Container } from "@/components/ui/Band";
import { Button } from "@/components/ui/Button";
import { Headline } from "@/components/ui/SectionHead";

const WINDOWS = { house: HouseWindow, block: BlockWindow, farm: FarmWindow };
export type SoftwareBandProps = { id: string; tone: "plaster" | "tint"; /** The example property the window shows. */ scene?: keyof typeof WINDOWS; title: string; emphasis?: string; text: string; link: Action };

/** Our software on a solution page: a heading beside two lines and a link, and under them the screen on the wide rail. */
export function SoftwareBand({ id, tone, scene = "house", title, emphasis, text, link }: SoftwareBandProps) {
  const Window = WINDOWS[scene];
  return (
    <Band id={id} tone={tone} labelledBy={`${id}-heading`} className="scroll-mt-(--nav-h)">
      <Container>
        <div className="grid items-end gap-y-5 lg:grid-12 lg:gap-y-0">
          <h2 id={`${id}-heading`} className={`text-balance text-h2 lg:col-span-6 ${emphasis ? "em-accent" : ""}`}>
            <Headline text={title} emphasis={emphasis} />
          </h2>
          <div className="lg:col-span-5 lg:col-start-8">
            <p className="text-body leading-[1.6] text-ink-hover">{text}</p>
            <Button href={link.href} variant="tertiary" arrow className="mt-4">
              {link.label}
            </Button>
          </div>
        </div>
      </Container>
      <div data-rail="wide" className="mx-auto mt-10 w-full max-w-wide lg:mt-14">
        <Window />
      </div>
    </Band>
  );
}
