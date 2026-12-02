"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";

type Photo = { src: string; alt: string } | null;
export type Soin = { slug: string; titre: string; kicker: string; resume: string; href: string };

const spring = { type: "spring", stiffness: 70, damping: 20 } as const;

export default function SoinCard({
  soin,
  photo,
  index,
  card,
  arc,
  offset,
}: {
  soin: Soin;
  photo: Photo;
  index: number;
  /** Forme asymétrique de la carte */
  card: string;
  /** Forme asymétrique de la photo */
  arc: string;
  /** Décalage vertical pour le rythme (grand écran) */
  offset: string;
}) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-8% 0px" }}
      transition={{ ...spring, delay: index * 0.1 }}
      className={`group flex flex-col overflow-hidden bg-sable/45 transition-colors duration-500 hover:bg-sable/70 ${card} ${offset}`}
    >
      <div className={`relative aspect-[5/4.4] overflow-hidden bg-sable ${arc}`}>
        {photo ? (
          <Image
            src={photo.src}
            alt={photo.alt}
            fill
            sizes="(min-width: 1024px) 24vw, (min-width: 640px) 45vw, 100vw"
            className="object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-105"
          />
        ) : (
          <p className="absolute bottom-5 left-5 font-display text-[1.3rem] italic leading-snug text-brun font-medium">Photo à déposer</p>
        )}
      </div>

      <div className="flex flex-1 flex-col items-center px-7 pb-9 pt-8 text-center">
        <p className="font-display text-[1.3rem] italic leading-snug text-brun font-medium">{soin.kicker}</p>
        <h3 className="mt-3 font-display text-[1.75rem] leading-tight text-cacao">{soin.titre}</h3>
        <span className="mt-5 h-px w-12 bg-brun/40" aria-hidden />
        <p className="mt-5 max-w-[30ch] flex-1 text-[0.86rem] leading-relaxed text-cacao/75">{soin.resume}</p>
        <Link
          href={soin.href}
          className="mt-8 rounded-full border border-cacao/60 px-7 py-2.5 text-[0.95rem] font-medium text-cacao transition duration-300 hover:border-cacao hover:bg-cacao hover:text-creme active:scale-[0.98]"
        >
          Découvrir
        </Link>
      </div>
    </motion.article>
  );
}
