import { fitCheck } from "@/content/home";
import { calculatorPage } from "@/content/tools";
import type { Note } from "@/content/notes";
import { FitArt, YearsArt } from "@/components/notes/NoteArt";
import { Button } from "@/components/ui/Button";
import { TextLink } from "@/components/ui/TextLink";

// What each tool is, in its own words (home.ts and tools.ts), so the ask says only what the tool does.
export const asks = {
  "fit-check": { title: fitCheck.title, body: fitCheck.intro, action: { label: "Check your building", href: "/fit-check" } },
  calculator: { title: calculatorPage.hero.headline, body: calculatorPage.hero.lead, action: { label: "Add up what you spend now", href: "/calculator" } },
} as const;

/**
 * The note's ask, at the end of its column: a panel of white running to sky, naming the tool the note leads to and
 * what it does in that tool's own words, one md pill to it and the text link to register interest, with the tool's
 * drawing standing on the panel's foot at the right (from 768; the words alone on phones).
 */
export function NoteAsk({ tool }: { tool: Note["ask"] }) {
  const a = asks[tool];
  return (
    <aside id="note-ask" aria-labelledby="note-ask-heading" className="ground-wash relative mt-20 overflow-hidden rounded-panel md:grid md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
      <div className="p-6 md:py-11 md:pl-10 md:pr-4">
        <h2 id="note-ask-heading" className="text-balance text-h3">
          {a.title}
        </h2>
        <p className="mt-3 max-w-[26rem] text-body leading-[1.6] text-fg-muted">{a.body}</p>
        <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-4">
          <Button href={a.action.href} variant="primary" arrow>
            {a.action.label}
          </Button>
          {/* Check 24: a link to /register-interest reads exactly "Register interest". */}
          <TextLink href="/register-interest">Register interest</TextLink>
        </div>
      </div>
      <div aria-hidden="true" className="relative h-52 md:h-auto">
        <div className="absolute inset-0">{tool === "calculator" ? <YearsArt ground="light" standing className="h-full w-full" /> : <FitArt />}</div>
      </div>
    </aside>
  );
}
