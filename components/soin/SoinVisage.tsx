"use client";

import { motion } from "framer-motion";
import { Eye, Smiley, Sparkle, Sun, UserCircle, type Icon } from "@phosphor-icons/react";
import { VISAGE_RESULTATS, VISAGE_TEXTE, VISAGE_TITRE } from "@/lib/visage";

const ICONES: Record<(typeof VISAGE_RESULTATS)[number]["icone"], Icon> = { cernes: Eye, traits: Smiley, ovale: UserCircle, teint: Sun, mine: Sparkle };
const spring = { type: "spring", stiffness: 70, damping: 20 } as const;

export default function SoinVisage() {
  return (
    <section aria-labelledby="visage-title" className="px-3 py-3 lg:px-5 lg:py-5">
      <div className="rounded-[1.25rem] bg-cacao px-6 py-20 text-creme lg:rounded-[1.75rem] lg:px-12 lg:py-28">
        <div className="mx-auto grid max-w-[1400px] gap-12 lg:grid-cols-12 lg:gap-10">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-8% 0px" }} transition={spring} className="lg:col-span-5">
            <p className="font-display text-[1.3rem] italic text-sable font-medium">Du corps au visage</p>
            <h2 id="visage-title" className="mt-3 font-display text-5xl font-normal leading-[1.02] tracking-tight lg:text-6xl">
              Le drainage du <em className="font-normal italic text-sable">visage</em>
            </h2>
            <p className="mt-8 max-w-[44ch] text-[1.02rem] leading-relaxed text-creme/75">{VISAGE_TEXTE}</p>
          </motion.div>

          <ul className="lg:col-span-6 lg:col-start-7">
            {VISAGE_RESULTATS.map((r, i) => {
              const Ico = ICONES[r.icone];
              return (
                <motion.li
                  key={r.titre}
                  initial={{ opacity: 0, x: 28 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: "-6% 0px" }}
                  transition={{ ...spring, delay: i * 0.08 }}
                  className="flex items-center gap-5 border-t border-creme/15 py-5 first:border-t-0 first:pt-0"
                >
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-sable/50 text-sable">
                    <Ico size={26} weight="light" aria-hidden />
                  </span>
                  <span>
                    <span className="block font-display text-[1.7rem] leading-tight">{r.titre}</span>
                    <span className="mt-0.5 block font-display text-[1.15rem] italic text-sable/80 font-medium">{r.texte}</span>
                  </span>
                </motion.li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
