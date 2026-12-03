"use client";

import { motion } from "framer-motion";
import { CalendarCheck, Car } from "@phosphor-icons/react";
import { SITE } from "@/lib/site";

const spring = { type: "spring", stiffness: 70, damping: 20 } as const;

export default function Lieux() {
  return (
    <section id="lieux" aria-labelledby="lieux-title" className="px-6 py-28 lg:px-12 lg:py-40">
      <div className="mx-auto max-w-[1400px]">
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-8% 0px" }} transition={spring} className="max-w-[46rem]">
          <p className="font-display text-[1.3rem] italic text-brun font-medium">Où me retrouver</p>
          <h2 id="lieux-title" className="mt-3 font-display text-5xl font-light leading-[1.02] tracking-tight text-cacao lg:text-7xl">
            <em className="font-normal italic text-brun">Chez vous</em>, en toute discrétion
          </h2>
        </motion.div>

        <div className="mt-14 grid gap-6 lg:grid-cols-2">
          <motion.article initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-8% 0px" }} transition={spring}
            className="flex flex-col bg-sable/55 p-9 lg:p-12 rounded-[1.25rem] lg:rounded-[1.75rem]">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-creme text-terre shadow-[0_14px_24px_-16px_rgba(58,42,34,0.5)]"><Car size={28} weight="light" aria-hidden /></span>
            <h3 className="mt-8 font-display text-4xl leading-tight text-cacao">À domicile, {SITE.zone.toLowerCase()}</h3>
            <p className="mt-4 max-w-[44ch] text-[1.05rem] leading-relaxed text-cacao/75">Je me déplace chez vous pour chaque soin. Les frais de déplacement sont calculés au kilomètre et indiqués avant le règlement.</p>
            <ul className="mt-6 flex flex-wrap gap-2.5">
              <li className="flex items-center gap-2 rounded-full border border-brun/30 px-4 py-2 text-[0.92rem] text-cacao"><CalendarCheck size={18} weight="light" className="text-terre" aria-hidden />Tous les jours, de 9h à 19h</li>
            </ul>
            <div className="mt-auto pt-10">
              <a href="/#reserver" data-lieu="domicile" className="rounded-full bg-cacao px-8 py-3.5 text-[0.95rem] font-medium text-creme transition duration-300 hover:bg-brun active:scale-[0.98]">Réserver à domicile</a>
            </div>
          </motion.article>

          <motion.article initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-8% 0px" }} transition={{ ...spring, delay: 0.12 }}
            className="flex flex-col bg-sable/55 p-9 lg:mt-14 lg:p-12 rounded-[1.25rem] lg:rounded-[1.75rem]">
            <h3 className="font-display text-4xl leading-tight text-cacao">Le déroulé d&apos;une visite</h3>
            <ul className="mt-6 space-y-4 text-[1.05rem] leading-relaxed text-cacao/75">
              <li>Vous choisissez votre soin et votre créneau en ligne.</li>
              <li>Vous indiquez votre adresse : les frais de déplacement sont calculés automatiquement.</li>
              <li>La praticienne se déplace avec tout le nécessaire pour le soin.</li>
              <li>Vous pouvez décaler ou annuler jusqu&apos;à 48 h avant le rendez-vous.</li>
            </ul>
          </motion.article>
        </div>
      </div>
    </section>
  );
}
