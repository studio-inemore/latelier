import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle, Hourglass } from "@phosphor-icons/react/dist/ssr";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { traiterPaiement } from "@/lib/cartes-flow";
import { storeKind } from "@/lib/store";
import { lireSession, modeSansPaiement, stripeConfigured, type StripeSession } from "@/lib/stripe";
import { normaliserCode, obtenirCarte } from "@/lib/cartes";

export const metadata: Metadata = { title: "Carte cadeau confirmée", robots: { index: false } };
export const dynamic = "force-dynamic";

const euros = (c: number) => `${(c / 100).toLocaleString("fr-FR", { maximumFractionDigits: 2 })} €`;

export default async function Page({ searchParams }: { searchParams: { session_id?: string; essai?: string } }) {
  let session: StripeSession | null = null;
  if (stripeConfigured() && searchParams.session_id) {
    try {
      session = await lireSession(searchParams.session_id);
    } catch {
      session = null;
    }
  }
  // Mode essai : carte créée sans paiement
  const codeEssai = modeSansPaiement() && searchParams.essai ? normaliserCode(searchParams.essai) : null;
  const carteEssai = codeEssai && storeKind() ? await obtenirCarte(codeEssai) : null;
  if (carteEssai) {
    return (
      <>
        <Header solid />
        <main className="mx-auto flex min-h-[80dvh] max-w-[46rem] flex-col items-start justify-center px-6 pb-24 pt-40">
          <CheckCircle size={52} weight="light" className="text-brun" aria-hidden />
          <h1 className="mt-6 font-display text-5xl font-normal leading-[1.05] text-cacao lg:text-6xl">La carte cadeau est créée</h1>
          <p className="mt-6 text-[1.05rem] leading-relaxed text-cacao/75">
            Mode essai : aucun paiement n&apos;a été demandé. Code de la carte : <strong className="font-medium tracking-[0.08em] text-cacao">{carteEssai.code}</strong>. Il fonctionne dans la réservation.
          </p>
          <div className="mt-10 flex flex-wrap gap-5">
            <Link href={`/carte-cadeau/carte/${carteEssai.code}`} className="rounded-full bg-cacao px-9 py-3.5 text-[0.95rem] font-medium text-creme transition duration-300 hover:bg-brun">Voir la carte</Link>
            <Link href="/" className="rounded-full border border-cacao px-9 py-3.5 text-[0.95rem] font-medium text-cacao transition duration-300 hover:bg-cacao hover:text-creme">Retour au site</Link>
          </div>
        </main>
        <Footer />
      </>
    );
  }
  const m = session?.metadata ?? {};
  const paye = session?.payment_status === "paid" && m.type === "carte_cadeau";
  // Filet de sécurité : si le webhook Stripe est en retard, la page crée la carte (opération sans risque de doublon)
  if (paye && session && storeKind()) {
    try {
      await traiterPaiement(session);
    } catch (e) {
      console.error("[carte-cadeau:merci]", e);
    }
  }
  const jour = m.date ? new Date(m.date + "T12:00:00").toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) : null;

  return (
    <>
      <Header solid />
      <main className="mx-auto flex min-h-[80dvh] max-w-[46rem] flex-col items-start justify-center px-6 pb-24 pt-40">
        {paye ? (
          <>
            <CheckCircle size={52} weight="light" className="text-brun" aria-hidden />
            <h1 className="mt-6 font-display text-5xl font-normal leading-[1.05] text-cacao lg:text-6xl">Merci, votre paiement est confirmé</h1>
            <p className="mt-6 text-[1.05rem] leading-relaxed text-cacao/75">
              La carte cadeau de {euros(Number(m.montant_cents))} pour {m.pour} {jour ? `sera envoyée le ${jour}` : "est envoyée"} à {m.email_benef}. Un récapitulatif vous est adressé par e-mail.
            </p>
          </>
        ) : (
          <>
            <Hourglass size={52} weight="light" className="text-brun" aria-hidden />
            <h1 className="mt-6 font-display text-5xl font-normal leading-[1.05] text-cacao lg:text-6xl">Votre carte cadeau</h1>
            <p className="mt-6 text-[1.05rem] leading-relaxed text-cacao/75">
              Nous n&apos;avons pas encore reçu la confirmation du paiement. Si vous venez de payer, patientez un instant : la carte est envoyée dès que le paiement est validé.
            </p>
          </>
        )}
        <Link href="/" className="mt-10 rounded-full bg-cacao px-9 py-3.5 text-[0.95rem] font-medium text-creme transition duration-300 hover:bg-brun">Retour au site</Link>
      </main>
      <Footer />
    </>
  );
}
