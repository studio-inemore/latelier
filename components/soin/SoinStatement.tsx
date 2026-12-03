"use client";

import Image from "next/image";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";

type Photo = { src: string; alt: string } | null;

function Word({ word, i, n, progress, reduce }: { word: string; i: number; n: number; progress: MotionValue<number>; reduce: boolean }) {
  const start = (i / n) * 0.8;
  const opacity = useTransform(progress, [start, start + 0.8 / n + 0.05], [0.15, 1]);
  return (
    <>
      <motion.span style={{ opacity: reduce ? 1 : opacity }} className="inline-block">
        {word}
      </motion.span>{" "}
    </>
  );
}

export default function SoinStatement({ accroche, texte, photo, largeTexte = false }: { accroche: string; texte: string[]; photo: Photo; largeTexte?: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = !!useReducedMotion();
  const words = accroche.split(" ");
  const media = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(media.scrollYProgress, [0, 1], ["9%", "-9%"]);
  const text = useScroll({ target: ref, offset: ["start 75%", "center 45%"] });

  return (
    <section ref={ref} aria-label="Le soin" className="px-6 py-28 lg:px-12 lg:py-44">
      <div className="mx-auto grid max-w-[1400px] grid-cols-1 items-center gap-14 lg:grid-cols-12 lg:gap-10">
        <div className="relative lg:col-span-5">
          <div className="relative aspect-[4/5] overflow-hidden bg-sable rounded-[1.25rem] lg:rounded-[1.75rem]">
            {photo ? (
              <motion.div style={{ y: reduce ? 0 : y }} className="absolute -inset-y-[10%] inset-x-0">
                <Image src={photo.src} alt={photo.alt} fill sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover" />
              </motion.div>
            ) : (
              <p className="absolute bottom-6 left-6 font-display text-[1.3rem] italic leading-snug text-brun font-medium">Photo à déposer</p>
            )}
          </div>
        </div>

        <div className="lg:col-span-6 lg:col-start-7">
          <p className="font-display text-[1.3rem] italic leading-snug text-brun font-medium">Le soin</p>
          <p className="mt-6 font-display text-[2.1rem] font-light leading-[1.14] text-cacao sm:text-5xl lg:text-[3.4rem]">
            {words.map((w, i) => (
              <Word key={i} word={w} i={i} n={words.length} progress={text.scrollYProgress} reduce={reduce} />
            ))}
          </p>
          <details className="group mt-12 border-t border-brun/20 pt-5">
            <summary className="flex cursor-pointer list-none items-center justify-between font-display text-[1.3rem] italic leading-snug text-brun [&::-webkit-details-marker]:hidden font-medium">
              En savoir plus
              <span aria-hidden className="text-2xl text-terre transition-transform duration-300 group-open:rotate-45">+</span>
            </summary>
            <div className={`mt-5 space-y-4 text-[0.92rem] leading-relaxed text-cacao/75 ${largeTexte ? "" : "max-w-[52ch]"}`}>
              {texte.map((t) => (<p key={t}>{t}</p>))}
            </div>
          </details>
        </div>
      </div>
    </section>
  );
}
