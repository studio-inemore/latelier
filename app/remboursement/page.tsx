import type { Metadata } from "next";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Annulations et remboursements", robots: { index: false } };

const BLOCS: { t: string; p: React.ReactNode }[] = [
  {
    t: "1. Annulation ou report d'un soin",
    p: "Vous pouvez annuler ou déplacer votre rendez-vous gratuitement jusqu'à 48 heures avant le soin, par e-mail ou par téléphone. Passé ce délai, la séance est considérée comme due, sauf empêchement justifié (certificat médical, motif familial grave) laissé à l'appréciation de la praticienne.",
  },
  {
    t: "2. Cure de plusieurs séances",
    p: "Pour une cure, chaque séance suit la règle des 48 heures. L'annulation d'une séance n'entraîne pas automatiquement l'annulation des autres ; le rythme de la cure peut être réorganisé d'un commun accord. Si la cure est interrompue à votre demande, les séances non réalisées sont remboursables au prorata de leur valeur, hors frais déjà engagés.",
  },
  {
    t: "3. Remboursement",
    p: "Tout remboursement est effectué sur le moyen de paiement d'origine via Stripe, sous 5 à 10 jours ouvrés après validation de votre demande. Aucun remboursement en espèces n'est effectué.",
  },
  {
    t: "4. Cartes cadeaux",
    p: (
      <ul className="list-disc space-y-2 pl-5">
        <li><strong>Non utilisée</strong> : une carte cadeau peut être remboursée intégralement dans les 14 jours suivant son achat (droit de rétractation), tant qu'elle n'a fait l'objet d'aucune utilisation.</li>
        <li><strong>Partiellement utilisée</strong> : le droit de rétractation ne s'applique plus ; le solde restant n'est pas remboursable en espèces.</li>
        <li><strong>Expirée</strong> : une carte non utilisée au-delà de sa date de validité n'est plus remboursable, sauf décision exceptionnelle de la praticienne.</li>
      </ul>
    ),
  },
  {
    t: "5. Comment demander",
    p: (
      <>
        Écrivez à {SITE.contact.email || "l'adresse e-mail indiquée sur le site"} ou appelez le {SITE.contact.tel || "numéro indiqué sur le site"} en précisant votre nom, la date du soin et, pour une carte cadeau, le code figurant sur la carte. Un accusé de réception vous sera adressé et le remboursement confirmé par e-mail.
      </>
    ),
  },
  {
    t: "6. Litige",
    p: "En cas de désaccord sur un remboursement, vous pouvez saisir gratuitement un médiateur de la consommation (voir les conditions générales de vente). Les présentes règles s'inscrivent dans le cadre des conditions générales de vente et des textes du Code de la consommation.",
  },
];

export default function Page() {
  return (
    <main className="mx-auto max-w-[44rem] px-6 py-32">
      <a href="/" className="text-[0.95rem] font-medium text-brun hover:text-brun">Retour au site</a>
      <h1 className="mt-10 font-display text-5xl font-light">Annulations et remboursements</h1>
      <p className="mt-4 text-[0.85rem] text-cacao/65">Dernière mise à jour : décembre 2026</p>
      {BLOCS.map((b) => (
        <section key={b.t} className="mt-10">
          <h2 className="font-display text-2xl text-brun">{b.t}</h2>
          <div className="mt-3 text-[0.95rem] leading-relaxed text-cacao/75">{typeof b.p === "string" ? <p>{b.p}</p> : b.p}</div>
        </section>
      ))}
    </main>
  );
}
