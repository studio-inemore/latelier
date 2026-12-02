"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

export default function SoinDeroule({ etapes }: { etapes: { titre: string; texte: string }[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = !!useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 80%", "end 65%"] });
  const ligne = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section aria-labelledby="deroule-title" className="px-6 pb-28 lg:px-12 lg:pb-44">
      <div className="mx-auto max-w-[1400px]">
        <motion.h2
          id="deroule-title"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-8% 0px" }}
          transition={{ type: "spring", stiffness: 80, damping: 20 }}
          className="font-display text-5xl font-light leading-[1.02] tracking-tight text-cacao lg:text-7xl"
        >
          Déroulé de la <em className="font-normal italic text-brun">séance</em>
        </motion.h2>

        <div ref={ref} className="relative mt-16 lg:mt-24">
          {/* Fil qui se trace au scroll (grand écran) */}
          <div className="absolute left-0 right-0 top-5 hidden h-px bg-brun/20 lg:block" aria-hidden />
          <motion.div style={{ scaleX: reduce ? 1 : ligne }} className="absolute left-0 right-0 top-5 hidden h-px origin-left bg-terre lg:block" aria-hidden />

          <ol className="grid gap-12 lg:grid-cols-4 lg:gap-8">
            {etapes.map((e, i) => (
              <motion.li
                key={e.titre}
                initial={{ opacity: 0, y: 36 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-8% 0px" }}
                transition={{ type: "spring", stiffness: 80, damping: 20, delay: i * 0.12 }}
                className="relative"
              >
                <span className="relative z-10 flex h-10 w-10 items-center justify-center rounded-full border border-terre bg-creme font-display text-xl text-brun">{i + 1}</span>
                <h3 className="mt-6 font-display text-[1.9rem] leading-tight text-cacao">{e.titre}</h3>
                <p className="mt-3 max-w-[30ch] text-[0.98rem] leading-relaxed text-cacao/75">{e.texte}</p>
              </motion.li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
