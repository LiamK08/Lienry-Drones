import Link from "next/link";

/** A run of body copy with a link in it: the linked words and where they lead. */
export type CopyLink = { text: string; href: string };

/**
 * A paragraph of row copy: plain text, or text and links in reading order, e.g.
 * ["The drone lives in a ", { text: "weatherproof dock", href: "/platform#dock" }, " on the roof."].
 * Links lead only to Lienry's own pages and anchors, or to a cited figure's primary source (the whole
 * citing sentence is the link, never a bare number).
 */
export type CopyParagraph = string | readonly (string | CopyLink)[];

/** The text of a paragraph without its links, for keys and labels. */
export const copyText = (p: CopyParagraph) => (typeof p === "string" ? p : p.map((s) => (typeof s === "string" ? s : s.text)).join(""));

/**
 * A paragraph's content with its links set as `.link-copy` (the accent, a 35% underline that fills on
 * hover and keyboard focus). A link off the site opens in the same tab, like the figures panels' sources.
 */
export function RichCopy({ value }: { value: CopyParagraph }) {
  if (typeof value === "string") return value;
  return value.map((s, i) =>
    typeof s === "string" ? (
      s
    ) : s.href.startsWith("http") ? (
      <a key={i} href={s.href} className="link-copy">
        {s.text}
      </a>
    ) : (
      <Link key={i} href={s.href} className="link-copy">
        {s.text}
      </Link>
    ),
  );
}
