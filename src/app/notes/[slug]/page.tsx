import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { noteBySlug, noteHref, notes } from "@/content/notes";
import { pageMetadata, pageTitles, type Route } from "@/lib/site";
import { NoteArticle } from "@/components/notes/NoteArticle";

// Every note is generated at build time; any other address under /notes is the 404 page.
export const dynamicParams = false;

export function generateStaticParams() {
  return notes.map((n) => ({ slug: n.slug }));
}

/** The note's route, which must have its tab title in pageTitles (src/lib/site.ts; check 22). */
function routeOf(slug: string): Route {
  const route = `/notes/${slug}`;
  if (!(route in pageTitles)) throw new Error(`notes: ${route} has no tab title in pageTitles (src/lib/site.ts).`);
  return route as Route;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const note = noteBySlug((await params).slug);
  if (!note) return {};
  const base = pageMetadata(routeOf(note.slug), note.summary);
  // The share card is an article's: its published and reviewed dates beside the shared fields.
  return { ...base, openGraph: { ...base.openGraph, type: "article", publishedTime: note.published, modifiedTime: note.reviewed, url: noteHref(note) } };
}

export default async function NotePage({ params }: { params: Promise<{ slug: string }> }) {
  const note = noteBySlug((await params).slug);
  if (!note) notFound();
  routeOf(note.slug);
  return <NoteArticle note={note} />;
}
