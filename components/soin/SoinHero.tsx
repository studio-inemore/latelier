"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

type Photo = { src: string; alt: string } | null;
const ease = [0.22, 1, 0.36, 1] as const;

export default function SoinHero({ photo, kicker, titre, h1, intro, cta, parent }: { photo: Photo; kicker: string; titre: string; h1: string; intro: string; cta: { href: string; label: string }; parent?: { titre: string; href: string } }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "14%"]);
  const fade = useTransform(scrollYProgress, [0, 0.6], [1, 0]);

  return (
    <section aria-labelledby="soin-title" className="p-3 lg:p-5">
      <div ref={ref} className="relative flex min-h-[calc(100dvh-1.5rem)] flex-col items-center justify-center overflow-hidden bg-cacao px-6 pb-20 pt-36 text-center text-creme lg:min-h-[calc(100dvh-2.5rem)] rounded-xl">
        {photo && (
          <motion.div style={{ y }} initial={{ scale: 1.14 }} animate={{ scale: 1 }} transition={{ duration: 2.4, ease }} className="absolute inset-0">
            <Image src={photo.src} alt={photo.alt} fill priority sizes="100vw" className="object-cover" />
          </motion.div>
        )}
        <div className="absolute inset-0 bg-cacao/60" aria-hidden />

        <motion.div style={{ opacity: fade }} className="relative z-10 flex max-w-[62rem] flex-col items-center">
          <motion.nav initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} aria-label="Fil d'Ariane" className="font-display text-[1.3rem] italic leading-snug text-sable font-medium">
            <Link href="/" className="hover:text-creme">Accueil</Link>
            <span className="mx-3" aria-hidden>/</span>
            <Link href="/#soins" className="hover:text-creme">Soins</Link>
            {parent && (
              <>
                <span className="mx-3" aria-hidden>/</span>
                <Link href={parent.href} className="hover:text-creme">{parent.titre}</Link>
              </>
            )}
            <span className="mx-3" aria-hidden>/</span>
            <span aria-current="page" className="text-creme">{titre}</span>
          </motion.nav>

          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="mt-10 font-display text-[1.3rem] italic leading-snug text-sable font-medium">{kicker}</motion.p>

          <h1 id="soin-title" className="mt-5 flex flex-wrap justify-center gap-x-[0.28em] font-display text-[3.1rem] font-normal leading-[1] tracking-tight sm:text-7xl lg:text-[6.25rem]">
            {h1.split(" ").map((w, i) => (
              <span key={i} className="overflow-hidden pb-[0.12em]">
                <motion.span className="inline-block" initial={{ y: "115%" }} animate={{ y: 0 }} transition={{ duration: 1, delay: 0.45 + i * 0.08, ease }}>
                  {w}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.1, duration: 0.8 }} className="mt-7 font-display text-xl italic text-creme/90 lg:text-2xl">{intro}</motion.p>

          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.3, duration: 0.8 }} className="mt-10 flex flex-col items-center gap-5 sm:flex-row sm:gap-8">
            <Link href={cta.href} className="rounded-full bg-creme px-9 py-4 text-[0.95rem] font-medium text-cacao transition duration-300 hover:bg-sable active:scale-[0.98]">{cta.label}</Link>
            <a href="#tarifs-soin" className="border-b border-creme/50 pb-1 text-[0.95rem] font-medium text-creme transition-colors hover:border-sable hover:text-sable">Voir les tarifs</a>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
