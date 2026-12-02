"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";

type Photo = { src: string; alt: string } | null;
export type Autre = { slug: string; titre: string; kicker: string; photo: Photo };

const SHAPES = [
  "rounded-[1.25rem] lg:rounded-[1.75rem]",
  "rounded-[1.25rem] lg:rounded-[1.75rem]",
  "rounded-[1.25rem] lg:rounded-[1.75rem]",
];

export default function SoinAutres({ autres, titre = "Les autres", accent = "soins", base = "/soins" }: { autres: Autre[]; titre?: string; accent?: string; base?: string }) {
  return (
    <section aria-labelledby="autres" className="px-6 py-28 lg:px-12 lg:py-40">
      <div className="mx-auto max-w-[1400px]">
        <h2 id="autres" className="font-display text-4xl font-light text-cacao lg:text-6xl">
          {titre} <em className="font-normal italic text-brun">{accent}</em>
        </h2>
        <ul className="mt-12 grid gap-5 md:grid-cols-3">
          {autres.map((a, i) => (
            <motion.li
              key={a.slug}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-8% 0px" }}
              transition={{ type: "spring", stiffness: 70, damping: 20, delay: i * 0.1 }}
            >
              <Link href={`${base}/${a.slug}`} className="group block">
                <div className={`relative aspect-[4/5] overflow-hidden bg-sable ${SHAPES[i % 3]}`}>
                  {a.photo ? (
                    <Image src={a.photo.src} alt={a.photo.alt} fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-105" />
                  ) : (
                    <p className="absolute bottom-5 left-5 font-display text-[1.3rem] italic leading-snug text-brun font-medium">Photo à déposer</p>
                  )}
                </div>
                <div className="mt-6 flex items-end justify-between gap-4">
                  <div>
                    <p className="font-display text-[1.3rem] italic leading-snug text-brun font-medium">{a.kicker}</p>
                    <p className="mt-1 font-display text-3xl text-cacao transition-colors group-hover:text-brun">{a.titre}</p>
                  </div>
                  <span aria-hidden className="pb-1 text-2xl text-cacao transition-transform duration-300 group-hover:translate-x-2">&rarr;</span>
                </div>
              </Link>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
