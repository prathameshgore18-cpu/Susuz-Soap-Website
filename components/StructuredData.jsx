import { SITE, PRODUCTS, FAQ, LUX_PACKS, FIXED_COMBOS, CAT_LABEL } from "@/lib/data";

/* Schema.org data so Google understands the brand, products, prices and FAQs */
export default function StructuredData() {
  const url = SITE.url;
  const org = {
    "@type": "Organization",
    "@id": `${url}/#organization`,
    name: "SASUZ",
    alternateName: "SASUZ Ayurvedic Care",
    url,
    logo: `${url}/icon-512.png`,
    image: `${url}/og-image.jpg`,
    slogan: SITE.tagline,
    founder: { "@type": "Person", name: SITE.founder },
    sameAs: [`https://www.instagram.com/${SITE.instagram}/`],
    contactPoint: [{ "@type": "ContactPoint", telephone: "+91-8830867959", contactType: "customer service", areaServed: "IN", availableLanguage: ["English", "Hindi", "Marathi"] }],
  };
  const website = { "@type": "WebSite", "@id": `${url}/#website`, url, name: "SASUZ", publisher: { "@id": `${url}/#organization` }, inLanguage: "en-IN" };

  const products = PRODUCTS.map((p) => ({
    "@type": "Product",
    "@id": `${url}/#product-${p.id}`,
    name: `${p.name} — ${p.tagline}`,
    description: [p.short, p.story].filter(Boolean).map((t) => t.trim().replace(/([^.!?])$/, "$1.")).join(" "),
    image: (p.images?.length ? p.images : ["/og-image.jpg"]).map((i) => `${url}${i}`),
    brand: { "@type": "Brand", name: "SASUZ" },
    category: CAT_LABEL[p.category],
    sku: `SASUZ-${p.id}`,
    ...(p.size && !/combo|box|kit/i.test(p.size) ? { size: p.size } : {}),
    offers: {
      "@type": "Offer",
      url: `${url}/#shop`,
      priceCurrency: "INR",
      price: p.price,
      availability: "https://schema.org/InStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@id": `${url}/#organization` },
    },
  }));

  const offers = [
    ...LUX_PACKS.map((o) => ({ "@type": "Offer", name: o.name, price: o.price, priceCurrency: "INR", url: `${url}/#combos` })),
    ...FIXED_COMBOS.map((o) => ({ "@type": "Offer", name: `${o.name} (${o.desc})`, price: o.price, priceCurrency: "INR", url: `${url}/#combos` })),
  ];

  const catalog = {
    "@type": "OfferCatalog",
    "@id": `${url}/#combos`,
    name: "SASUZ Special Combo Offers",
    itemListElement: offers,
  };

  const faq = {
    "@type": "FAQPage",
    "@id": `${url}/#faq`,
    mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };

  const graph = { "@context": "https://schema.org", "@graph": [org, website, ...products, catalog, faq] };
  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(graph).replace(/</g, "\\u003c") }} />
  );
}
