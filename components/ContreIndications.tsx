"use client";

import { motion } from "framer-motion";
import { FileText, Info, Prohibit } from "@phosphor-icons/react";
import { CI_CERTIFICAT, CI_CERTIFICAT_INTRO, CI_DIFFERER, CI_DIFFERER_INTRO, CI_NOTE, PAS_DE_GROSSESSE } from "@/lib/contre-indications";

const spring = { type: "spring", stiffness: 80, damping: 20 } as const;

function Liste({ titre, intro, items, Icon, delay }: { titre: string; intro: string; items: string[]; Icon: typeof FileText; delay: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-6% 0px" }}
      transition={{ ...spring, delay }}
      className="bg-creme/70 p-8 lg:p-10 rounded-[1.25rem] lg:rounded-[1.75rem]"
    >
      <div className="flex items-center gap-4">
        <span className="flex h-12 w-12 items-center justify-center rounded-full border border-terre/60 text-terre">
          <Icon size={24} weight="light" aria-hidden />
        </span>
        <h3 className="font-display text-[1.9rem] leading-tight text-cacao">{titre}</h3>
      </div>
      <p className="mt-5 text-[0.95rem] leading-relaxed text-cacao/75">{intro}</p>
      <ul className="mt-6">
        {items.map((t, i) => (
          <motion.li
            key={t}
            initial={{ opacity: 0, x: -14 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-4% 0px" }}
            transition={{ ...spring, delay: delay + i * 0.05 }}
            className="flex gap-4 border-t border-brun/20 py-3.5"
          >
            <span className="mt-[0.7rem] h-1.5 w-1.5 shrink-0 rounded-full bg-terre" aria-hidden />
            <span className="font-display text-[1.3rem] leading-snug text-cacao">{t}</span>
          </motion.li>
        ))}
      </ul>
    </motion.div>
  );
}

export default function ContreIndications() {
  return (
    <section id="contre-indications" aria-labelledby="ci-title" className="px-3 py-3 lg:px-5 lg:py-5">
      <div className="bg-sable/60 px-6 py-20 lg:px-12 lg:py-28 rounded-[1.25rem] lg:rounded-[1.75rem]">
        <div className="mx-auto max-w-[1400px]">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-8% 0px" }} transition={spring} className="max-w-[46rem]">
            <p className="font-display text-[1.3rem] italic text-brun font-medium">Avant votre séance</p>
            <h2 id="ci-title" className="mt-3 font-display text-4xl font-light leading-[1.05] tracking-tight text-cacao lg:text-6xl">
              Contre-<em className="font-normal italic text-brun">indications</em> au drainage lymphatique Renata®
            </h2>
          </motion.div>

          <div className="mt-14 grid gap-6 lg:grid-cols-2">
            <Liste titre="Certificat médical" intro={CI_CERTIFICAT_INTRO} items={CI_CERTIFICAT} Icon={FileText} delay={0} />
            <Liste titre="Soin à reporter" intro={CI_DIFFERER_INTRO} items={CI_DIFFERER} Icon={Prohibit} delay={0.12} />
          </div>

          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ ...spring, delay: 0.2 }} className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-brun/20 pt-8">
            <p className="flex items-center gap-3 font-display text-[1.5rem] italic text-cacao font-medium">
              <Info size={26} weight="light" className="shrink-0 text-terre" aria-hidden />
              {PAS_DE_GROSSESSE}
            </p>
            <p className="text-[0.95rem] text-cacao/75">{CI_NOTE}</p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
