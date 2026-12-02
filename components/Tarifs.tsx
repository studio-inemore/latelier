"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { SEANCES, eur, type Prestation } from "@/lib/tarifs";
import { formuleSlug } from "@/lib/formules";

const TABS = [
  { id: "seance", label: "À la séance", items: SEANCES },
] as const;

const spring = { type: "spring", stiffness: 120, damping: 22 } as const;

function Ligne({ p, index }: { p: Prestation; index: number }) {
  const economie = p.prixUnitaire5 ? p.prixUnitaire5 - p.prix : 0;
  return (
    <motion.li
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ ...spring, delay: index * 0.07 }}
      className="grid gap-6 border-b border-brun/15 py-8 first:pt-0 sm:grid-cols-[1fr_auto] sm:items-center sm:gap-12"
    >
      <div>
        <h3 className="font-display text-2xl font-normal leading-snug text-cacao lg:text-[1.9rem]">{p.titre}</h3>
        <p className="mt-3 max-w-[52ch] text-[0.9rem] leading-relaxed text-cacao/75">{p.detail}</p>
        <p className="mt-4 font-display text-[1.3rem] italic leading-snug text-brun font-medium">
          {p.duree}
          {economie > 0 && (
            <span className="ml-4 normal-case tracking-normal text-brun">
              {eur(economie)} de moins que 5 séances à l&apos;unité
            </span>
          )}
        </p>
        <a href={`/prestations/${formuleSlug(p.id)}`} className="mt-5 inline-block border-b border-cacao/30 pb-0.5 text-[0.95rem] font-medium text-cacao/75 transition-colors hover:border-terre hover:text-brun">Voir le détail</a>
      </div>
      <div className="flex items-center justify-between gap-8 sm:flex-col sm:items-end sm:gap-4">
        <p className="font-display text-4xl font-light text-cacao lg:text-5xl">{eur(p.prix)}</p>
        <a
          href="#reserver"
          data-soin={p.id}
          className="rounded-full border border-cacao px-6 py-2.5 text-[0.95rem] font-medium text-cacao transition duration-300 hover:bg-cacao hover:text-creme active:scale-[0.98]"
        >
          Réserver
        </a>
      </div>
    </motion.li>
  );
}

export default function Tarifs() {
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("seance");
  const active = TABS.find((t) => t.id === tab)!;

  return (
    <section id="tarifs" aria-labelledby="tarifs-title" className="px-3 pb-3 lg:px-5 lg:pb-5">
      <div className="bg-sable/60 px-6 py-24 lg:px-12 lg:py-36 rounded-[1.25rem] lg:rounded-[1.75rem]">
        <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-16 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-32">
              <p className="font-display text-[1.3rem] italic leading-snug text-brun font-medium">Tarifs</p>
              <h2 id="tarifs-title" className="mt-5 font-display text-5xl font-light leading-[1.02] tracking-tight text-cacao lg:text-6xl">
                Séances et <em className="font-normal italic text-brun">cures</em>
              </h2>
              <p className="mt-6 max-w-[34ch] text-[0.95rem] leading-relaxed text-cacao/75">
                La cure étale quatre séances sur quatre mois, pour un résultat qui s&apos;installe dans la durée.
              </p>

              <div role="tablist" aria-label="Type de formule" className={`mt-10 ${TABS.length > 1 ? "inline-flex" : "hidden"} rounded-full border border-brun/25 p-1`}>
                {TABS.map((t) => (
                  <button
                    key={t.id}
                    role="tab"
                    aria-selected={tab === t.id}
                    onClick={() => setTab(t.id)}
                    className="relative rounded-full px-6 py-2.5 text-[0.95rem] font-medium"
                  >
                    {tab === t.id && (
                      <motion.span layoutId="tarif-pill" transition={spring} className="absolute inset-0 rounded-full bg-cacao" />
                    )}
                    <span className={`relative transition-colors ${tab === t.id ? "text-creme" : "text-cacao/75"}`}>{t.label}</span>
                  </button>
                ))}
              </div>

              <p className="mt-8 max-w-[34ch] text-[0.8rem] leading-relaxed text-cacao/75">
                À domicile sur la presqu&apos;île guérandaise (frais de déplacement au kilomètre). Paiement en ligne, cartes cadeaux acceptées.
              </p>
            </div>
          </div>

          <div className="lg:col-span-8">
            <AnimatePresence mode="wait">
              <motion.ul
                key={active.id}
                role="tabpanel"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.15 } }}
              >
                {active.items.map((p, i) => (
                  <Ligne key={p.id} p={p} index={i} />
                ))}
              </motion.ul>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
