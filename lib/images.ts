import fs from "node:fs";
import path from "node:path";

/**
 * Photos libres de droit à déposer dans /public/images (sauf le portrait, qui doit être une vraie photo de la praticienne).
 * Tant qu'un fichier est absent, un aplat sable discret prend sa place.
 * Pistes de recherche : Unsplash, Pexels (licence gratuite, usage commercial).
 */
export const IMAGES = {
  hero: { file: "hero.jpg", alt: "Drainage lymphatique des jambes dans une cabine de soin lumineuse", search: "lymphatic drainage massage legs warm light (paysage, 2400 px minimum, tons beige chauds)" },
  drainage: { file: "soin-drainage.jpg", alt: "Drainage lymphatique du corps", search: "lymphatic massage back hands" },
  visage: { file: "soin-visage.jpg", alt: "Drainage lymphatique du corps et du visage", search: "facial massage face hands spa" },
  jambes: { file: "soin-jambe.jpg", alt: "Drainage lymphatique des jambes", search: "lymphatic massage legs hands soft light" },
  ventre: { file: "soin-ventre.jpg", alt: "Massage drainant du ventre", search: "abdomen massage spa towel" },
  drainage2: { file: "soin-drainage-2.jpg", alt: "Gestes de drainage lymphatique sur le corps", search: "lymphatic drainage massage detail hands skin soft light" },
  dos: { file: "soin-dos.jpg", alt: "Drainage lymphatique du dos", search: "lymphatic massage back hands" },
  dos2: { file: "soin-dos-2.jpg", alt: "Drainage lymphatique du dos", search: "lymphatic massage back hands" },
  dos3: { file: "soin-dos-3.jpg", alt: "Drainage lymphatique du dos", search: "lymphatic massage back hands" },
  dos4: { file: "soin-dos-4.jpg", alt: "Drainage lymphatique du dos", search: "lymphatic massage back hands" },
  jambe2: { file: "soin-jambe-2.jpg", alt: "Drainage lymphatique des jambes", search: "lymphatic massage legs hands" },
  jambe3: { file: "soin-jambe-3.jpg", alt: "Drainage lymphatique des jambes", search: "lymphatic massage legs hands" },
  ventre2: { file: "soin-ventre-2.png", alt: "Massage drainant du ventre", search: "abdomen massage hands" },
  ventre3: { file: "soin-ventre-3.jpg", alt: "Massage drainant du ventre", search: "abdomen massage hands" },
  visage2: { file: "soin-visage-2.jpg", alt: "Drainage lymphatique du visage", search: "facial massage face hands" },
  visage3: { file: "soin-visage-3.png", alt: "Drainage lymphatique du visage", search: "facial massage face hands" },
  miracle: { file: "soin-miracle-face.jpg", alt: "Miracle Face, drainage du visage", search: "face lymphatic massage cheek jaw hands", fallback: "visage" },
  remodelage: { file: "soin-remodelage.jpg", alt: "Remodelage du corps", search: "body sculpting massage thigh hands oil", fallback: "drainage2" },
  apropos: { file: "apropos.png", alt: "Portrait de la praticienne", search: "PHOTO RÉELLE de la praticienne (portrait, lumière douce, tons chauds)" },
  citation: { file: "citation.jpg", alt: "Mains sur les jambes pendant un soin", search: "massage hands legs oil soft light wide" },
  atelier: { file: "atelier.jpg", alt: "Cabine de soin lumineuse", search: "spa treatment room beige linen minimal" },
} as const;

export type ImageKey = keyof typeof IMAGES;

/** Retourne le chemin public si le fichier existe, sinon null. Serveur uniquement. */
export function resolveImage(key: ImageKey): { src: string; alt: string } | null {
  const { file, alt } = IMAGES[key];
  const exists = fs.existsSync(path.join(process.cwd(), "public", "images", file));
  if (exists) return { src: `/images/${file}`, alt };
  const repli = "fallback" in IMAGES[key] ? (IMAGES[key] as { fallback: ImageKey }).fallback : null;
  return repli ? resolveImage(repli) : null;
}
