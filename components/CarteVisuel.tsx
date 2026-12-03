"use client";

import Image from "next/image";

/**
 * Le bon cadeau est le modèle exact du fichier de design (public/images/bon-cadeau-template.jpg, 1748 x 1240, A4 paysage).
 * Les informations de la commande s'écrivent par-dessus, aux emplacements vides du modèle :
 *   1 Ce bon donne droit à (montant et soin)   2 Pour   3 De la part de   4 Message   5 Code
 * Pour changer le visuel, remplacer l'image par un nouvel export du même format : les emplacements restent les mêmes.
 * Sur petit écran, l'image est affichée seule et les informations s'affichent dessous, en texte lisible.
 */
interface CarteVisuelProps {
  montant: number | null;
  soin: string | null;
  pour: string;
  de: string;
  message: string;
  /** Code de la carte, une fois achetée */
  code?: string | null;
}

const eur = (n: number) => `${n.toLocaleString("fr-FR", { maximumFractionDigits: 2 })} €`;

/** Emplacements du modèle, en pourcentage de la largeur et de la hauteur de l'image */
const ZONE = {
  droit: { left: "4.06%", top: "65.73%", width: "42.05%", height: "10.24%" },
  pour: { left: "12.87%", top: "80.89%", width: "33.18%", height: "3.79%" },
  de: { left: "24.6%", top: "86.13%", width: "21.62%", height: "3.87%" },
  message: { left: "3.9%", top: "45.5%", width: "42%", height: "13%" },
  code: { left: "4.06%", top: "92.8%", width: "42%", height: "3.2%" },
} as const;

export default function CarteVisuel({ montant, soin, pour, de, message, code }: CarteVisuelProps) {
  const v = (s?: string | null) => (s && s.trim() ? s.trim() : null);
  const prix = montant && montant >= 20 ? eur(montant) : null;
  const nomSoin = v(soin);

  return (
    <div className="carte-visuel w-full">
      <div
        className="carte-bureau relative w-full overflow-hidden rounded-[0.9rem] bg-creme shadow-[0_40px_60px_-36px_rgba(58,42,34,0.55)] lg:rounded-[1.2rem]"
        style={{ aspectRatio: "1748 / 1240", containerType: "inline-size" }}
      >
        <Image src="/images/bon-cadeau-template.jpg" alt="Bon cadeau L'Atelier Lift & Drainage" fill sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover" priority />

        {/* Pas d'écriture par-dessus sur mobile : le texte y serait trop petit (voir la liste sous la carte) */}
        <div className="hidden sm:block">
          <div className="absolute flex flex-col justify-center text-cacao" style={{ ...ZONE.droit, padding: "0 2.2cqw" }}>
            {prix && <p className="font-display font-medium leading-none" style={{ fontSize: "4.1cqw" }}>{prix}</p>}
            {nomSoin && <p className="font-display italic leading-tight" style={{ fontSize: "2.1cqw", marginTop: prix ? "0.5cqw" : 0 }}>{nomSoin}</p>}
            {!nomSoin && prix && <p className="font-display italic leading-tight" style={{ fontSize: "2.1cqw", marginTop: "0.5cqw" }}>à valoir sur le soin de votre choix</p>}
          </div>
          <p className="absolute flex items-center font-display font-medium text-cacao" style={{ ...ZONE.pour, padding: "0 1.8cqw", fontSize: "2.2cqw" }}>{v(pour)}</p>
          <p className="absolute flex items-center font-display font-medium text-cacao" style={{ ...ZONE.de, padding: "0 1.8cqw", fontSize: "2.2cqw" }}>{v(de)}</p>
          {v(message) && (
            <p className="absolute flex items-start font-display italic leading-snug text-brun" style={{ ...ZONE.message, fontSize: "2.3cqw" }}>
              {`«\u00a0${v(message)}\u00a0»`}
            </p>
          )}
          {code && <p className="absolute flex items-center font-sans font-medium text-brun" style={{ ...ZONE.code, fontSize: "1.7cqw", letterSpacing: "0.06em" }}>Code : {code}</p>}
        </div>
      </div>

      <dl className="carte-mobile mt-4 space-y-2 font-sans text-base text-cacao sm:hidden">
        {(prix || nomSoin) && (
          <div>
            <dt className="text-cacao/75">Ce bon donne droit à :</dt>
            <dd className="font-display text-2xl font-medium">{[prix, nomSoin].filter(Boolean).join(" · ")}</dd>
          </div>
        )}
        {v(pour) && <div className="flex gap-2"><dt className="text-cacao/75">Pour :</dt><dd className="font-display text-xl font-medium">{v(pour)}</dd></div>}
        {v(de) && <div className="flex gap-2"><dt className="text-cacao/75">De la part de :</dt><dd className="font-display text-xl font-medium">{v(de)}</dd></div>}
        {v(message) && <div className="font-display text-lg italic text-brun">{`«\u00a0${v(message)}\u00a0»`}</div>}
        {code && <div className="text-sm font-medium tracking-[0.06em] text-brun">Code : {code}</div>}
      </dl>
    </div>
  );
}
