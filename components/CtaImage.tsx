"use client";

import Image from "next/image";
import { motion } from "framer-motion";

type Photo = { src: string; alt: string } | null;

export default function CtaImage({ photo }: { photo: Photo }) {
  return (
    <section aria-label="Réserver" className="px-3 pb-16 pt-3 lg:px-5 lg:pb-28 lg:pt-5">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-8% 0px" }}
        transition={{ type: "spring", stiffness: 70, damping: 20 }}
        className="mx-auto grid max-w-[1300px] overflow-hidden bg-sable/60 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.3fr)] rounded-[1.25rem] lg:rounded-[1.75rem]"
      >
        <div className="relative min-h-[16rem] bg-sable md:min-h-[22rem]">
          {photo ? (
            <Image src={photo.src} alt={photo.alt} fill sizes="(min-width: 768px) 38vw, 100vw" className="object-cover" />
          ) : (
            <p className="absolute bottom-5 left-5 text-sm text-brun">Photo à déposer : atelier.jpg</p>
          )}
        </div>
        <div className="flex flex-col justify-center px-8 py-12 lg:px-16 lg:py-16">
          <p className="font-display text-[1.3rem] italic text-brun font-medium">Prenez rendez-vous</p>
          <h2 className="mt-3 font-display text-4xl font-light leading-[1.05] text-cacao lg:text-5xl">
            Réservez votre drainage lymphatique à Guérande chez <em className="font-normal italic text-brun">L&apos;Atelier Lift &amp; Drainage</em>
          </h2>
          <p className="mt-5 max-w-[46ch] text-[1rem] leading-relaxed text-cacao/75">
            Retrouvez légèreté et vitalité grâce à la méthode Renata França. Un soin ciblé pour détoxifier votre corps et affiner votre silhouette.
          </p>
          <div className="mt-8">
            <a href="/#reserver" className="inline-block rounded-full bg-cacao px-9 py-3.5 text-[0.95rem] font-medium text-creme transition duration-300 hover:bg-brun active:scale-[0.98]">Réserver mon soin</a>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
