import type { Metadata } from "next";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Conditions générales de vente", robots: { index: false } };

// À compléter avec les informations réelles de l'entreprise avant la mise en ligne.
const BLOCS: { t: string; p: React.ReactNode }[] = [
  {
    t: "1. Éditeur et vendeur",
    p: "L'Atelier Lift & Drainage, entreprise individuelle, SIRET 80441584200025, située à 44350 Guérande, contact : atelierliftdrainage@gmail.com.",
  },
  {
    t: "2. Objet",
    p: "Les présentes conditions générales de vente (CGV) régissent les prestations de bien-être à domicile (drainage lymphatique, méthode Renata França) ainsi que la vente de cartes cadeaux proposées sur ce site. Elles s'appliquent à toute réservation ou commande passée via le site.",
  },
  {
    t: "3. Prestations",
    p: "Les soins sont des prestations de bien-être et de relaxation, réalisées à domicile sur rendez-vous, sur la zone indiquée sur le site. Ils ne constituent ni un acte médical ni un soin infirmier. La praticienne se réserve le droit de refuser ou d'interrompre une prestation en cas de contre-indication ou d'état de santé incompatible (voir la liste des contre-indications).",
  },
  {
    t: "4. Prix",
    p: "Les prix sont indiqués en euros, toutes taxes comprises (TTC). Les frais de déplacement, calculés au kilomètre, sont communiqués avant le règlement. Toute modification de tarif est portée à la connaissance du client avant la réservation.",
  },
  {
    t: "5. Réservation et confirmation",
    p: "La réservation est confirmée après paiement en ligne sécurisé via Stripe. Le client reçoit un e-mail de confirmation et un fichier d'agenda (.ics). La praticienne peut proposer un autre créneau en cas d'indisponibilité exceptionnelle ; le client est alors intégralement remboursé ou peut choisir un nouveau rendez-vous.",
  },
  {
    t: "6. Paiement",
    p: "Le règlement s'effectue par carte bancaire via la plateforme Stripe. Le paiement est exigible au moment de la réservation pour les soins payés en ligne, et au moment de l'achat pour les cartes cadeaux. Aucun paiement en espèces n'est demandé sur place pour les soins réglés en ligne.",
  },
  {
    t: "7. Droit de rétractation",
    p: (
      <>
        Conformément à l'article L221-28 du Code de la consommation, le client qui réserve une prestation datée et décline expressément son droit de rétractation lors de la commande ne peut pas l'exercer pour cette prestation.
        Pour les cartes cadeaux, le droit de rétractation de 14 jours s'applique tant que la carte n'a pas été utilisée. Une fois la carte totalement ou partiellement consommée, le droit de rétractation ne s'applique plus.
        Voir la <a href="/remboursement" className="underline underline-offset-4">politique de remboursement</a> pour le détail des annulations et remboursements.
      </>
    ),
  },
  {
    t: "8. Cartes cadeaux",
    p: "Les cartes cadeaux sont valables 12 mois à compter de la date d'achat, à valoir sur l'ensemble des prestations du site. Elles sont nominatives, personnelles et ne sont ni cessibles ni remboursables en espèces, sauf dispositions légales impératives. En cas de perte, le code de la carte reste utilisable par son détenteur.",
  },
  {
    t: "9. Annulation et report",
    p: "Le client peut annuler ou déplacer son rendez-vous gratuitement jusqu'à 48 heures avant le soin, par e-mail ou par téléphone. Passé ce délai, la séance est considérée comme due, sauf empêchement justifié (certificat médical, motif familial grave), laissé à l'appréciation de la praticienne. Les règles détaillées figurent sur la page Remboursement.",
  },
  {
    t: "10. Données personnelles",
    p: "Les informations collectées (coordonnées, adresse du soin, préférences) servent exclusivement à organiser les prestations et à émettre les documents de réservation. Elles ne sont ni vendues ni cédées à des tiers, sauf obligation légale ou prestataires techniques nécessaires (hébergement, agenda, e-mail, paiement). Le client dispose de droits d'accès, de rectification et de suppression sur ses données ; pour les exercer, écrire à l'adresse de contact du site.",
  },
  {
    t: "11. Cookies",
    p: (
      <>
        Le site utilise des cookies strictement nécessaires au fonctionnement du paiement (Stripe) et à la sécurité. Aucun cookie publicitaire n'est déposé.
        Détail sur la page <a href="/politique-cookies" className="underline underline-offset-4">Politique de cookies</a>.
      </>
    ),
  },
  {
    t: "12. Responsabilité",
    p: "La praticienne ne saurait être tenue responsable des dommages indirects résultant d'une utilisation du site ou des prestations. Les contenus du site sont fournis à titre informatif ; ils ne remplacent pas un avis médical. En cas de litige, le client est invité à le résoudre à l'amiable ; à défaut, le droit français est applicable et les juridictions compétentes sont celles du ressort du siège de l'entreprise, sous réserve des règles impératives de consommation.",
  },
  {
    t: "13. Médiation de la consommation",
    p: "En cas de litige non résolu à l'amiable, le consommateur peut recourir gratuitement à un médiateur de la consommation. Médiateur : Médiation consommation - Médiation & Arbitrage (CMC), 16bis rue de Londres, 75009 Paris. Site : mediateur-conso.fr.",
  },
];

export default function Page() {
  return (
    <main className="mx-auto max-w-[44rem] px-6 py-32">
      <a href="/" className="text-[0.95rem] font-medium text-brun hover:text-brun">Retour au site</a>
      <h1 className="mt-10 font-display text-5xl font-light">Conditions générales de vente</h1>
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
