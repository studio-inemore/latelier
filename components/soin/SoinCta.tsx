"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

type Photo = { src: string; alt: string } | null;

export default function SoinCta({ photo, titre, cta }: { photo: Photo; titre: string; cta: { href: string; label: string } }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);
  const scale = useTransform(scrollYProgress, [0, 1], [1.1, 1]);

  return (
    <section aria-label="Réserver" className="p-3 lg:p-5">
      <div ref={ref} className="relative flex min-h-[60dvh] items-center justify-center overflow-hidden bg-cacao px-6 py-24 text-center text-creme rounded-[1.25rem] lg:rounded-[1.75rem]">
        {photo && (
          <motion.div style={{ y, scale }} className="absolute -inset-y-[10%] inset-x-0">
            <Image src={photo.src} alt={photo.alt} fill sizes="100vw" className="object-cover" />
          </motion.div>
        )}
        <div className="absolute inset-0 bg-cacao/60" aria-hidden />
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ type: "spring", stiffness: 70, damping: 20 }} className="relative z-10">
          <p className="font-display text-[1.3rem] italic leading-snug text-sable font-medium">{titre}</p>
          <p className="mt-5 font-display text-4xl font-normal leading-[1.02] lg:text-5xl max-w-[26ch] mx-auto">
            Réservez votre drainage lymphatique à Guérande chez <em className="font-normal italic text-sable">L&apos;Atelier Lift &amp; Drainage</em>
          </p>
          <p className="mx-auto mt-5 max-w-[44ch] text-[1rem] text-creme/80">Retrouvez légèreté et vitalité grâce à la méthode Renata França. Un soin ciblé pour détoxifier votre corps et affiner votre silhouette.</p>
          <Link href={cta.href} className="mt-10 inline-block rounded-full bg-creme px-10 py-4 text-[0.95rem] font-medium text-cacao transition duration-300 hover:bg-sable active:scale-[0.98]">{cta.label}</Link>
        </motion.div>
      </div>
    </section>
  );
}
