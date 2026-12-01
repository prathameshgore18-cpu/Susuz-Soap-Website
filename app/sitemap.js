import { SITE, PRODUCTS } from "@/lib/data";

export default function sitemap() {
  const images = [...new Set(PRODUCTS.flatMap((p) => p.images || []))].map((src) => `${SITE.url}${src}`);
  return [
    {
      url: `${SITE.url}/`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
      images,
    },
  ];
}
