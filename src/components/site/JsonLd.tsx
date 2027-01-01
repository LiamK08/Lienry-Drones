import { brand, siteUrl } from "@/lib/site";

/** Structured data for search engines. Each `<` is written as its escape, which reads the same and is never a tag. */
export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

export function OrganizationJsonLd() {
  const data = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: brand.name,
    url: siteUrl,
    logo: `${siteUrl}/icon-512.png`,
    description: brand.description,
    email: brand.email,
    address: { "@type": "PostalAddress", addressLocality: "Sydney", addressRegion: "NSW", addressCountry: "AU" },
  };
  return <JsonLd data={data} />;
}
