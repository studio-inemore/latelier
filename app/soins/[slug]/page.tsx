import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Reveal from "@/components/Reveal";
import SoinHero from "@/components/soin/SoinHero";
import SoinStatement from "@/components/soin/SoinStatement";
import BienfaitsMethode from "@/components/soin/BienfaitsMethode";
import SoinVisage from "@/components/soin/SoinVisage";
import SoinDeroule from "@/components/soin/SoinDeroule";
import SoinGalerie from "@/components/soin/SoinGalerie";
import SoinPratique from "@/components/soin/SoinPratique";
import SoinFrequence from "@/components/soin/SoinFrequence";
import SoinCta from "@/components/soin/SoinCta";
import ContreIndications from "@/components/ContreIndications";
import { resolveImage } from "@/lib/images";
import { SITE } from "@/lib/site";
import { SOINS_PAGES } from "@/lib/soins";
import { CURES, SEANCES, eur } from "@/lib/tarifs";
import { formuleSlug } from "@/lib/formules";

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
const find = (slug: string) => SOINS_PAGES.find((s) => s.slug === slug);

export function generateStaticParams() {
  return SOINS_PAGES.map((s) => ({ slug: s.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const s = find(params.slug);
  if (!s) return {};
  const title = `${s.h1} | Presqu'île guérandaise | L'Atelier`;
  return {
    title,
    description: s.meta,
    alternates: { canonical: `/soins/${s.slug}` },
    openGraph: { type: "article", locale: "fr_FR", title, description: s.meta, siteName: SITE.name },
  };
}

export default function Page({ params }: { params: { slug: string } }) {
  const s = find(params.slug);
  if (!s) notFound();
  const prestations = [...SEANCES, ...CURES].filter((p) => s.prestations.includes(p.id));
  const reservable = prestations.length > 0;
  const cta = reservable ? { href: `/?soin=${prestations[0].id}#reserver`, label: "Réserver ce soin" } : { href: "/#contact", label: "Me contacter" };

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: s.titre,
      description: s.meta,
      serviceType: s.titre,
      provider: { "@type": "HealthAndBeautyBusiness", name: SITE.name },
      areaServed: { "@type": "Place", name: "Presqu'île guérandaise" },
      ...(reservable && { offers: prestations.map((p) => ({ "@type": "Offer", name: p.titre, priceCurrency: "EUR", price: String(p.prix) })) }),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Accueil", item: BASE },
        { "@type": "ListItem", position: 2, name: "Soins", item: `${BASE}/#soins` },
        { "@type": "ListItem", position: 3, name: s.titre, item: `${BASE}/soins/${s.slug}` },
      ],
    },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Header />
      <main>
        <SoinHero photo={resolveImage(s.image)} kicker={s.kicker} titre={s.titre} h1={s.h1} intro={s.intro} cta={cta} />
        <SoinStatement accroche={s.accroche} texte={s.texte} photo={resolveImage(s.detail)} />
        <BienfaitsMethode description={s.description} />
        <SoinVisage />
        {s.deroule && <SoinDeroule etapes={s.deroule} />}
        {s.frequence && <SoinFrequence items={s.frequence} />}
        <SoinGalerie photos={[resolveImage(s.detail), resolveImage(s.image), resolveImage("atelier")]} />
        <SoinPratique duree={s.duree} zone="Saint-Nazaire et presqu'île guérandaise" methode={SITE.certification} />

        <section id="tarifs-soin" aria-labelledby="tarifs-titre" className="px-6 py-28 lg:px-12 lg:py-40">
          <div className="mx-auto max-w-[1100px]">
            <Reveal>
              <h2 id="tarifs-titre" className="font-display text-4xl font-light text-cacao lg:text-6xl">
                Tarifs et <em className="font-normal italic text-brun">réservation</em>
              </h2>
            </Reveal>
            {reservable ? (
              <ul className="mt-12 border-t border-brun/20">
                {prestations.map((p, i) => (
                  <Reveal key={p.id} delay={i * 0.05} y={20}>
                    <li className="grid items-center gap-4 border-b border-brun/20 py-6 sm:grid-cols-[1fr_auto_auto] sm:gap-10">
                      <div>
                        <h3 className="font-display text-2xl text-cacao"><Link href={`/prestations/${formuleSlug(p.id)}`} className="transition-colors hover:text-brun">{p.titre}</Link></h3>
                        <p className="mt-1.5 font-display text-[1.3rem] italic leading-snug text-brun font-medium">
                          {p.duree}
                          {p.prixUnitaire5 && <span className="ml-3 normal-case tracking-normal text-brun">{eur(p.prixUnitaire5 - p.prix)} de moins qu&apos;à l&apos;unité</span>}
                        </p>
                      </div>
                      <p className="font-display text-4xl font-light text-cacao">{eur(p.prix)}</p>
                      <Link href={`/?soin=${p.id}#reserver`} className="justify-self-start rounded-full border border-cacao px-6 py-2.5 text-[0.95rem] font-medium text-cacao transition duration-300 hover:bg-cacao hover:text-creme active:scale-[0.98] sm:justify-self-end">Réserver</Link>
                    </li>
                  </Reveal>
                ))}
              </ul>
            ) : (
              <Reveal className="mt-12 border-t border-brun/20 pt-10">
                <p className="max-w-[44ch] font-display text-2xl text-cacao">Tarif et durée communiqués sur demande.</p>
                <Link href="/#contact" className="mt-8 inline-block rounded-full border border-cacao px-8 py-3 text-[0.95rem] font-medium text-cacao transition duration-300 hover:bg-cacao hover:text-creme">Me contacter</Link>
              </Reveal>
            )}
            {s.noteTarif && <p className="mt-6 text-[0.8rem] text-cacao/75">{s.noteTarif}</p>}
          </div>
        </section>

        <ContreIndications />
        <SoinCta photo={resolveImage("atelier")} titre={s.titre} cta={cta} />
      </main>
      <Footer />
    </>
  );
}
