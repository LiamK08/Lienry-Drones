import { fitCheck } from "@/content/home";
import { calculatorPage } from "@/content/tools";
import type { Note } from "@/content/notes";
import { Button } from "@/components/ui/Button";
import { TextLink } from "@/components/ui/TextLink";

// What each tool is, in its own words (home.ts and tools.ts), so the ask says only what the tool does.
const asks = {
  "fit-check": { title: fitCheck.title, body: fitCheck.intro, action: { label: "Check your building", href: "/fit-check" } },
  calculator: { title: calculatorPage.hero.headline, body: calculatorPage.hero.lead, action: { label: "Add up what you spend now", href: "/calculator" } },
} as const;

/**
 * The note's ask, at the end of its column: a pale glass-blue panel (the panel corners) naming the tool
 * the note leads to and what it does in that tool's own words, then one md pill to it and the text link
 * to register interest. Stacked on phones; the line and the actions side by side from 768.
 */
export function NoteAsk({ tool }: { tool: Note["ask"] }) {
  const a = asks[tool];
  return (
    <aside aria-labelledby="note-ask-heading" className="mt-16 rounded-panel bg-tint p-6 md:p-8">
      <h2 id="note-ask-heading" className="text-balance text-[1.5rem] leading-[1.2]">
        {a.title}
      </h2>
      <p className="mt-2 max-w-prose text-body leading-[1.6] text-fg-muted">{a.body}</p>
      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4">
        <Button href={a.action.href} variant="primary" arrow>
          {a.action.label}
        </Button>
        {/* Check 24: a link to /register-interest reads exactly "Register interest". */}
        <TextLink href="/register-interest">Register interest</TextLink>
      </div>
    </aside>
  );
}
