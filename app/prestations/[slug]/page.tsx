import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Reveal from "@/components/Reveal";
import SoinHero from "@/components/soin/SoinHero";
import SoinStatement from "@/components/soin/SoinStatement";
import SoinEffets from "@/components/soin/SoinEffets";
import BienfaitsMethode from "@/components/soin/BienfaitsMethode";
import SoinVisage from "@/components/soin/SoinVisage";
import SoinGalerie from "@/components/soin/SoinGalerie";
import SoinPratique from "@/components/soin/SoinPratique";
import SoinFrequence from "@/components/soin/SoinFrequence";
import SoinAutres from "@/components/soin/SoinAutres";
import SoinCta from "@/components/soin/SoinCta";
import ContreIndications from "@/components/ContreIndications";
import { counterpartId, FORMULES, findFormule, formuleSlug, prestationOf } from "@/lib/formules";
import { resolveImage } from "@/lib/images";
import { SITE } from "@/lib/site";
import { eur } from "@/lib/tarifs";

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export function generateStaticParams() {
  return FORMULES.map((f) => ({ slug: f.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const f = findFormule(params.slug);
  if (!f) return {};
  const p = prestationOf(f.id);
  const title = `${f.h1}, ${eur(p.prix)} | Presqu'île guérandaise | L'Atelier`;
  const description = f.cure
    ? `${f.h1} : 5 séances, une par mois, ${eur(p.prix)}. Soin à domicile sur la presqu'île guérandaise, Méthode Renata França. Réservation en ligne.`
    : `${f.h1}, ${p.duree}, ${eur(p.prix)}. Soin à domicile sur la presqu'île guérandaise, Méthode Renata França. Réservation en ligne.`;
  return { title, description, alternates: { canonical: `/prestations/${f.slug}` }, openGraph: { type: "article", locale: "fr_FR", title, description, siteName: SITE.name } };
}

export default function Page({ params }: { params: { slug: string } }) {
  const f = findFormule(params.slug);
  if (!f) notFound();
  const p = prestationOf(f.id);
  const autre = prestationOf(counterpartId(f.id));
  const autreHref = autre && autre.id.startsWith("cure-") ? `/?soin=${autre.id}#reserver` : autre ? `/prestations/${formuleSlug(autre.id)}` : "";
  const drain = ["corps", "corps-visage", "jambes", "ventre"].includes(f.id);
  const parentDrain = drain && f.id !== "corps" ? { titre: "Drainage lymphatique", href: "/prestations/drainage-lymphatique-corps" } : undefined;
  const cta = { href: `/?soin=${p.id}#reserver`, label: f.cure ? "Réserver la cure" : "Réserver cette séance" };
  const eco = p.prixUnitaire5 ? p.prixUnitaire5 - p.prix : 0;
  const autres = FORMULES.filter((x) => x.cure === f.cure && x.id !== f.id).map((x) => ({
    slug: x.slug,
    titre: x.h1,
    kicker: `${eur(prestationOf(x.id).prix)}`,
    photo: resolveImage(x.image),
  }));

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: f.h1,
      description: f.accroche,
      provider: { "@type": "HealthAndBeautyBusiness", name: SITE.name },
      areaServed: { "@type": "Place", name: "Presqu'île guérandaise" },
      offers: { "@type": "Offer", priceCurrency: "EUR", price: String(p.prix), url: `${BASE}/prestations/${f.slug}` },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Accueil", item: BASE },
        { "@type": "ListItem", position: 2, name: drain ? "Drainage lymphatique" : "Soins", item: drain ? `${BASE}/prestations/drainage-lymphatique-corps` : `${BASE}/#soins` },
        { "@type": "ListItem", position: 3, name: f.h1, item: `${BASE}/prestations/${f.slug}` },
      ],
    },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Header />
      <main>
        <SoinHero
          photo={resolveImage(f.image)}
          kicker={`${p.duree} · À domicile`}
          titre={f.h1}
          h1={f.h1}
          intro={f.seo}
          cta={cta}
          parent={parentDrain}
        />
        <SoinStatement accroche={f.accroche} texte={f.texte} photo={resolveImage(f.detail)} largeTexte={f.id === "corps"} />
        <SoinEffets effets={f.effets} note={null} />
        <BienfaitsMethode description={f.description} />
        {(f.id.endsWith("corps-visage") || f.id === "miracle-face") && <SoinVisage />}
        <SoinGalerie photos={[resolveImage(f.detail), resolveImage(f.image), resolveImage(f.img3 ?? "atelier")]} />
        <SoinPratique duree={p.duree} zone="À domicile, presqu'île guérandaise" methode={SITE.certification} />
        {f.frequence && <SoinFrequence items={f.frequence} />}

        <section id="tarifs-soin" aria-labelledby="tarif-titre" className="px-6 py-28 lg:px-12 lg:py-40">
          <div className="mx-auto max-w-[1100px]">
            <Reveal>
              <h2 id="tarif-titre" className="font-display text-4xl font-light text-cacao lg:text-6xl">
                Tarif et <em className="font-normal italic text-brun">réservation</em>
              </h2>
            </Reveal>

            <Reveal delay={0.1} className="mt-12 bg-sable/60 p-10 lg:p-16 rounded-[1.25rem] lg:rounded-[1.75rem]">
              <div className="grid items-center gap-10 md:grid-cols-[1fr_auto]">
                <div>
                  <p className="font-display text-[1.3rem] italic leading-snug text-brun font-medium">{f.cure ? "Cure de 5 séances" : "Séance"}</p>
                  <p className="mt-3 font-display text-7xl font-light leading-none text-cacao lg:text-8xl">{eur(p.prix)}</p>
                  <p className="mt-4 font-display text-[1.3rem] italic leading-snug text-brun font-medium">{p.duree}</p>
                  {eco > 0 && <p className="mt-3 text-[0.85rem] text-cacao/75">Au lieu de {eur(p.prixUnitaire5!)} pour cinq séances à l&apos;unité.</p>}
                </div>
                <div className="flex flex-col items-start gap-6 md:items-end">
                  <Link href={cta.href} className="rounded-full bg-cacao px-10 py-4 text-[0.95rem] font-medium text-creme transition duration-300 hover:bg-brun active:scale-[0.98]">{cta.label}</Link>
                  {autre && (<Link href={autreHref} className="border-b border-cacao/40 pb-1 text-[0.95rem] font-medium text-cacao transition-colors hover:border-terre hover:text-brun">
                    {f.cure ? `Voir la séance à l'unité, ${eur(autre.prix)}` : `Réserver la cure de 5 séances, ${eur(autre.prix)}`}
                  </Link>)}
                </div>
              </div>
            </Reveal>

            {f.cure && (
              <ol className="mt-14 grid gap-8 md:grid-cols-3">
                {["Vous commandez la cure", "Vous choisissez la première séance", "Les suivantes se planifient, une par mois"].map((t, i) => (
                  <Reveal key={t} delay={i * 0.12}>
                    <li className="border-t border-brun/25 pt-5">
                      <span className="font-display text-5xl font-light text-brun/30" aria-hidden>0{i + 1}</span>
                      <p className="mt-3 font-display text-2xl text-cacao">{t}</p>
                    </li>
                  </Reveal>
                ))}
              </ol>
            )}
          </div>
        </section>

        <ContreIndications />
        <SoinCta photo={resolveImage("atelier")} titre={f.h1} cta={cta} />
        <SoinAutres autres={autres} titre={f.cure ? "Les autres" : "Les autres"} accent={f.cure ? "cures" : "séances"} base="/prestations" />
      </main>
      <Footer />
    </>
  );
}
