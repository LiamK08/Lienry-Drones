import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";
import { notes } from "@/content/notes";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = ["", "/platform", "/commercial", "/homes-and-rentals", "/solar", "/company", "/download", "/demo", "/register-interest", "/privacy", "/fit-check", "/calculator", "/notes", ...notes.map((n) => `/notes/${n.slug}`)];
  const now = new Date();
  return routes.map((route) => ({
    url: `${siteUrl}${route}`,
    lastModified: now,
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1 : route === "/privacy" ? 0.2 : 0.7,
  }));
}
