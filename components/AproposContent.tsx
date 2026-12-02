"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { EnvelopeSimple, Medal, FacebookLogo, House, InstagramLogo, MapPin, Phone, SealCheck, TiktokLogo } from "@phosphor-icons/react";
import { SITE } from "@/lib/site";

type Photo = { src: string; alt: string } | null;
type Lien = { id: "instagram" | "facebook" | "tiktok" | "email" | "tel"; label: string; href: string; reseau: boolean };

const ICONES = { instagram: InstagramLogo, facebook: FacebookLogo, tiktok: TiktokLogo, email: EnvelopeSimple, tel: Phone } as const;
const spring = { type: "spring", stiffness: 70, damping: 20 } as const;
const view = { once: true, margin: "-10% 0px" } as const;

const ATOUTS = [
  { Icon: SealCheck, texte: `Certifiée ${SITE.certification}` },
  { Icon: MapPin, texte: "Cabinet à Saint-Nazaire" },
  { Icon: House, texte: `À domicile, ${SITE.zone.toLowerCase()}` },
];

export default function AproposContent({ photo, liens }: { photo: Photo; liens: Lien[] }) {
  return (
    <section id="a-propos" aria-labelledby="apropos-title" className="px-6 py-28 lg:px-12 lg:py-40">
      <div className="mx-auto grid max-w-[1400px] grid-cols-1 items-center gap-16 lg:grid-cols-12 lg:gap-10">
        <motion.div initial={{ opacity: 0, y: 48 }} whileInView={{ opacity: 1, y: 0 }} viewport={view} transition={spring} className="relative lg:col-span-5 lg:col-start-1">
          <div className="relative aspect-[4/5] overflow-hidden rounded-t-[12rem] rounded-b-[1.25rem] bg-sable">
            {photo ? (
              <Image src={photo.src} alt={photo.alt} fill sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover" />
            ) : (
              <p className="absolute bottom-6 left-6 text-sm text-brun">Photo à déposer : apropos.jpg</p>
            )}
          </div>
          <Image src="/images/monogramme-brun.png" alt="" width={220} height={100} aria-hidden className="absolute -right-4 -top-6 w-28 opacity-30 lg:-right-10 lg:w-36" />
          <motion.div
            initial={{ opacity: 0, scale: 0.8, rotate: -6 }}
            whileInView={{ opacity: 1, scale: 1, rotate: -3 }}
            viewport={view}
            transition={{ ...spring, delay: 0.5 }}
            className="absolute -bottom-6 left-4 lg:-left-10"
          >
            <motion.div
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="flex items-center gap-3 rounded-full bg-creme py-3 pl-3 pr-7 shadow-[0_24px_40px_-20px_rgba(58,42,34,0.45)]"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-terre text-creme">
                <Medal size={26} weight="light" aria-hidden />
              </span>
              <span className="font-display text-[1.6rem] italic leading-none text-cacao font-medium">Ancienne coach sportive</span>
            </motion.div>
          </motion.div>
        </motion.div>

        <div className="lg:col-span-6 lg:col-start-7">
          <motion.div initial={{ opacity: 0, y: 36 }} whileInView={{ opacity: 1, y: 0 }} viewport={view} transition={{ ...spring, delay: 0.1 }}>
            <p className="font-display text-[1.3rem] italic text-brun font-medium">À propos</p>
            <h2 id="apropos-title" className="mt-4 font-display text-5xl font-light leading-[1.02] tracking-tight text-cacao lg:text-7xl">
              {SITE.owner.split(" ")[0]} <em className="font-normal italic text-brun">{SITE.owner.split(" ").slice(1).join(" ")}</em>
            </h2>
            <p className="mt-5 font-display text-2xl italic text-cacao/80">Praticienne en drainage lymphatique</p>
            <p className="mt-8 max-w-[48ch] text-[1.05rem] leading-relaxed text-cacao/75">
              Certifiée {SITE.certification}, je vous reçois à Saint-Nazaire ou je me déplace chez vous, sur la presqu&apos;île guérandaise, pour un drainage lymphatique sur mesure du corps et du visage.
            </p>
          </motion.div>

          <ul className="mt-10 flex flex-wrap gap-3">
            {ATOUTS.map(({ Icon, texte }, i) => (
              <motion.li key={texte} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={view} transition={{ ...spring, delay: 0.15 + i * 0.1 }}
                className="flex items-center gap-3 rounded-full border border-brun/25 px-5 py-3 text-[0.95rem] text-cacao">
                <Icon size={22} weight="light" className="text-terre" aria-hidden />
                {texte}
              </motion.li>
            ))}
          </ul>

          {liens.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={view} transition={{ ...spring, delay: 0.3 }} className="mt-14 border-t border-brun/20 pt-8">
              <p className="font-display text-[1.3rem] italic text-brun font-medium">Retrouvez-moi</p>
              <ul className="mt-5 flex flex-wrap gap-3">
                {liens.map((l) => {
                  const Ico = ICONES[l.id];
                  return (
                    <li key={l.id}>
                      <a href={l.href} {...(l.reseau ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                        className="group flex items-center gap-3 rounded-full bg-sable/60 py-2.5 pl-3 pr-6 text-[0.95rem] font-medium text-cacao transition duration-300 hover:bg-cacao hover:text-creme">
                        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-creme text-terre transition-colors group-hover:text-cacao">
                          <Ico size={20} weight="light" aria-hidden />
                        </span>
                        {l.label}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
}
