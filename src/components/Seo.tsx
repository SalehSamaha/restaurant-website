import { useEffect } from "react";
import { siteConfig } from "../config/site";

export default function Seo() {
  useEffect(() => {
    const title = `${siteConfig.name} | ${siteConfig.nameAr}`;
    document.title = title;

    const setMeta = (selector: string, attribute: "name" | "property", value: string) => {
      let tag = document.head.querySelector<HTMLMetaElement>(selector);
      if (!tag) {
        tag = document.createElement("meta");
        tag.setAttribute(attribute, selector.includes("og:") ? selector.replace('[property="', "").replace('"]', "") : selector.replace('[name="', "").replace('"]', ""));
        document.head.appendChild(tag);
      }
      tag.content = value;
    };

    setMeta('meta[name="description"]', "name", siteConfig.description);
    setMeta('meta[property="og:title"]', "property", title);
    setMeta('meta[property="og:description"]', "property", siteConfig.description);
    setMeta('meta[property="og:url"]', "property", siteConfig.siteUrl);

    const schemaId = "local-business-schema";
    document.getElementById(schemaId)?.remove();
    const schema = document.createElement("script");
    schema.id = schemaId;
    schema.type = "application/ld+json";
    schema.text = JSON.stringify({
      "@context": "https://schema.org",
      "@type": siteConfig.businessType,
      name: siteConfig.name,
      alternateName: siteConfig.nameAr,
      url: siteConfig.siteUrl,
      telephone: siteConfig.phone,
      image: siteConfig.ogImage || undefined,
      description: siteConfig.description,
      address: {
        "@type": "PostalAddress",
        streetAddress: siteConfig.address,
        addressLocality: siteConfig.city,
        addressCountry: "SA",
      },
      geo: siteConfig.latitude && siteConfig.longitude ? {
        "@type": "GeoCoordinates",
        latitude: siteConfig.latitude,
        longitude: siteConfig.longitude,
      } : undefined,
      sameAs: [siteConfig.instagramUrl, siteConfig.tiktokUrl].filter(Boolean),
      servesCuisine: siteConfig.cuisine,
      priceRange: siteConfig.priceRange,
    });
    document.head.appendChild(schema);

    return () => schema.remove();
  }, []);

  return null;
}
