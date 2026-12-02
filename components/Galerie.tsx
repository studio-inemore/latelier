"use client";

import Image from "next/image";
import { motion } from "framer-motion";

const IMAGES = [
  { src: "/images/soin-drainage.jpg", alt: "Drainage lymphatique du corps" },
  { src: "/images/soin-visage.jpg", alt: "Drainage lymphatique du visage" },
  { src: "/images/soin-jambe.jpg", alt: "Drainage lymphatique des jambes" },
  { src: "/images/soin-ventre.jpg", alt: "Massage drainant du ventre" },
  { src: "/images/soin-drainage-2.jpg", alt: "Gestes de drainage lymphatique" },
  { src: "/images/soin-jambe-2.jpg", alt: "Drainage lymphatique des jambes - détail" },
  { src: "/images/soin-jambe-3.jpg", alt: "Drainage lymphatique des jambes - ambiance" },
  { src: "/images/soin-ventre-2.png", alt: "Massage drainant du ventre - détail" },
  { src: "/images/soin-visage-2.jpg", alt: "Drainage lymphatique du visage - détail" },
  { src: "/images/soin-dos-3.jpg", alt: "Drainage lymphatique du dos - détail" },
  { src: "/images/soin-dos-4.jpg", alt: "Drainage lymphatique du dos - ambiance" },
  { src: "/images/soin-ventre-3.jpg", alt: "Massage drainant du ventre - ambiance" },
  { src: "/images/soin-visage-3.png", alt: "Drainage lymphatique du visage - ambiance" },
];

const spring = { type: "spring", stiffness: 70, damping: 20 } as const;

export default function Galerie() {
  return (
    <section id="galerie" aria-labelledby="galerie-title" className="px-6 py-28 lg:px-12 lg:py-40">
      <div className="mx-auto max-w-[1400px]">
        <header className="mx-auto max-w-[46rem] text-center">
          <p className="font-display text-[1.3rem] italic text-brun font-medium">L&apos;expérience</p>
          <h2 id="galerie-title" className="mt-4 font-display text-5xl font-light leading-[1.02] tracking-tight text-cacao lg:text-7xl">
            <em className="font-normal italic text-brun">Galerie</em> visuelle
          </h2>
          <p className="mx-auto mt-6 max-w-[48ch] text-[1rem] leading-relaxed text-cacao/75">
            Découvrez l&apos;expérience des soins à domicile et l&apos;ambiance apaisante des visites.
          </p>
        </header>

        <div className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:mt-24 lg:grid-cols-3">
          {IMAGES.map((img, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-8% 0px" }}
              transition={{ ...spring, delay: i * 0.1 }}
              className="relative aspect-[4/3] overflow-hidden rounded-[1.25rem] lg:rounded-[1.75rem] bg-sable/45"
            >
              <Image
                src={img.src}
                alt={img.alt}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover transition-transform duration-700 hover:scale-105"
              />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
