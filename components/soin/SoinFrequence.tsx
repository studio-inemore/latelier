"use client";

import { motion } from "framer-motion";
import { ArrowsClockwise, Confetti, Leaf, Lightning, type Icon } from "@phosphor-icons/react";

type Item = { icone: "activer" | "entretenir" | "saison" | "evenement"; titre: string; texte: string };
const ICONES: Record<Item["icone"], Icon> = { activer: Lightning, entretenir: ArrowsClockwise, saison: Leaf, evenement: Confetti };
const FORMES = [
  "rounded-[1.25rem] lg:rounded-[1.75rem]",
  "rounded-[1.25rem] lg:rounded-[1.75rem]",
  "rounded-[1.25rem] lg:rounded-[1.75rem]",
  "rounded-[1.25rem] lg:rounded-[1.75rem]",
];

export default function SoinFrequence({ items }: { items: Item[] }) {
  return (
    <section aria-labelledby="freq-title" className="px-6 pb-28 lg:px-12 lg:pb-44">
      <div className="mx-auto max-w-[1400px]">
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-8% 0px" }} transition={{ type: "spring", stiffness: 80, damping: 20 }} className="max-w-[52rem]">
          <p className="font-display text-[1.3rem] italic text-brun font-medium">À chacune son rythme</p>
          <h2 id="freq-title" className="mt-3 font-display text-5xl font-light leading-[1.02] tracking-tight text-cacao lg:text-7xl">
            À quelle <em className="font-normal italic text-brun">fréquence</em> venir ?
          </h2>
        </motion.div>

        <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((it, i) => {
            const Ico = ICONES[it.icone];
            return (
              <motion.li
                key={it.titre}
                initial={{ opacity: 0, y: 44 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-8% 0px" }}
                transition={{ type: "spring", stiffness: 70, damping: 20, delay: i * 0.1 }}
                whileHover={{ y: -6 }}
                className={`flex flex-col bg-sable/50 p-8 transition-colors duration-500 hover:bg-sable/80 ${FORMES[i % 4]} ${i % 2 === 1 ? "lg:mt-10" : ""}`}
              >
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-creme text-terre shadow-[0_14px_24px_-16px_rgba(58,42,34,0.5)]">
                  <Ico size={28} weight="light" aria-hidden />
                </span>
                <h3 className="mt-8 font-display text-[2rem] leading-tight text-cacao">{it.titre}</h3>
                <p className="mt-3 text-[0.98rem] leading-relaxed text-cacao/75">{it.texte}</p>
              </motion.li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
