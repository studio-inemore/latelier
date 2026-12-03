import type { Metadata } from "next";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Politique de cookies", robots: { index: false } };

const BLOCS: { t: string; p: React.ReactNode }[] = [
  {
    t: "1. Qu'est-ce qu'un cookie ?",
    p: "Un cookie est un petit fichier déposé sur votre navigateur lors de la visite d'un site. Il permet au site de mémoriser des informations techniques nécessaires à son fonctionnement. Ce site n'utilise aucun cookie publicitaire ni de pistage.",
  },
  {
    t: "2. Cookies utilisés sur ce site",
    p: (
      <ul className="list-disc space-y-2 pl-5">
        <li><strong>Stripe</strong> (js.stripe.com) : cookies <code className="text-[0.85em]">__stripe_mid</code>, <code className="text-[0.85em]">__stripe_sid</code>, <code className="text-[0.85em]">m</code>, <code className="text-[0.85em]">cookie-perms</code>, <code className="text-[0.85em]">machine_identifier</code>. Finalité : sécuriser les paiements par carte bancaire et détecter la fraude. Durée : session à 1 an selon le cookie. Ces cookies sont déposés par Stripe, notre prestataire de paiement, et ne sont pas utilisés à des fins publicitaires.</li>
        <li><strong>Aucun autre cookie</strong> n'est déposé par le site : pas de cookie de mesure d'audience, pas de cookie publicitaire, pas de cookie de réseau social (les images Instagram affichées dans le pied de page ne déposent pas de cookie sur votre navigateur).</li>
      </ul>
    ),
  },
  {
    t: "3. Base légale",
    p: "Les cookies strictement nécessaires au fonctionnement du site et à la sécurité des paiements sont exemptés de consentement préalable (article 82 de la loi Informatique et Libertés). Aucun cookie non essentiel n'étant utilisé, aucun bandeau de consentement n'est requis.",
  },
  {
    t: "4. Gérer ou supprimer les cookies",
    p: "Vous pouvez à tout moment supprimer ou bloquer les cookies dans les réglages de votre navigateur (Chrome, Safari, Firefox, Edge). Attention : bloquer les cookies Stripe peut empêcher l'aboutissement d'un paiement.",
  },
  {
    t: "5. Données personnelles",
    p: (
      <>
        Les informations personnelles sont traitées conformément à la section « Données personnelles » des{" "}
        <a href="/conditions-generales-vente" className="underline underline-offset-4">conditions générales de vente</a> et aux{" "}
        <a href="/mentions-legales" className="underline underline-offset-4">mentions légales</a>. Pour exercer vos droits (accès, rectification, suppression), écrivez à {SITE.contact.email || "l'adresse de contact indiquée sur le site"}.
      </>
    ),
  },
];

export default function Page() {
  return (
    <main className="mx-auto max-w-[44rem] px-6 py-32">
      <a href="/" className="text-[0.95rem] font-medium text-brun hover:text-brun">Retour au site</a>
      <h1 className="mt-10 font-display text-5xl font-light">Politique de cookies</h1>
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
