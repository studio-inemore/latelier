import type { Metadata } from "next";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Mentions légales", robots: { index: false } };

// À compléter avec les informations réelles de l'entreprise avant la mise en ligne.
const BLOCS = [
  { t: "Éditeur du site", p: "L'Atelier Lift & Drainage, entreprise individuelle, SIRET 80441584200025, située à 44350 Guérande." },
  { t: "Responsable de la publication", p: "Sophie Peureux." },
  { t: "Hébergeur", p: "Vercel Inc., 340 S Lemon Ave #4133, San Francisco, CA 94107, États-Unis. Contact : support@vercel.com." },
  { t: "Données personnelles", p: "Les informations saisies pour une réservation, une carte cadeau ou un message servent uniquement à répondre à votre demande (organisation du soin, envoi de la carte cadeau, communication). Elles ne sont ni vendues ni cédées à des tiers, sauf aux prestataires techniques indispensables (hébergement Vercel, agenda Google, e-mail Gmail, paiement Stripe). Le client dispose d'un droit d'accès, de rectification et de suppression de ses données ; pour l'exercer, écrire à atelierliftdrainage@gmail.com." },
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
