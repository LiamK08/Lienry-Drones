import type { Metadata, Viewport } from "next";
import { MotionConfig } from "motion/react";
import "./globals.css";
import { brand, openGraphBase, siteUrl } from "@/lib/site";
import { FontPreloads } from "@/components/site/FontPreloads";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";
import { PageTransition } from "@/components/site/PageTransition";
import { OrganizationJsonLd } from "@/components/site/JsonLd";
import { barScript } from "@/lib/bar";
import { introScript } from "@/lib/intro";

// The fallbacks under every page's own metadata (src/lib/site.ts pageMetadata). They carry no canonical
// link and no og:url, so a page without its own, such as the 404 page, never claims the home page's address.
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: brand.name,
  applicationName: brand.name,
  description: brand.description,
  manifest: "/site.webmanifest",
  icons: {
    icon: [
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    shortcut: ["/favicon.ico"],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    ...openGraphBase,
    title: brand.name,
    description: brand.description,
  },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // The intro's head script sets data-intro on <html> before hydration, hence suppressHydrationWarning
    // (it covers this element's own attributes only).
    <html lang="en-AU" suppressHydrationWarning>
      <head>
        {/* Before the body is parsed, so a first visit to home opens on the intro, not a flash of the page. */}
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
        <script dangerouslySetInnerHTML={{ __html: barScript }} />
      </head>
      <body>
        <FontPreloads />
        <MotionConfig reducedMotion="user">
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-hard focus:bg-ink focus:px-4 focus:py-2 focus:text-plaster"
          >
            Skip to content
          </a>
          <Nav />
          {/* <main id="main">, keyed by the path: a page reached from inside the site fades and rises in; the header holds still. */}
          <PageTransition>{children}</PageTransition>
          <Footer />
        </MotionConfig>
        <OrganizationJsonLd />
      </body>
    </html>
  );
}
