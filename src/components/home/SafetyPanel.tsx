import { safety } from "@/content/home";
import { Band, Container } from "@/components/ui/Band";
import { Button } from "@/components/ui/Button";
import { SafetyDrawing } from "@/components/home/SafetyDrawing";
import styles from "./SafetyPanel.module.css";

export function SafetyPanel() {
  return (
    <Band id="safety" tone="plaster" pad="compact" labelledBy="safety-heading">
      <Container>
        <div className={`on-dark on-accent ${styles.sheet} grid grid-cols-[27rem_minmax(0,1fr)] items-center gap-6 p-12 pr-5`}>
          <div className={styles.ground} />
          <div className={styles.grid} />
          <div>
            <h2 id="safety-heading" className="text-h2 text-white">
              {safety.headline}
            </h2>
            <p className="mt-4 text-body text-white/85">{safety.body}</p>
            <Button href={safety.link.href} variant="glass" arrow className="mt-8">
              {safety.link.label}
            </Button>
          </div>
          <SafetyDrawing />
        </div>
      </Container>
    </Band>
  );
}
