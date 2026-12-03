import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Soins from "@/components/Soins";
import Bienfaits from "@/components/Bienfaits";
import Tarifs from "@/components/Tarifs";
import Apropos from "@/components/Apropos";
import Lieux from "@/components/Lieux";
import CtaImageWrap from "@/components/CtaImageWrap";
import Citation from "@/components/Citation";
import Galerie from "@/components/Galerie";
import ContreIndications from "@/components/ContreIndications";
import Reservation from "@/components/Reservation";
import CarteCadeau from "@/components/CarteCadeau";
import Faq from "@/components/Faq";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import { SITE } from "@/lib/site";
import { CURES, SEANCES } from "@/lib/tarifs";
import { FAQ } from "@/lib/faq";
import { liens } from "@/lib/socials";

const sameAs = liens().filter((l) => l.reseau).map((l) => l.href);

// Données structurées : à compléter avec le téléphone, l'e-mail et les horaires réels.
const business = {
  "@context": "https://schema.org",
  "@type": "HealthAndBeautyBusiness",
  name: SITE.name,
  description:
    "Drainage lymphatique du corps et du visage, à domicile sur la presqu'île guérandaise. Praticienne certifiée Méthode Renata França.",
  address: { "@type": "PostalAddress", addressLocality: "Guérande", addressRegion: "Pays de la Loire", addressCountry: "FR" },
  image: "/images/logo-brun.png",
  areaServed: [
    { "@type": "City", name: "Guérande" },
    { "@type": "Place", name: "Presqu'île guérandaise" },
  ],
  openingHoursSpecification: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((day) => ({
    "@type": "OpeningHoursSpecification",
    dayOfWeek: day,
    opens: "09:00",
    closes: "19:00",
  })),
  ...(sameAs.length > 0 && { sameAs }),
  priceRange: "65 EUR - 600 EUR",
  makesOffer: [...SEANCES, ...CURES].map((p) => ({
    "@type": "Offer",
    priceCurrency: "EUR",
    price: String(p.prix),
    itemOffered: { "@type": "Service", name: p.titre },
  })),
};

const faq = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(business) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faq) }} />
      <Header />
      <main>
        <Hero />
        <Soins />
        <Bienfaits />
        <Tarifs />
        <Lieux />
        <Apropos />
        <Citation />
        <Galerie />
        <ContreIndications />
        <Reservation />
        <CarteCadeau />
        <CtaImageWrap />
        <Faq />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
