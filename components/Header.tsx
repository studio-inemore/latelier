"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Gift, List, X, CaretDown } from "@phosphor-icons/react";
import { SITE } from "@/lib/site";
import { SEANCES } from "@/lib/tarifs";
import { formuleSlug } from "@/lib/formules";
import AccessibilityButton from "./AccessibilityButton";

const NAV_SANS_CADEAU = SITE.nav.filter((item) => item.label !== "Carte cadeau");

const NOM_SOIN: Record<string, string> = { corps: "Drainage du corps", "corps-visage": "Corps et visage", jambes: "Jambes", ventre: "Ventre", "miracle-face": "Miracle Face", remodelage: "Remodelage" };

export default function Header({ solid = false }: { solid?: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const alt = solid || scrolled;
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleNavClick = (href: string) => {
    setOpen(false);
    if (pathname === "/") {
      // On home page, scroll to section
      const selector = href.replace("/", "");
      const element = document.querySelector(selector);
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
      }
    } else {
      // On other pages, navigate to home then scroll
      router.push(href);
    }
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-500 ${
        alt ? "border-b border-brun/10 bg-creme/90 text-cacao backdrop-blur-md" : "bg-transparent text-creme"
      }`}
    >
      <div className="mx-auto grid max-w-[1400px] grid-cols-[1fr_auto_1fr] items-center px-6 py-4 lg:px-12">
        <button onClick={() => { setOpen(false); if (pathname === "/") { window.scrollTo({ top: 0, behavior: "smooth" }); } else { router.push("/"); } }} aria-label={SITE.name} className="flex items-center gap-3 justify-self-start">
          <Image src={alt ? "/images/monogramme-brun.png" : "/images/monogramme-creme.png"} alt="" width={44} height={20} className="h-6 w-auto" priority />
          <span className={`font-display text-xl tracking-[0.18em] ${alt ? "text-brun" : "text-creme"}`}>L&apos;ATELIER</span>
        </button>

        <nav className="hidden items-center gap-9 justify-self-center lg:flex" aria-label="Navigation principale">
          {NAV_SANS_CADEAU.map((item) => (
            item.label === "Soins" ? (
              <div key={item.href} className="relative" onMouseEnter={() => setDropdownOpen(true)} onMouseLeave={() => setDropdownOpen(false)}>
                <button
                  className={`flex items-center gap-1 text-[0.95rem] font-medium transition-colors hover:text-brun ${alt ? "text-cacao/80" : "text-creme/90"}`}
                  onClick={() => handleNavClick(item.href)}
                >
                  {item.label}
                  <CaretDown size={14} weight="light" />
                </button>
                <AnimatePresence>
                  {dropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.15 }}
                      className="absolute left-0 top-full mt-2 w-56 border border-brun/10 bg-creme shadow-lg"
                    >
                      <ul className="py-2">
                        <li>
                          <a href="/prestations/drainage-lymphatique-corps" className="block px-4 py-2 text-sm text-cacao hover:bg-brun/5">Drainage lymphatique</a>
                        </li>
                        {SEANCES.filter((p) => p.id !== "corps").map((p) => (
                          <li key={p.id}>
                            <a href={`/prestations/${formuleSlug(p.id)}`} className="block px-4 py-2 text-sm text-cacao hover:bg-brun/5">{NOM_SOIN[p.id] ?? p.titre}</a>
                          </li>
                        ))}
                      </ul>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <button
                key={item.href}
                onClick={() => handleNavClick(item.href)}
                className={`text-[0.95rem] font-medium transition-colors hover:text-brun ${alt ? "text-cacao/80" : "text-creme/90"}`}
              >
                {item.label}
              </button>
            )
          ))}
        </nav>

        <div className="hidden items-center justify-self-end gap-4 lg:flex">
          <button
            onClick={() => handleNavClick("/#carte-cadeau")}
            className={`flex items-center gap-2 rounded-full border px-6 py-2.5 text-[0.95rem] font-medium transition duration-300 active:scale-[0.98] ${alt ? "border-brun/30 text-cacao/80 hover:border-brun hover:text-brun" : "border-creme/40 text-creme/80 hover:border-creme hover:text-creme"}`}
          >
            <Gift size={18} weight="light" aria-hidden />
            Carte cadeau
          </button>
          <button
            onClick={() => handleNavClick("/#reserver")}
            className={`rounded-full border px-6 py-2.5 text-[0.95rem] font-medium transition duration-300 active:scale-[0.98] ${alt ? "border-cacao text-cacao hover:bg-cacao hover:text-creme" : "border-creme/70 text-creme hover:bg-creme hover:text-cacao"}`}
          >
            Réserver
          </button>
          <AccessibilityButton surClair={alt} />
        </div>

        <div className="col-start-3 flex items-center justify-self-end gap-3 lg:hidden">
          <button
            onClick={() => handleNavClick("/#carte-cadeau")}
            aria-label="Carte cadeau"
            className={`flex h-10 items-center gap-2 rounded-full border px-4 text-[0.9rem] font-medium transition duration-300 active:scale-[0.97] ${alt ? "border-cacao/50 text-cacao" : "border-creme/70 text-creme"}`}
          >
            <Gift size={20} weight="light" aria-hidden />
            <span>Cadeau</span>
          </button>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
            aria-expanded={open}
          >
            {open ? <X size={26} weight="light" /> : <List size={26} weight="light" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ type: "spring", stiffness: 140, damping: 22 }}
            className="border-t border-brun/10 bg-creme px-6 pb-8 pt-4 lg:hidden"
            aria-label="Navigation mobile"
          >
            <ul className="flex flex-col">
              {NAV_SANS_CADEAU.map((item) => (
                <li key={item.href} className="border-b border-brun/10">
                  {item.label === "Soins" ? (
                    <div className="py-4">
                      <button
                        onClick={() => setDropdownOpen(!dropdownOpen)}
                        className="flex w-full items-center justify-between font-display text-2xl text-cacao"
                      >
                        {item.label}
                        <CaretDown size={20} weight="light" className={`transition-transform ${dropdownOpen ? "rotate-180" : ""}`} />
                      </button>
                      <AnimatePresence>
                        {dropdownOpen && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            className="mt-2 space-y-1 pl-4"
                          >
                            <a href="/prestations/drainage-lymphatique-corps" onClick={() => setOpen(false)} className="block py-2 text-lg text-cacao/80">Drainage lymphatique</a>
                            {SEANCES.filter((p) => p.id !== "corps").map((p) => (
                              <a key={p.id} href={`/prestations/${formuleSlug(p.id)}`} onClick={() => setOpen(false)} className="block py-2 text-lg text-cacao/75">{NOM_SOIN[p.id] ?? p.titre}</a>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  ) : (
                    <a
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className="block py-4 font-display text-2xl text-cacao"
                    >
                      {item.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <button onClick={() => handleNavClick("/#reserver")} className="rounded-full bg-cacao py-4 text-center text-[0.95rem] font-medium text-creme">
                Réserver un soin
              </button>
              <button onClick={() => handleNavClick("/#carte-cadeau")} className="flex items-center justify-center gap-2 rounded-full border border-cacao py-4 text-center text-[0.95rem] font-medium text-cacao">
                <Gift size={20} weight="light" aria-hidden />
                Carte cadeau
              </button>
            </div>
            <div className="mt-4 flex justify-center">
              <AccessibilityButton surClair />
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
