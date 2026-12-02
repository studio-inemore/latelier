import type { MetadataRoute } from "next";
import { SOINS_PAGES } from "@/lib/soins";
import { FORMULES } from "@/lib/formules";
const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: base, lastModified: new Date(), changeFrequency: "monthly", priority: 1 },
    ...SOINS_PAGES.map((s) => ({ url: `${base}/soins/${s.slug}`, lastModified: new Date(), changeFrequency: "monthly" as const, priority: 0.8 })),
    ...FORMULES.map((f) => ({ url: `${base}/prestations/${f.slug}`, lastModified: new Date(), changeFrequency: "monthly" as const, priority: 0.7 })),
  ];
}
