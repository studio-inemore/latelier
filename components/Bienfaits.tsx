"use client";

import Image from "next/image";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Footprints, Leaf, PersonSimpleRun, ShieldCheck, Sparkle, Star, type Icon } from "@phosphor-icons/react";
import { BIENFAITS, type Bienfait } from "@/lib/bienfaits";

const ICONES: Record<Bienfait["icone"], Icon> = { jambes: Footprints, ventre: Leaf, peau: Sparkle, organisme: ShieldCheck, sport: PersonSimpleRun, technique: Star };
const spring = { type: "spring", stiffness: 70, damping: 20 } as const;

function Pastille({ Ico }: { Ico: Icon }) {
  return (
    <motion.div whileHover={{ scale: 1.07 }} className="relative flex h-[5.5rem] w-[5.5rem] shrink-0 items-center justify-center rounded-full bg-creme shadow-[0_18px_30px_-20px_rgba(58,42,34,0.45)]">
      <svg viewBox="0 0 88 88" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden>
        <circle cx="44" cy="44" r="42" fill="none" stroke="currentColor" strokeWidth="1" className="text-brun/15" />
        <motion.circle
          cx="44" cy="44" r="42" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" className="text-terre"
          initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true, margin: "-10% 0px" }} transition={{ duration: 1.6, ease: "easeOut" }}
        />
      </svg>
      <Ico size={34} weight="light" className="text-terre" aria-hidden />
    </motion.div>
  );
}

function Item({ b, gauche }: { b: Bienfait; gauche: boolean }) {
  const Ico = ICONES[b.icone];
  return (
    <motion.li
      initial={{ opacity: 0, x: gauche ? -48 : 48, y: 16 }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, margin: "-12% 0px" }}
      transition={spring}
      className={`flex items-start gap-6 ${gauche ? "lg:flex-row-reverse lg:text-right" : ""}`}
    >
      <Pastille Ico={Ico} />
      <div className="pt-2">
        <h3 className="font-display text-[1.8rem] leading-tight text-cacao lg:text-[2.1rem]">{b.titre}</h3>
        <p className="mt-3 max-w-[38ch] text-[1rem] leading-relaxed text-cacao/75 lg:inline-block">{b.texte}</p>
      </div>
    </motion.li>
  );
}

export default function Bienfaits() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = !!useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 70%", "end 60%"] });
  const ligne = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const gauche = BIENFAITS.filter((_, i) => i % 2 === 0);
  const droite = BIENFAITS.filter((_, i) => i % 2 === 1);

  return (
    <section id="bienfaits" aria-labelledby="bienfaits-title" className="px-3 py-3 lg:px-5 lg:py-5">
      <div className="relative overflow-hidden bg-sable/45 px-6 py-24 lg:px-12 lg:py-36 rounded-[1.25rem] lg:rounded-[1.75rem]">
        {/* Monogramme en filigrane */}
        <Image src="/images/monogramme-brun.png" alt="" width={420} height={190} aria-hidden className="pointer-events-none absolute -right-10 top-10 w-[18rem] opacity-[0.07] lg:right-16 lg:top-16 lg:w-[26rem]" />

        <div className="relative mx-auto max-w-[1300px]">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-8% 0px" }} transition={spring} className="text-center">
            <p className="font-display text-[1.3rem] italic text-brun font-medium">Ce que le soin vous apporte</p>
            <h2 id="bienfaits-title" className="mx-auto mt-4 max-w-[20ch] font-display text-5xl font-light leading-[1.02] tracking-tight text-cacao lg:max-w-none lg:text-7xl">
              Les bienfaits du <em className="font-normal italic text-brun">drainage lymphatique</em>
            </h2>
          </motion.div>

          <div ref={ref} className="relative mt-20 lg:mt-28">
            {/* Axe central qui se trace au scroll */}
            <div className="absolute bottom-0 left-1/2 top-0 hidden w-px -translate-x-1/2 bg-brun/15 lg:block" aria-hidden />
            <motion.div style={{ scaleY: reduce ? 1 : ligne }} className="absolute bottom-0 left-1/2 top-0 hidden w-px origin-top -translate-x-1/2 bg-terre lg:block" aria-hidden />

            <ul className="grid gap-14 lg:hidden">
              {BIENFAITS.map((b) => (
                <Item key={b.titre} b={b} gauche={false} />
              ))}
            </ul>

            <div className="hidden grid-cols-2 gap-x-32 lg:grid">
              <ul className="flex flex-col gap-24">
                {gauche.map((b) => (
                  <Item key={b.titre} b={b} gauche />
                ))}
              </ul>
              <ul className="mt-24 flex flex-col gap-24">
                {droite.map((b) => (
                  <Item key={b.titre} b={b} gauche={false} />
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
