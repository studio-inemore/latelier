"use client";

import { motion } from "framer-motion";
import { ArrowsClockwise, Barbell, Drop, Eye, Feather, FlowerLotus, Heartbeat, Leaf, Ruler, Sparkle, Stethoscope, Waves, Star, type Icon } from "@phosphor-icons/react";
import { BIENFAITS_METHODE, BIENFAITS_METHODE_INTRO, type BienfaitMethode } from "@/lib/bienfaits-methode";

const ICONES: Record<BienfaitMethode["icone"], Icon> = {
  silhouette: Ruler, legerete: Feather, eau: Drop, circulation: Heartbeat, cellulite: Waves, peau: Sparkle, detente: FlowerLotus, muscles: Barbell, operation: Stethoscope, digestion: Leaf, detox: ArrowsClockwise, visible: Eye, technique: Star,
};
const spring = { type: "spring", stiffness: 70, damping: 20 } as const;

export default function BienfaitsMethode({ description }: { description?: string }) {
  return (
    <section aria-labelledby="methode-title" className="px-3 pb-3 lg:px-5 lg:pb-5">
      <div className="rounded-[1.25rem] bg-sable/45 px-6 py-20 lg:rounded-[1.75rem] lg:px-12 lg:py-28">
        <div className="mx-auto max-w-[1400px]">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-8% 0px" }} transition={spring} className="max-w-[52rem]">
            <p className="font-display text-[1.3rem] italic text-brun font-medium">{BIENFAITS_METHODE_INTRO}</p>
            <h2 id="methode-title" className="mt-3 font-display text-4xl font-light leading-[1.05] tracking-tight text-cacao lg:text-6xl">
              Les bienfaits du drainage lymphatique <em className="font-normal italic text-brun">Méthode Renata França</em>
            </h2>
            {description && <p className="mt-6 max-w-[56ch] text-[1.02rem] leading-relaxed text-cacao/75">{description}</p>}
          </motion.div>

          <ul className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
            {BIENFAITS_METHODE.map((b, i) => {
              const Ico = ICONES[b.icone];
              return (
                <motion.li
                  key={b.titre}
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-6% 0px" }}
                  transition={{ ...spring, delay: (i % 3) * 0.1 }}
                  whileHover={{ y: -6 }}
                  className="group flex flex-col gap-5 rounded-[1.25rem] bg-creme p-7 shadow-[0_24px_40px_-32px_rgba(58,42,34,0.5)] transition-colors duration-500 hover:bg-cacao lg:flex-row lg:rounded-[1.5rem]"
                >
                  <span className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-sable/60 text-terre transition-colors duration-500 group-hover:bg-creme/10 group-hover:text-sable">
                    <svg viewBox="0 0 56 56" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden>
                      <motion.circle cx="28" cy="28" r="26.5" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round"
                        initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 1.4, delay: 0.2 + (i % 3) * 0.1, ease: "easeOut" }} />
                    </svg>
                    <Ico size={26} weight="light" aria-hidden />
                  </span>
                  <div>
                    <h3 className="font-display text-[1.6rem] leading-tight text-cacao transition-colors duration-500 group-hover:text-creme">{b.titre}</h3>
                    <p className="mt-2 text-[0.95rem] leading-relaxed text-cacao/75 transition-colors duration-500 group-hover:text-creme/75">{b.texte}</p>
                  </div>
                </motion.li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
