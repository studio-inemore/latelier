import { resolveImage, type ImageKey } from "@/lib/images";
import { formuleSlug } from "@/lib/formules";
import { SEANCES, eur } from "@/lib/tarifs";
import SoinCard from "./SoinCard";

const CARTES: { id: string; titre: string; resume: string; image: ImageKey; card: string; arc: string; offset: string }[] = [
  { id: "corps", titre: "Drainage du corps", resume: "Un drainage complet : jambes, ventre, bras et dos.", image: "drainage", card: "rounded-[1.25rem] lg:rounded-[1.75rem]", arc: "", offset: "" },
  { id: "corps-visage", titre: "Corps et visage", resume: "Le drainage complet du corps, prolongé par le visage.", image: "visage", card: "rounded-[1.25rem] lg:rounded-[1.75rem]", arc: "", offset: "lg:mt-16" },
  { id: "jambes", titre: "Jambes", resume: "Un drainage ciblé sur les jambes, en quarante minutes.", image: "jambes", card: "rounded-[1.25rem] lg:rounded-[1.75rem]", arc: "", offset: "" },
  { id: "ventre", titre: "Ventre", resume: "Un massage drainant ciblé sur le ventre, en quarante minutes.", image: "ventre", card: "rounded-[1.25rem] lg:rounded-[1.75rem]", arc: "", offset: "" },
  { id: "miracle-face", titre: "Miracle Face", resume: "Un drainage du visage, aux effets visibles dès la première séance.", image: "miracle", card: "rounded-[1.25rem] lg:rounded-[1.75rem]", arc: "", offset: "lg:mt-16" },
  { id: "remodelage", titre: "Remodelage", resume: "Un massage tonique, aux gestes fermes et rapides, qui cible la cellulite.", image: "remodelage", card: "rounded-[1.25rem] lg:rounded-[1.75rem]", arc: "", offset: "" },
];

export default function Soins() {
  return (
    <section id="soins" aria-labelledby="soins-title" className="px-6 py-28 lg:px-12 lg:py-40">
      <div className="mx-auto max-w-[1400px]">
        <header className="mx-auto max-w-[46rem] text-center">
          <p className="font-display text-[1.3rem] italic text-brun font-medium">Les soins</p>
          <h2 id="soins-title" className="mt-4 font-display text-5xl font-light leading-[1.02] tracking-tight text-cacao lg:text-7xl">
            Mes prestations en <em className="font-normal italic text-brun">drainage lymphatique</em>
          </h2>
          <p className="mx-auto mt-6 max-w-[48ch] text-[1rem] leading-relaxed text-cacao/75">
            Une méthode brésilienne aux résultats rapides et visibles, du corps au visage. À domicile sur la presqu&apos;île guérandaise.
          </p>
        </header>

        <div className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:mt-24 lg:grid-cols-3 lg:items-start lg:gap-5">
          {CARTES.map(({ id, image, card, arc, offset, titre, resume }, i) => {
            const p = SEANCES.find((x) => x.id === id)!;
            return (
              <SoinCard
                key={id}
                soin={{ slug: id, titre, kicker: `${p.duree} · ${eur(p.prix)}`, resume, href: `/prestations/${formuleSlug(id)}` }}
                photo={resolveImage(image)}
                index={i}
                card={card}
                arc={arc}
                offset={offset}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
