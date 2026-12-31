import type { Action } from "@/lib/types";
import { RowLife } from "@/components/blocks/RowLife";
import { SupplyOrbit, type Supply } from "@/components/blocks/SupplyOrbit";
import { OnTheHose } from "@/components/blocks/OnTheHose";
import { Band, Container } from "@/components/ui/Band";
import { Button } from "@/components/ui/Button";
import { PaneField } from "@/components/ui/PaneField";
import styles from "./PanelPair.module.css";

export type PairRow = { title: string; note: string };
export type SupplyPanel = { title: string; body: string; pause: string; play: string; rows: readonly (PairRow & { glyph: Supply })[]; link: Action };
export type SafetyPanel = { title: string; body: string; rows: readonly PairRow[]; link: Action };

function Rows({ rows }: { rows: readonly PairRow[] }) {
  return (
    <dl className="mt-8">
      {rows.map((r) => (
        <div key={r.title} className={styles.row}>
          <dt className="font-display text-row text-fg">{r.title}</dt>
          <dd className="text-small text-fg-muted">{r.note}</dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * /platform's honest stand-in for the reference's integrations and security pair, side by side from 1024: on the
 * sky, what the building supplies and what runs it, turning round the badge; on night, the drone on its hose and
 * how the design keeps people off ropes. Each panel is named by its own title, the band by `label`.
 */
export function PanelPair({ id, label, light, dark }: { id: string; label: string; light: SupplyPanel; dark: SafetyPanel }) {
  return (
    <Band id={id} tone="plaster" ariaLabel={label}>
      <Container>
        <div className="grid gap-4 md:gap-6 lg:grid-cols-2 lg:gap-x-(--gutter)">
          <section aria-labelledby={`${id}-provides-heading`} className={`${styles.panel} bg-sky text-fg`}>
            <SupplyOrbit supplies={light.rows.map((r) => ({ glyph: r.glyph, name: r.title }))} pause={light.pause} play={light.play} />
            <h2 id={`${id}-provides-heading`} className="text-h3 text-balance">
              {light.title}
            </h2>
            <p className="mt-3 text-body text-fg-muted">{light.body}</p>
            <Rows rows={light.rows} />
            <Button href={light.link.href} variant="tertiary" arrow className="mt-6">
              {light.link.label}
            </Button>
          </section>
          <section aria-labelledby={`${id}-safety-heading`} className={`on-dark ${styles.panel} bg-night text-fg`}>
            <RowLife className={styles.stage}>
              <PaneField tone="night" at={[70, 20]} drift={[-40, 40]} className="inset-0" />
              <OnTheHose />
            </RowLife>
            <div className="relative">
              <h2 id={`${id}-safety-heading`} className="text-h3 text-balance">
                {dark.title}
              </h2>
              <p className="mt-3 text-body text-fg-muted">{dark.body}</p>
              <Rows rows={dark.rows} />
              <Button href={dark.link.href} variant="tertiary" arrow className="mt-6">
                {dark.link.label}
              </Button>
            </div>
          </section>
        </div>
      </Container>
    </Band>
  );
}
