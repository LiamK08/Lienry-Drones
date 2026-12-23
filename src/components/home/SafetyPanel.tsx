import { SafetySheet } from "@/components/home/SafetySheet";
import { Band, Container } from "@/components/ui/Band";
import { safety } from "@/content/home";

/**
 * Safety as a drafting sheet: one accent panel on the rail, ruled like a blueprint, with a building cut through and
 * the system on it. Beside the drawing (above it on a phone) stand the six points an owner asks about; choosing one
 * lights its part of the drawing (SafetySheet).
 */
export function SafetyPanel() {
  return (
    <Band id="safety" tone="plaster" pad="compact" labelledBy="safety-heading">
      <Container>
        <SafetySheet>
          <h2 id="safety-heading" className="text-h2 text-balance text-white">
            {safety.headline}
          </h2>
          <p className="mt-4 text-body text-white/85">{safety.body}</p>
        </SafetySheet>
      </Container>
    </Band>
  );
}
