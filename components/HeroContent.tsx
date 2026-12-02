"use client";

import Image from "next/image";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { SITE } from "@/lib/site";

type Photo = { src: string; alt: string } | null;

const spring = { type: "spring", stiffness: 80, damping: 20 } as const;
const item = {
  hidden: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: spring },
};

const SOINS = [
  { titre: "Drainage du corps", slug: "drainage-lymphatique-corps" },
  { titre: "Corps et visage", slug: "drainage-lymphatique-corps-et-visage" },
  { titre: "Jambes", slug: "drainage-lymphatique-jambes" },
  { titre: "Ventre", slug: "massage-drainant-ventre" },
  { titre: "Miracle Face", slug: "miracle-face" },
  { titre: "Remodelage", slug: "remodelage" },
];

export default function HeroContent({ photo }: { photo: Photo }) {
  const frameRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: frameRef, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "12%"]);

  return (
    <section id="top" aria-labelledby="hero-title" className="p-3 lg:p-5">
      <div
        ref={frameRef}
        className="relative flex min-h-[calc(100dvh-1.5rem)] flex-col overflow-hidden bg-cacao lg:min-h-[calc(100dvh-2.5rem)] rounded-xl"
      >
        {/* Photo plein cadre : balise <img> optimisée (priority) pour le LCP, pas un fond CSS */}
        {photo && (
          <motion.div
            style={{ y }}
            initial={{ scale: 1.1 }}
            animate={{ scale: 1 }}
            transition={{ duration: 2.4, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0"
          >
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              priority
              sizes="100vw"
              className="object-cover object-[60%_50%]"
            />
          </motion.div>
        )}
        {/* Voile uni (aucun dégradé) pour garantir la lisibilité du texte */}
        <div className="absolute inset-0 bg-cacao/60" aria-hidden />
        {!photo && (
          <p className="absolute bottom-6 left-1/2 -translate-x-1/2 font-display text-[1.3rem] italic leading-snug text-sable/70 font-medium">
            Photo à déposer : hero.jpg
          </p>
        )}

        {/* Contenu centré */}
        <motion.div
          className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 pb-10 pt-32 text-center text-creme lg:pt-36"
          initial="hidden"
          animate="show"
          variants={{ show: { transition: { staggerChildren: 0.12, delayChildren: 0.2 } } }}
        >
          <motion.div variants={item}>
            <Image src="/images/monogramme-creme.png" alt="" width={120} height={54} className="mx-auto h-12 w-auto lg:h-14" priority />
          </motion.div>

          <motion.p variants={item} className="mt-8 flex items-center gap-4 font-display text-[1.3rem] italic leading-snug text-sable font-medium">
            <span className="h-px w-8 bg-sable/70" aria-hidden />
            Certifiée {SITE.certification}
            <span className="h-px w-8 bg-sable/70" aria-hidden />
          </motion.p>

          <motion.h1
            id="hero-title"
            variants={item}
            className="mt-7 max-w-[16ch] font-display text-[3.1rem] font-normal leading-[0.96] tracking-tight sm:text-7xl lg:max-w-none lg:text-[6.5rem]"
          >
            Drainage lymphatique
            <span className="block font-normal italic text-sable">visage &amp; corps</span>
          </motion.h1>

          <motion.p variants={item} className="mt-7 font-display text-xl italic text-creme/90 lg:text-2xl">
            {SITE.baseline}
          </motion.p>

          <motion.p variants={item} className="mt-5 max-w-[52ch] text-[0.95rem] font-normal leading-relaxed text-creme/80">
            Un drainage lymphatique manuel et sur mesure, du corps au visage.
          </motion.p>

          <motion.p variants={item} className="mt-5 font-display text-[1.3rem] italic leading-snug text-sable font-medium">
            Cabinet à Saint-Nazaire &middot; À domicile sur la presqu&apos;île guérandaise
          </motion.p>

          <motion.div variants={item} className="mt-10 flex flex-col items-center gap-5 sm:flex-row sm:gap-8">
            <a
              href="#reserver"
              className="rounded-full bg-creme px-9 py-4 text-[0.95rem] font-medium text-cacao transition duration-300 hover:bg-sable active:-translate-y-px active:scale-[0.98]"
            >
              Réserver un soin
            </a>
            <a
              href="#carte-cadeau"
              className="border-b border-creme/50 pb-1 text-[0.95rem] font-medium text-creme transition-colors hover:border-sable hover:text-sable"
            >
              Offrir une carte cadeau
            </a>
          </motion.div>
        </motion.div>

        {/* Bandeau des soins : liens internes, bon pour le maillage et la lisibilité */}
        <motion.nav
          aria-label="Nos soins"
          className="relative z-10 border-t border-creme/20 px-6 py-5 lg:px-16"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.1, duration: 0.8 }}
        >
          <ul className="mx-auto flex max-w-[1100px] flex-wrap items-center justify-center gap-x-8 gap-y-2 sm:justify-between">
            {SOINS.map((s) => (
              <li key={s.slug}>
                <a href={`/prestations/${s.slug}`} className="text-[0.95rem] font-medium text-creme/80 transition-colors hover:text-sable">
                  {s.titre}
                </a>
              </li>
            ))}
          </ul>
        </motion.nav>

        {/* Sceau rotatif, détail de finition */}
        <motion.div
          className="absolute bottom-24 right-8 z-10 hidden h-32 w-32 lg:block"
          animate={{ rotate: 360 }}
          transition={{ duration: 32, repeat: Infinity, ease: "linear" }}
          aria-hidden
        >
          <svg viewBox="0 0 120 120" className="h-full w-full">
            <defs>
              <path id="sceau" d="M60,60 m-46,0 a46,46 0 1,1 92,0 a46,46 0 1,1 -92,0" />
            </defs>
            <text className="fill-creme/85" style={{ fontSize: 8.6, letterSpacing: "0.34em", textTransform: "font-display text-[1.3rem] italic leading-snug" }}>
              <textPath href="#sceau">Méthode Renata França · Lift &amp; Drainage ·</textPath>
            </text>
          </svg>
        </motion.div>
      </div>
    </section>
  );
}
