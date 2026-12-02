import type { Metadata } from "next";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Mentions légales", robots: { index: false } };

// À compléter avec les informations réelles de l'entreprise avant la mise en ligne.
const BLOCS = [
  { t: "Éditeur du site", p: `${SITE.name}. Forme juridique, SIRET, adresse du siège et contact : à compléter.` },
  { t: "Responsable de la publication", p: `${SITE.owner}.` },
  { t: "Hébergeur", p: "Nom, adresse et contact de l'hébergeur : à compléter." },
  { t: "Données personnelles", p: "Les informations saisies pour une réservation, une carte cadeau ou un message servent uniquement à répondre à votre demande. Détail des droits d'accès et de rectification : à compléter." },
];

export default function Page() {
  return (
    <main className="mx-auto max-w-[44rem] px-6 py-32">
      <a href="/" className="text-[0.95rem] font-medium text-brun hover:text-brun">Retour au site</a>
      <h1 className="mt-10 font-display text-5xl font-light">Mentions légales</h1>
      {BLOCS.map((b) => (
        <section key={b.t} className="mt-10">
          <h2 className="font-display text-2xl text-brun">{b.t}</h2>
          <p className="mt-3 text-[0.95rem] leading-relaxed text-cacao/75">{b.p}</p>
        </section>
      ))}
    </main>
  );
}
