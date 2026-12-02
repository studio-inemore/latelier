import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CarteVisuel from "@/components/CarteVisuel";
import ImprimerBouton from "@/components/ImprimerBouton";
import { normaliserCode, obtenirCarte, solde } from "@/lib/cartes";
import { storeKind } from "@/lib/store";

export const metadata: Metadata = { title: "Votre carte cadeau", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const soinDepuisIntitule = (i: string) => /^Carte cadeau : (.+)$/.exec(i)?.[1] ?? null;
const euros = (c: number) => `${(c / 100).toLocaleString("fr-FR", { maximumFractionDigits: 2 })} €`;

export default async function Page({ params }: { params: { code: string } }) {
  const code = normaliserCode(decodeURIComponent(params.code));
  if (!code || !storeKind()) notFound();
  const carte = await obtenirCarte(code);
  if (!carte) notFound();
  const reste = await solde(code);

  return (
    <>
      <Header solid />
      <main className="mx-auto max-w-[56rem] px-6 pb-24 pt-36">
        <h1 className="no-print font-display text-5xl font-normal leading-[1.05] text-cacao lg:text-6xl">
          Votre <em className="italic text-brun">carte cadeau</em>
        </h1>
        <div className="mt-10">
          <CarteVisuel soin={soinDepuisIntitule(carte.intitule)} montant={carte.montant / 100} pour={carte.pour} de={carte.de} message={carte.message} code={carte.code} />
        </div>
        <div className="no-print mt-10">
          <p className="font-display text-3xl text-cacao">Solde disponible : {euros(reste)}</p>
          <p className="mt-4 max-w-[52ch] text-[1.02rem] leading-relaxed text-cacao/75">
            Pour utiliser votre carte, réservez votre soin en ligne et saisissez le code à l&apos;étape des coordonnées. Le solde restant reste disponible pour une prochaine séance.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-5">
            <Link href="/#reserver" className="rounded-full bg-cacao px-9 py-3.5 text-[0.95rem] font-medium text-creme transition duration-300 hover:bg-brun active:scale-[0.98]">Réserver mon soin</Link>
            <ImprimerBouton />
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
