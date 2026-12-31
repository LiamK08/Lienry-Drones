import { commercialPage } from "@/content/commercial";
import { Band, Container } from "@/components/ui/Band";
import { Button } from "@/components/ui/Button";
import { Headline } from "@/components/ui/SectionHead";
import { HeightDrawing, HeightSkyline } from "./HeightDrawing";
import { HeightTool } from "./HeightTool";
import styles from "./HeightTower.module.css";

/**
 * /commercial's own section: a tower the visitor sets to the height of their building. The drone works down its
 * glass on a hose from our trailer, two passes a floor; past the height the design covers, the tower turns to an
 * outline and the drone holds at the line. The number is the visitor's own, never a claim.
 */
export function HeightTower() {
  const { height } = commercialPage;
  return (
    <Band id="height" tone="night" labelledBy="height-heading">
      <Container>
        <HeightTool
          copy={height.tool}
          head={
            <>
              <h2 id="height-heading" className="em-accent text-display text-balance text-white">
                <Headline text={height.headline} emphasis={height.emphasis} />
              </h2>
              <p className="mt-5 max-w-[26rem] text-lead leading-[1.55] text-fg-muted">{height.intro}</p>
            </>
          }
          foot={
            <div className="mt-8 md:col-span-2">
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                <Button href={height.primary.href} variant="glass" arrow>
                  {height.primary.label}
                </Button>
                <Button href={height.secondary.href} variant="tertiary" arrow className="text-white">
                  {height.secondary.label}
                </Button>
              </div>
              <p className="mt-4 text-small text-fg-muted">{height.note}</p>
            </div>
          }
        >
          <div className={styles.box}>
            <HeightSkyline />
          </div>
          <div aria-hidden="true" className={styles.quiet} />
          <div className={styles.box}>
            <HeightDrawing />
          </div>
        </HeightTool>
      </Container>
    </Band>
  );
}
