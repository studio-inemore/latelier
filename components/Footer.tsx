import Image from "next/image";
import { ArrowUpRight, EnvelopeSimple, FacebookLogo, InstagramLogo, Phone, TiktokLogo } from "@phosphor-icons/react/dist/ssr";
import Reveal from "@/components/Reveal";
import { getLatestPosts } from "@/lib/instagram";
import { liens } from "@/lib/socials";
import { SITE } from "@/lib/site";

const ICONES = { instagram: InstagramLogo, facebook: FacebookLogo, tiktok: TiktokLogo, email: EnvelopeSimple, tel: Phone } as const;
const FORMES = [
  "rounded-[1.25rem] lg:rounded-[1.75rem]",
  "rounded-[1.25rem] lg:rounded-[1.75rem]",
];

export default async function Footer() {
  const posts = await getLatestPosts(2);
  const all = liens();
  const ig = all.find((l) => l.id === "instagram");

  return (
    <footer className="px-6 pb-10 pt-24 lg:px-12 lg:pt-32">
      {(posts.length > 0 || ig) && (
        <section aria-labelledby="ig-title" className="mx-auto mb-24 grid max-w-[1400px] grid-cols-1 items-end gap-12 lg:mb-32 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <p className="font-display text-[1.3rem] italic text-brun font-medium">Les derniers instants</p>
            <h2 id="ig-title" className="mt-3 font-display text-5xl font-light leading-[1.02] text-cacao lg:text-7xl">
              Sur <em className="font-normal italic text-brun">Instagram</em>
            </h2>
            {ig && (
              <a href={ig.href} target="_blank" rel="noopener noreferrer" className="group mt-8 inline-flex items-center gap-2 border-b border-cacao/40 pb-1 text-[0.95rem] font-medium text-cacao transition-colors hover:border-terre hover:text-brun">
                {SITE.contact.instagram.startsWith("@") ? SITE.contact.instagram : `@${SITE.contact.instagram}`}
                <ArrowUpRight size={16} aria-hidden className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
            )}
          </div>

          {posts.length > 0 && (
            <ul className="grid grid-cols-2 gap-4 lg:col-span-7">
              {posts.map((p, i) => (
                <li key={p.id} className={i === 1 ? "lg:mt-14" : ""}>
                  <Reveal delay={i * 0.12} y={32}>
                    <a href={p.href} target="_blank" rel="noopener noreferrer" aria-label={p.alt} className={`group relative block aspect-[4/5] overflow-hidden bg-sable ${FORMES[i % 2]}`}>
                      <Image src={p.src} alt={p.alt} fill unoptimized sizes="(min-width: 1024px) 28vw, 50vw" className="object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-105" />
                      <span className="absolute inset-0 flex items-center justify-center bg-cacao/35 opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                        <InstagramLogo size={34} weight="light" className="text-creme" aria-hidden />
                      </span>
                    </a>
                  </Reveal>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Image src="/images/logo-brun-court.png" alt={SITE.name} width={300} height={246} className="h-36 w-auto" />
          <p className="mt-6 max-w-[34ch] font-display text-xl italic text-cacao/80">{SITE.baseline}</p>
          {all.length > 0 && (
            <ul className="mt-8 flex gap-3">
              {all.map((l) => {
                const Ico = ICONES[l.id];
                return (
                  <li key={l.id}>
                    <a href={l.href} aria-label={l.label} {...(l.reseau ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="flex h-11 w-11 items-center justify-center rounded-full border border-cacao/30 text-cacao transition duration-300 hover:border-cacao hover:bg-cacao hover:text-creme">
                      <Ico size={20} weight="light" aria-hidden />
                    </a>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        <nav aria-label="Pied de page" className="lg:col-span-3 lg:col-start-7">
          <ul className="space-y-3">
            {SITE.nav.map((n) => (
              <li key={n.href}><a href={n.href} className="text-[0.95rem] font-medium text-cacao/80 transition-colors hover:text-brun">{n.label}</a></li>
            ))}
            <li><a href="/#reserver" className="text-[0.95rem] font-medium text-cacao/80 transition-colors hover:text-brun">Réserver</a></li>
          </ul>
        </nav>
        <div className="lg:col-span-3">
          <p className="font-display text-[1.3rem] italic text-brun font-medium">Certifiée</p>
          <p className="mt-1 font-display text-2xl">{SITE.certification}</p>
          <p className="mt-6 font-display text-[1.3rem] italic text-brun font-medium">Intervention</p>
          <p className="mt-1 font-display text-2xl">À domicile, {SITE.zone.toLowerCase()}</p>
          <p className="mt-1 text-[0.9rem] text-cacao/75">Tous les jours, sur rendez-vous</p>
        </div>
      </div>
      <div className="mx-auto mt-20 flex max-w-[1400px] flex-wrap items-center justify-between gap-4 border-t border-brun/20 pt-6 text-[0.85rem] text-cacao/75">
        <p>&copy; {new Date().getFullYear()} {SITE.name}</p>
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          <a href="/#contre-indications" className="transition-colors hover:text-brun">Contre-indications</a>
          <a href="/conditions-generales-vente" className="transition-colors hover:text-brun">CGV</a>
          <a href="/remboursement" className="transition-colors hover:text-brun">Remboursements</a>
          <a href="/politique-cookies" className="transition-colors hover:text-brun">Cookies</a>
          <a href="/mentions-legales" className="transition-colors hover:text-brun">Mentions légales</a>
        </div>
      </div>
    </footer>
  );
}
