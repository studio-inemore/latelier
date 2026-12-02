"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

type Photo = { src: string; alt: string } | null;

const SHAPES = [
  "rounded-[1.25rem] lg:rounded-[1.75rem]",
  "rounded-t-[10rem] rounded-b-[1.5rem]",
  "rounded-[1.25rem] lg:rounded-[1.75rem]",
];
const HEIGHTS = ["h-[26rem] md:h-[24rem] lg:h-[34rem]", "h-[26rem] md:h-[28rem] lg:h-[42rem]", "h-[26rem] md:h-[24rem] lg:h-[34rem]"];

/** Vrai à partir de 768 px : le parallaxe n'est actif que sur la grille, pas dans le carrousel mobile */
function useGrille() {
  const [v, setV] = useState(false);
  useEffect(() => {
    const m = window.matchMedia("(min-width: 768px)");
    const f = () => setV(m.matches);
    f();
    m.addEventListener("change", f);
    return () => m.removeEventListener("change", f);
  }, []);
  return v;
}

export default function SoinGalerie({ photos }: { photos: Photo[] }) {
  const ref = useRef<HTMLElement>(null);
  const piste = useRef<HTMLDivElement>(null);
  const [actif, setActif] = useState(0);
  const grille = useGrille();
  const reduce = !!useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const a = useTransform(scrollYProgress, [0, 1], ["8%", "-12%"]);
  const b = useTransform(scrollYProgress, [0, 1], ["-8%", "14%"]);
  const ys = [a, b, a];
  const liste = photos.slice(0, 3);

  const surDefilement = () => {
    const el = piste.current;
    if (!el) return;
    setActif(Math.round(el.scrollLeft / (el.scrollWidth / liste.length)));
  };
  const aller = (i: number) => {
    const el = piste.current;
    if (el) el.scrollTo({ left: (el.scrollWidth / liste.length) * i, behavior: "smooth" });
  };

  return (
    <section ref={ref} aria-label="Galerie" className="overflow-hidden pb-28 lg:px-5 lg:pb-44">
      {/* Mobile : carrousel à défilement horizontal. À partir de 768 px : grille de trois photos avec parallaxe. */}
      <div
        ref={piste}
        onScroll={surDefilement}
        className="mx-auto flex max-w-[1500px] snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-2 [scrollbar-width:none] md:grid md:snap-none md:grid-cols-3 md:items-center md:gap-5 md:overflow-visible md:px-3 md:pb-0 [&::-webkit-scrollbar]:hidden"
      >
        {liste.map((p, i) => (
          <motion.div
            key={i}
            style={{ y: reduce || !grille ? 0 : ys[i] }}
            className={`relative shrink-0 basis-[82%] snap-center overflow-hidden bg-sable md:basis-auto ${SHAPES[i]} ${HEIGHTS[i]}`}
          >
            {p ? (
              <Image src={p.src} alt={p.alt} fill sizes="(min-width: 768px) 33vw, 82vw" className="object-cover" />
            ) : (
              <p className="absolute bottom-6 left-6 font-display text-[1.3rem] italic leading-snug text-brun font-medium">Photo à déposer</p>
            )}
          </motion.div>
        ))}
      </div>

      <div className="mt-6 flex justify-center gap-2.5 md:hidden" role="group" aria-label="Choisir une photo">
        {liste.map((_, i) => (
          <button key={i} type="button" onClick={() => aller(i)} aria-label={`Photo ${i + 1}`} aria-current={actif === i}
            className={`h-2 rounded-full transition-all duration-300 ${actif === i ? "w-8 bg-terre" : "w-2 bg-brun/30"}`} />
        ))}
      </div>
    </section>
  );
}
