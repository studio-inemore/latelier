"use client";

import { motion } from "framer-motion";
import { Clock, House, Info, MapPin, SealCheck } from "@phosphor-icons/react";
import { PAS_DE_GROSSESSE } from "@/lib/contre-indications";

export default function SoinPratique({ duree, zone, methode }: { duree: string; zone: string; methode: string }) {
  const items = [
    { Icon: House, k: "Lieu", v: "Cabinet ou domicile" },
    { Icon: MapPin, k: "Zone", v: zone },
    { Icon: Clock, k: "Durée", v: duree },
    { Icon: SealCheck, k: "Méthode", v: methode },
  ];
  return (
    <section aria-label="En pratique" className="px-3 lg:px-5">
      <div className="bg-sable/60 px-6 py-16 lg:px-12 lg:py-24 rounded-[1.25rem] lg:rounded-[1.75rem]">
        <ul className="mx-auto grid max-w-[1400px] gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {items.map(({ Icon, k, v }, i) => (
            <motion.li
              key={k}
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-8% 0px" }}
              transition={{ type: "spring", stiffness: 80, damping: 20, delay: i * 0.1 }}
              className="flex flex-col items-center text-center lg:items-start lg:text-left"
            >
              <Icon size={34} weight="light" className="text-terre" aria-hidden />
              <p className="mt-6 font-display text-[1.3rem] italic leading-snug text-brun font-medium">{k}</p>
              <p className="mt-2 font-display text-2xl leading-snug text-cacao">{v}</p>
            </motion.li>
          ))}
        </ul>
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ type: "spring", stiffness: 80, damping: 20, delay: 0.3 }}
          className="mx-auto mt-14 flex max-w-[1400px] items-center gap-4 border-t border-brun/20 pt-8 font-display text-[1.5rem] italic text-cacao font-medium"
        >
          <Info size={26} weight="light" className="shrink-0 text-terre" aria-hidden />
          {PAS_DE_GROSSESSE}
        </motion.p>
      </div>
    </section>
  );
}
