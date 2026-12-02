"use client";

import { motion } from "framer-motion";
import { ArrowsClockwise, CalendarCheck, Drop, Footprints, House, Leaf, PersonArmsSpread, Smiley, Tag, Timer, type Icon } from "@phosphor-icons/react";

export type Effet = { titre: string; texte: string; icone?: keyof typeof ICONES; puces?: string[] };

const ICONES = {
  jambes: Footprints, ventre: Leaf, corps: PersonArmsSpread, visage: Smiley, duree: Timer, eau: Drop, lieu: House, calendrier: CalendarCheck, cycle: ArrowsClockwise, tarif: Tag,
} as const satisfies Record<string, Icon>;

export default function SoinEffets({ effets, note = "Les effets varient d'une personne à l'autre." }: { effets: Effet[]; note?: string | null }) {
  return (
    <section aria-label="Le soin en détail" className="px-6 pb-28 lg:px-12 lg:pb-44">
      <div className="mx-auto max-w-[1400px]">
        <div className="grid gap-5 md:grid-cols-3">
          {effets.map((e, i) => {
            const Ico = ICONES[e.icone ?? "corps"];
            return (
              <motion.div
                key={e.titre}
                initial={{ opacity: 0, y: 48 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-8% 0px" }}
                transition={{ type: "spring", stiffness: 70, damping: 20, delay: i * 0.12 }}
                whileHover={{ y: -8 }}
                className={`group relative flex min-h-[23rem] flex-col justify-between overflow-hidden rounded-[1.25rem] bg-sable/55 p-9 transition-colors duration-500 hover:bg-cacao lg:rounded-[1.75rem] lg:p-10 ${i === 1 ? "md:mt-12" : ""}`}
              >
                <span aria-hidden className="pointer-events-none absolute -right-2 -top-6 font-display text-[9rem] font-light leading-none text-brun/10 transition-colors duration-500 group-hover:text-creme/10">0{i + 1}</span>

                <span className="relative flex h-[4.5rem] w-[4.5rem] items-center justify-center rounded-full bg-creme text-terre shadow-[0_18px_30px_-18px_rgba(58,42,34,0.55)] transition-colors duration-500 group-hover:bg-terre group-hover:text-creme">
                  <svg viewBox="0 0 72 72" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden>
                    <motion.circle cx="36" cy="36" r="34.5" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" className="text-terre group-hover:text-creme/65"
                      initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 1.6, delay: 0.3 + i * 0.12, ease: "easeOut" }} />
                  </svg>
                  <Ico size={34} weight="light" aria-hidden />
                </span>

                <div className="relative mt-16">
                  <h3 className="font-display text-[2.3rem] leading-[1.05] text-cacao transition-colors duration-500 group-hover:text-creme">{e.titre}</h3>
                  <p className="mt-3 font-display text-[1.35rem] italic leading-snug text-brun transition-colors duration-500 group-hover:text-sable font-medium">{e.texte}</p>
                  {e.puces && (
                    <ul className="mt-6 flex flex-wrap gap-2">
                      {e.puces.map((p) => (
                        <li key={p} className="rounded-full border border-brun/30 px-4 py-1.5 text-[0.9rem] text-cacao transition-colors duration-500 group-hover:border-creme/35 group-hover:text-creme">{p}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
        {note && <p className="mt-8 text-center text-[0.85rem] text-cacao/75">{note}</p>}
      </div>
    </section>
  );
}
