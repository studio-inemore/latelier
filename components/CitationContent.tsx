"use client";

import Image from "next/image";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { SITE } from "@/lib/site";

type Photo = { src: string; alt: string } | null;

const QUOTE = "Mon objectif est de proposer des soins sur mesure qui sculptent, détoxifient la silhouette et améliorent la qualité de la peau.";
const WORDS = QUOTE.split(" ");

function Word({ word, i, progress, reduce }: { word: string; i: number; progress: MotionValue<number>; reduce: boolean }) {
  const start = 0.12 + (i / WORDS.length) * 0.62;
  const end = start + 0.62 / WORDS.length + 0.04;
  const opacity = useTransform(progress, [start, end], [0.14, 1]);
  return (
    <>
      <motion.span style={{ opacity: reduce ? 1 : opacity }} className="inline-block">
        {word}
      </motion.span>{" "}
    </>
  );
}

export default function CitationContent({ photo }: { photo: Photo }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = !!useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const scale = useTransform(scrollYProgress, [0, 1], [1.12, 1]);
  const signature = useTransform(scrollYProgress, [0.78, 0.9], [0, 1]);

  return (
    <section ref={ref} aria-label="Mot de la praticienne" className="relative h-[190vh] lg:h-[210vh]">
      <div className="sticky top-0 h-dvh p-3 lg:p-5">
        <div className="relative h-full overflow-hidden bg-cacao rounded-[1.25rem] lg:rounded-[1.75rem]">
          {photo && (
            <motion.div style={{ scale: reduce ? 1 : scale }} className="absolute inset-0">
              <Image src={photo.src} alt={photo.alt} fill sizes="100vw" className="object-cover" />
            </motion.div>
          )}
          <div className="absolute inset-0 bg-cacao/60" aria-hidden />
          {!photo && (
            <p className="absolute bottom-6 left-1/2 -translate-x-1/2 font-display text-[1.3rem] italic leading-snug text-sable/70 font-medium">
              Photo à déposer : citation.jpg
            </p>
          )}

          <figure className="relative z-10 flex h-full flex-col items-center justify-center px-8 text-center text-creme">
            <blockquote className="max-w-[28ch] font-display text-[1.7rem] font-normal leading-[1.3] sm:max-w-[32ch] sm:text-[2rem] lg:max-w-[36ch] lg:text-[2.5rem]">
              <span aria-hidden className="text-sable">&laquo;&nbsp;</span>
              {WORDS.map((w, i) => (
                <Word key={i} word={w} i={i} progress={scrollYProgress} reduce={reduce} />
              ))}
              <span aria-hidden className="text-sable">&nbsp;&raquo;</span>
            </blockquote>
            <motion.figcaption style={{ opacity: reduce ? 1 : signature }} className="mt-10 flex items-center gap-4 font-display text-[1.3rem] italic leading-snug text-sable font-medium">
              <span className="h-px w-8 bg-sable/70" aria-hidden />
              {SITE.owner}
              <span className="h-px w-8 bg-sable/70" aria-hidden />
            </motion.figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
