"use client";

import { motion } from "framer-motion";
import { Check } from "@phosphor-icons/react";

export default function SoinDescription({ description, bienfaits }: { description: string; bienfaits: string[] }) {
  return (
    <section aria-labelledby="desc-title" className="px-6 pb-28 lg:px-12 lg:pb-44">
      <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-10">
        <motion.div
          className="lg:col-span-5"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-8% 0px" }}
          transition={{ type: "spring", stiffness: 80, damping: 20 }}
        >
          <h2 id="desc-title" className="font-display text-5xl font-light leading-[1.02] tracking-tight text-cacao lg:text-7xl">
            Description et <em className="font-normal italic text-brun">bienfaits</em>
          </h2>
          <p className="mt-8 max-w-[44ch] text-[1.05rem] leading-relaxed text-cacao/75">{description}</p>
        </motion.div>

        <div className="bg-sable/55 p-8 lg:col-span-6 lg:col-start-7 lg:p-14 rounded-[1.25rem] lg:rounded-[1.75rem]">
          <ul>
            {bienfaits.map((b, i) => (
              <motion.li
                key={b}
                initial={{ opacity: 0, x: 24 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-6% 0px" }}
                transition={{ type: "spring", stiffness: 90, damping: 20, delay: i * 0.1 }}
                className="flex items-center gap-5 border-b border-brun/20 py-6 first:pt-0 last:border-b-0 last:pb-0"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-terre/60 text-terre">
                  <Check size={18} weight="light" aria-hidden />
                </span>
                <span className="font-display text-[1.7rem] leading-snug text-cacao">{b}</span>
              </motion.li>
            ))}
          </ul>
          <p className="mt-8 text-[0.9rem] text-cacao/75">Les effets varient d&apos;une personne à l&apos;autre.</p>
        </div>
      </div>
    </section>
  );
}
