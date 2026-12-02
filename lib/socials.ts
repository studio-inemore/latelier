import { SITE } from "./site";

export type Lien = { id: "instagram" | "facebook" | "tiktok" | "email" | "tel"; label: string; href: string; reseau: boolean };

/** Liens renseignés dans lib/site.ts (les champs vides sont ignorés) */
export function liens(): Lien[] {
  const c = SITE.contact;
  const handle = (v: string) => v.replace(/^@/, "").trim();
  const out: Lien[] = [];
  if (c.instagram) out.push({ id: "instagram", label: "Instagram", href: `https://instagram.com/${handle(c.instagram)}`, reseau: true });
  if (c.facebook) out.push({ id: "facebook", label: "Facebook", href: c.facebook.startsWith("http") ? c.facebook : `https://facebook.com/${handle(c.facebook)}`, reseau: true });
  if (c.tiktok) out.push({ id: "tiktok", label: "TikTok", href: `https://tiktok.com/@${handle(c.tiktok)}`, reseau: true });
  if (c.email) out.push({ id: "email", label: "E-mail", href: `mailto:${c.email}`, reseau: false });
  if (c.tel) out.push({ id: "tel", label: c.tel, href: `tel:${c.tel.replace(/\s/g, "")}`, reseau: false });
  return out;
}
