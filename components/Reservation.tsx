"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle } from "@phosphor-icons/react";
import { CURES, SEANCES, eur, type Prestation } from "@/lib/tarifs";
import { SLOTS, lieuDuCreneau, type Lieu } from "@/lib/booking";
import { SITE } from "@/lib/site";
import StripePaymentForm from "./StripePaymentForm";

/**
 * Parcours en 2 étapes : 1) soin, lieu et créneau sur un seul écran, 2) coordonnées, puis confirmation.
 * Disponibilités et rendez-vous : agenda Google via /api/disponibilites et /api/reservation.
 * Soins exclusivement à domicile, avec frais au kilomètre. Créneaux : tous les jours.
 * Sans variables GOOGLE_* (voir .env.example), le site passe en mode démonstration : rien n'est enregistré.
 * Le paiement reste simulé : à brancher (Stripe, SumUp...).
 */

const ALL: Prestation[] = [...SEANCES, ...CURES];
const STEPS = ["Soin et créneau", "Coordonnées", "Confirmation"];
type Avail = Record<string, string[]>;
type Frais = { km: number; frais: number } | "indisponible" | "calcul" | null;

const pad = (n: number) => String(n).padStart(2, "0");
const keyOf = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fromKey = (k: string) => {
  const [y, m, d] = k.split("-").map(Number);
  return new Date(y, m - 1, d);
};
const heure = (t: string) => t.replace(":", "h");
const longDate = (k: string) => fromKey(k).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
const jourCourt = (k: string) => fromKey(k).toLocaleDateString("fr-FR", { weekday: "short" }).replace(".", "");
const moisCourt = (k: string) => fromKey(k).toLocaleDateString("fr-FR", { month: "short" }).replace(".", "");

/** Mode démonstration : créneaux fictifs et stables */
const indispo = (k: string, t: string) => {
  let h = 0;
  for (const c of k + t) h = (h * 31 + c.charCodeAt(0)) % 97;
  return h % 4 === 0;
};
function demoAvail(lieu: Lieu): Avail {
  const out: Avail = {};
  const t = new Date();
  t.setHours(0, 0, 0, 0);
  for (let i = 1; i <= 42; i++) {
    const d = new Date(t);
    d.setDate(t.getDate() + i);
    if (d.getDay() === 0) continue;
    const k = keyOf(d);
    const free = SLOTS.filter((s) => lieuDuCreneau(k, s) === lieu && !indispo(k, s));
    if (free.length) out[k] = free;
  }
  return out;
}

function buildIcs(p: Prestation, dateKey: string, time: string, adresse: string) {
  const [hh, mm] = time.split(":").map(Number);
  const d = fromKey(dateKey);
  const start = new Date(d.getFullYear(), d.getMonth(), d.getDate(), hh, mm);
  const end = new Date(start.getTime() + p.minutes * 60000);
  const f = (x: Date) => `${x.getFullYear()}${pad(x.getMonth() + 1)}${pad(x.getDate())}T${pad(x.getHours())}${pad(x.getMinutes())}00`;
  const stamp = new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//L'Atelier Lift & Drainage//FR", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
    "BEGIN:VEVENT", `UID:${stamp}-${p.id}@latelier`, `DTSTAMP:${stamp}`, `DTSTART:${f(start)}`, `DTEND:${f(end)}`,
    `SUMMARY:${esc(`${p.titre} | L'Atelier`)}`, `LOCATION:${esc(adresse)}`, `DESCRIPTION:${esc(`${p.titre}, ${p.duree}.`)}`,
    "BEGIN:VALARM", "TRIGGER:-PT2H", "ACTION:DISPLAY", "DESCRIPTION:Rendez-vous L'Atelier dans 2 heures", "END:VALARM",
    "END:VEVENT", "END:VCALENDAR",
  ].join("\r\n");
}

const champ =
  "w-full rounded-none border-0 border-b border-creme/30 bg-transparent px-0 py-3 text-[0.95rem] font-light text-creme placeholder:text-creme/65 focus:border-sable focus:outline-none";
const label = "font-display text-[1.3rem] italic leading-snug text-sable/90 font-medium";
const spring = { type: "spring", stiffness: 110, damping: 22 } as const;
const bouton = "rounded-full bg-creme px-8 py-4 text-[0.95rem] font-medium text-cacao transition hover:bg-sable active:scale-[0.98] disabled:opacity-30 disabled:hover:bg-creme";
const tuile = "border px-6 py-5 text-left transition duration-300 rounded-[1.25rem] lg:rounded-[1.75rem]";

type Form = { nom: string; tel: string; email: string; adresse: string; code: string };
const VIDE: Form = { nom: "", tel: "", email: "", adresse: "", code: "" };

export default function Reservation() {
  const [step, setStep] = useState(0);
  const [soinId, setSoinId] = useState<string>(SEANCES[0].id);
  const [onglet, setOnglet] = useState<"seance" | "cure">("seance");
  const [lieu, setLieu] = useState<Lieu>("domicile");
  const [avail, setAvail] = useState<Avail | null>(null);
  const [chargement, setChargement] = useState(false);
  const [demo, setDemo] = useState(false);
  const [erreurDispo, setErreurDispo] = useState("");
  const [toutes, setToutes] = useState(false);
  const [date, setDate] = useState<string | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [seancesCure, setSeancesCure] = useState<{ date: string; time: string }[]>([]);
  const [form, setForm] = useState<Form>(VIDE);
  const [carteCadeau, setCarteCadeau] = useState(false);
  const [carteInfo, setCarteInfo] = useState<{ etat: "attente" | "verif" | "ok" | "invalide" | "demo" | "erreur"; solde?: number }>({ etat: "attente" });
  const [carteResultat, setCarteResultat] = useState<{ applique: number; solde: number; resteAPayer: number } | null>(null);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [adresseFocus, setAdresseFocus] = useState(false);
  const [frais, setFrais] = useState<Frais>(null);
  const [erreur, setErreur] = useState("");
  const [envoi, setEnvoi] = useState(false);
  const [mailEnvoye, setMailEnvoye] = useState(false);
  const [afficherPaiement, setAfficherPaiement] = useState(false);
  const [paymentProcessing, setPaymentProcessing] = useState(false);
  const [cgvOk, setCgvOk] = useState(false);

  const soin = ALL.find((p) => p.id === soinId)!;
  const estCure = soin.id.startsWith("cure-");
  const montantFrais = lieu === "domicile" && frais && typeof frais === "object" ? frais.frais : 0;
  const total = soin.prix + montantFrais;
  const carteOk = carteInfo.etat === "ok";
  const applique = carteOk ? Math.min(carteInfo.solde ?? 0, soin.prix) : 0;
  const aPayer = total - applique;
  const adresseSoin = form.adresse;

  const reinitCreneau = () => {
    setDate(null);
    setTime(null);
    setSeancesCure([]);
    setToutes(false);
  };
  const choisirSoin = (id: string) => {
    setSoinId(id);
    reinitCreneau();
    setOnglet(CURES.some((c) => c.id === id) ? "cure" : "seance");
  };
  const ajouterSeanceCure = (d: string, t: string) => {
    if (seancesCure.length >= 5) return;
    if (seancesCure.some((s) => s.date === d && s.time === t)) return;
    setSeancesCure([...seancesCure, { date: d, time: t }]);
  };
  const supprimerSeanceCure = (index: number) => {
    setSeancesCure(seancesCure.filter((_, i) => i !== index));
  };
  const choisirLieu = (l: Lieu) => {
    if (l === lieu) return;
    setLieu(l);
    reinitCreneau();
  };

  // Arrivée depuis une page de soin (/?soin=corps#reserver) ou un bouton « Réserver » des tarifs
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("soin");
    if (id && ALL.some((p) => p.id === id)) choisirSoin(id);
    const l = new URLSearchParams(window.location.search).get("lieu");
    if (l === "domicile") setLieu(l);
    // Arrivée depuis un e-mail de carte cadeau (/?soin=X&code=Y#reserver) : pré-remplit le code et l'ouvre
    const codeParam = new URLSearchParams(window.location.search).get("code");
    if (codeParam) {
      setForm((f) => ({ ...f, code: codeParam }));
      setCarteCadeau(true);
      verifierCarte(codeParam);
    }
    const onClick = (e: MouseEvent) => {
      const cible = e.target as HTMLElement;
      const a = cible.closest<HTMLAnchorElement>("a[data-soin]");
      if (a?.dataset.soin) {
        choisirSoin(a.dataset.soin);
        setStep(0);
      }
      const b = cible.closest<HTMLAnchorElement>("a[data-lieu]");
      if (b?.dataset.lieu === "domicile") {
        setLieu(b.dataset.lieu);
        reinitCreneau();
        setStep(0);
      }
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  // Lecture de l'agenda : créneaux libres des 6 prochaines semaines pour le lieu choisi, en une seule requête
  useEffect(() => {
    const ctrl = new AbortController();
    setChargement(true);
    setErreurDispo("");
    setAvail(null);
    const demain = new Date();
    demain.setDate(demain.getDate() + 1);
    fetch(`/api/disponibilites?from=${keyOf(demain)}&days=42&minutes=${soin.minutes}&lieu=${lieu}`, { signal: ctrl.signal })
      .then(async (r) => {
        if (r.status === 503) {
          setDemo(true);
          setAvail(demoAvail(lieu));
          return;
        }
        if (!r.ok) throw new Error("dispo");
        const j: { days: Avail } = await r.json();
        setDemo(false);
        setAvail(j.days);
      })
      .catch((e: Error) => {
        if (e.name !== "AbortError") setErreurDispo("Les disponibilités n'ont pas pu être chargées. Merci de réessayer dans un instant.");
      })
      .finally(() => {
        if (!ctrl.signal.aborted) setChargement(false);
      });
    return () => ctrl.abort();
  }, [soin.minutes, lieu]);

  const dates = useMemo(() => (avail ? Object.keys(avail).sort() : []), [avail]);
  const prochain = dates[0] ? { date: dates[0], time: avail![dates[0]][0] } : null;
  const visibles = toutes ? dates : dates.slice(0, 10);
  const set = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));

  // Suggestions d'adresses (API Adresse, data.gouv.fr) pendant la saisie
  useEffect(() => {
    const q = form.adresse.trim();
    if (q.length < 3) {
      setSuggestions([]);
      return;
    }
    const t = setTimeout(async () => {
      try {
        const r = await fetch(`/api/adresses?q=${encodeURIComponent(q)}`);
        const j = (await r.json()) as { adresses?: string[] };
        setSuggestions(j.adresses ?? []);
      } catch {
        setSuggestions([]);
      }
    }, 300);
    return () => clearTimeout(t);
  }, [form.adresse]);

  const choisirSuggestion = (a: string) => {
    setForm((f) => ({ ...f, adresse: a }));
    setSuggestions([]);
    setAdresseFocus(false);
    calculerFrais(a);
  };

  // Frais de déplacement : calculés au kilomètre une fois l'adresse saisie
  const calculerFrais = async (adresseOverride?: string) => {
    const adr = (adresseOverride ?? form.adresse).trim();
    if (lieu !== "domicile" || adr.length < 6) return;
    setFrais("calcul");
    try {
      const r = await fetch(`/api/deplacement?adresse=${encodeURIComponent(adr)}`);
      if (!r.ok) throw new Error("frais");
      setFrais((await r.json()) as { km: number; frais: number });
    } catch {
      setFrais("indisponible");
    }
  };

  /** Vérifie le code saisi auprès du serveur. Renvoie le solde si la carte est utilisable (ou si le site est en démonstration). */
  const verifierCarte = async (codeOverride?: string | React.MouseEvent): Promise<{ ok: boolean; solde?: number }> => {
    const codeSaisi = (typeof codeOverride === "string" ? codeOverride : form.code).trim();
    if (!codeSaisi) return { ok: true };
    setCarteInfo({ etat: "verif" });
    try {
      const r = await fetch("/api/carte-cadeau/verifier", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code: codeSaisi }) });
      if (r.status === 503) {
        setCarteInfo({ etat: "demo" });
        return { ok: true };
      }
      if (!r.ok) throw new Error("verif");
      const j: { valide: boolean; solde?: number } = await r.json();
      setCarteInfo(j.valide ? { etat: "ok", solde: j.solde } : { etat: "invalide" });
      return { ok: j.valide, solde: j.solde };
    } catch {
      setCarteInfo({ etat: "erreur" });
      return { ok: false };
    }
  };

  const confirmer = async () => {
    const adresseOk = form.adresse.trim().length >= 10 && form.adresse.includes(",");
    const telValide = form.tel.trim().length >= 10 && /^\d+$/.test(form.tel.trim());
    const emailValide = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim());

    if (!form.nom.trim() || !telValide || !emailValide || !adresseOk) {
      if (!telValide) {
        setErreur("Le numéro de téléphone doit contenir au moins 10 chiffres.");
      } else if (!emailValide) {
        setErreur("L'adresse e-mail n'est pas valide.");
      } else if (!adresseOk) {
        setErreur("L'adresse doit être complète (rue, code postal, ville).");
      } else {
        setErreur("Merci de renseigner tous les champs correctement.");
      }
      return;
    }
    if (!cgvOk) {
      setErreur("Merci d'accepter les conditions générales de vente pour confirmer votre réservation.");
      return;
    }
    setErreur("");
    // Solde de la carte : état déjà vérifié, ou vérification à la volée
    let soldeCarte: number | undefined = carteInfo.etat === "ok" ? carteInfo.solde : undefined;
    const carteDejaOk = carteInfo.etat === "ok" || carteInfo.etat === "demo";
    if (form.code.trim() && !carteDejaOk) {
      setEnvoi(true);
      const v = await verifierCarte();
      setEnvoi(false);
      if (!v.ok) {
        setErreur("Cette carte cadeau n'est pas valide ou n'a plus de solde. Vérifiez le code ou retirez-le pour payer normalement.");
        return;
      }
      soldeCarte = v.solde;
    }
    if (demo) {
      setStep(2);
      return;
    }
    if (!date || !time) return;
    if (estCure && seancesCure.length < 5) {
      setErreur("Veuillez sélectionner les 5 séances de votre cure.");
      return;
    }

    // Montant réellement à payer : total moins la part couverte par la carte (solde frais, pas état React)
    const appliqueEff = form.code.trim() && soldeCarte != null ? Math.min(soldeCarte, soin.prix) : 0;
    const aPayerEff = total - appliqueEff;
    const useStripe = aPayerEff > 0;
    const codeValide = Boolean(form.code.trim());

    if (useStripe) {
      setAfficherPaiement(true);
    } else {
      // Sans paiement (carte cadeau qui couvre tout ou mode demo)
      setEnvoi(true);
      try {
        const body = {
          soinId: soin.id, date, time, lieu, code: codeValide ? form.code : "",
          client: { nom: form.nom, email: form.email, tel: form.tel, adresse: form.adresse },
          seancesCure: estCure ? seancesCure : undefined,
        };
        const r = await fetch("/api/reservation", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        const corps: { error?: string } = r.ok ? {} : await r.json().catch(() => ({}));
        if (r.status === 409 && corps.error === "carte_solde") {
          setCarteInfo({ etat: "attente" });
          setErreur("Le solde de la carte cadeau a changé. Merci de l'appliquer à nouveau.");
        } else if (r.status === 422) {
          setCarteInfo({ etat: "invalide" });
          setErreur("Cette carte cadeau n'est pas valide ou n'a plus de solde.");
        } else if (r.status === 409) {
          reinitCreneau();
          setStep(0);
          setErreurDispo("Ce créneau vient d'être pris. Merci d'en choisir un autre.");
        } else if (!r.ok) {
          setErreur("La réservation n'a pas pu être enregistrée. Merci de réessayer ou de me contacter.");
        } else {
          const j: { mail?: boolean; carte?: { applique: number; solde: number; resteAPayer: number } | null } = await r.json();
          setMailEnvoye(Boolean(j.mail));
          setCarteResultat(j.carte ?? null);
          setStep(2);
        }
      } catch {
        setErreur("La réservation n'a pas pu être enregistrée. Merci de réessayer ou de me contacter.");
      } finally {
        setEnvoi(false);
      }
    }
  };

  const handlePaymentSuccess = async (paymentIntentId: string) => {
    setEnvoi(true);
    try {
      const body = {
        soinId: soin.id, date, time, lieu, code: carteOk ? form.code : "",
        client: { nom: form.nom, email: form.email, tel: form.tel, adresse: form.adresse },
        paymentIntentId,
        seancesCure: estCure ? seancesCure : undefined,
      };
      const r = await fetch("/api/reservation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const corps: { error?: string } = r.ok ? {} : await r.json().catch(() => ({}));
      if (r.status === 409 && corps.error === "carte_solde") {
        setCarteInfo({ etat: "attente" });
        setErreur("Le solde de la carte cadeau a changé. Merci de l'appliquer à nouveau.");
        setAfficherPaiement(false);
      } else if (r.status === 422) {
        setCarteInfo({ etat: "invalide" });
        setErreur("Cette carte cadeau n'est pas valide ou n'a plus de solde.");
        setAfficherPaiement(false);
      } else if (r.status === 409) {
        reinitCreneau();
        setStep(0);
        setErreurDispo("Ce créneau vient d'être pris. Merci d'en choisir un autre.");
        setAfficherPaiement(false);
      } else if (!r.ok) {
        setErreur("La réservation n'a pas pu être enregistrée. Merci de réessayer ou de me contacter.");
        setAfficherPaiement(false);
      } else {
        const j: { mail?: boolean; carte?: { applique: number; solde: number; resteAPayer: number } | null } = await r.json();
        setMailEnvoye(Boolean(j.mail));
        setCarteResultat(j.carte ?? null);
        setAfficherPaiement(false);
        setStep(2);
      }
    } catch {
      setErreur("La réservation n'a pas pu être enregistrée. Merci de réessayer ou de me contacter.");
      setAfficherPaiement(false);
    } finally {
      setEnvoi(false);
      setPaymentProcessing(false);
    }
  };

  const handlePaymentError = (error: string) => {
    setErreur(error);
    setPaymentProcessing(false);
  };



  const recommencer = () => {
    setStep(0);
    reinitCreneau();
    setForm(VIDE);
    setFrais(null);
    setMailEnvoye(false);
    setCarteCadeau(false);
    setCarteInfo({ etat: "attente" });
    setCarteResultat(null);
    setAfficherPaiement(false);
    setPaymentProcessing(false);
    setErreur("");
    setCgvOk(false);
  };

  return (
    <section id="reserver" aria-labelledby="reserver-title" className="px-3 pb-3 lg:px-5 lg:pb-5">
      <div className="bg-cacao px-6 py-24 text-creme lg:px-12 lg:py-32 rounded-[1.25rem] lg:rounded-[1.75rem]">
        <div className="mx-auto max-w-[1400px]">
          <header className="flex flex-wrap items-end justify-between gap-8">
            <div>
              <p className="font-display text-[1.3rem] italic leading-snug text-sable font-medium">Réservation</p>
              <h2 id="reserver-title" className="mt-3 font-display text-5xl font-normal leading-[1.02] tracking-tight lg:text-7xl">
                Réserver votre <em className="font-normal italic text-sable">drainage</em>
              </h2>
            </div>
            <ol className="flex gap-6" aria-label="Étapes">
              {STEPS.map((s, i) => (
                <li key={s} aria-current={step === i ? "step" : undefined} className={`flex items-center gap-2.5 font-display text-[1.15rem] italic ${step === i ? "text-creme" : i < step ? "text-sable" : "text-creme/65"} font-medium`}>
                  <span className={`flex h-6 w-6 items-center justify-center rounded-full border font-sans text-[0.7rem] not-italic ${step === i ? "border-creme bg-creme text-cacao" : "border-current"}`}>{i + 1}</span>
                  <span className="hidden sm:inline">{s}</span>
                </li>
              ))}
            </ol>
          </header>

          <div className="mt-14 grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-8">
              <AnimatePresence mode="wait">
                <motion.div key={step} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.12 } }} transition={spring}>
                  {step === 0 && (
                    <div className="space-y-14">
                      {/* 1. Le soin */}
                      <div>
                        <div className="flex items-center justify-between gap-6">
                          <h3 className={label}>Votre soin</h3>
                          <div role="tablist" aria-label="Formule" className={`${CURES.length ? "inline-flex" : "hidden"} rounded-full border border-creme/25 p-1`}>
                            {([["seance", "À la séance"], ["cure", "En cure"]] as const).map(([v, l]) => (
                              <button key={v} role="tab" aria-selected={onglet === v} onClick={() => { setOnglet(v); choisirSoin((v === "seance" ? SEANCES : CURES)[0].id); }}
                                className="relative rounded-full px-5 py-2 text-[0.9rem] font-medium">
                                {onglet === v && <motion.span layoutId="resa-pill" transition={spring} className="absolute inset-0 rounded-full bg-creme" />}
                                <span className={`relative transition-colors ${onglet === v ? "text-cacao" : "text-creme/70"}`}>{l}</span>
                              </button>
                            ))}
                          </div>
                        </div>
                        <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                          {(onglet === "seance" ? SEANCES : CURES).map((p) => (
                            <li key={p.id}>
                              <button type="button" aria-pressed={soinId === p.id} onClick={() => choisirSoin(p.id)}
                                className={`${tuile} flex h-full w-full items-center justify-between gap-4 ${soinId === p.id ? "border-creme bg-creme text-cacao" : "border-creme/20 hover:border-creme/60"}`}>
                                <span>
                                  <span className="block font-display text-xl leading-snug">{p.titre.replace("Cure 5 séances, ", "").replace("Drainage lymphatique ", "Drainage ")}</span>
                                  <span className={`mt-1 block font-display text-[1.1rem] italic ${soinId === p.id ? "text-cacao/75" : "text-creme/65"} font-medium`}>{onglet === "cure" ? "5 séances" : p.duree}</span>
                                </span>
                                <span className="font-display text-2xl font-normal">{eur(p.prix)}</span>
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* 2. Le créneau */}
                      <div>
                        <h3 className={label}>Votre créneau{onglet === "cure" ? " pour la première séance" : ""}</h3>
                        {chargement && <p className="mt-6 text-[0.9rem] text-creme/65">Consultation de l&apos;agenda…</p>}
                        {erreurDispo && <p role="alert" className="mt-6 text-[0.9rem] text-sable">{erreurDispo}</p>}
                        {avail && dates.length === 0 && <p className="mt-6 text-[0.95rem] text-creme/70">Aucune disponibilité à domicile dans les six prochaines semaines. Contactez-moi pour trouver un créneau.</p>}

                        {prochain && !date && (
                          <button type="button" onClick={() => { setDate(prochain.date); setTime(prochain.time); }}
                            className="mt-6 flex w-full items-center justify-between gap-6 border border-sable/60 px-6 py-5 text-left transition hover:bg-creme/10 rounded-[1.25rem] lg:rounded-[1.75rem]">
                            <span>
                              <span className="block font-display text-[1.15rem] italic text-sable font-medium">Prochaine disponibilité</span>
                              <span className="mt-1 block font-display text-2xl capitalize">{longDate(prochain.date)}, {heure(prochain.time)}</span>
                            </span>
                            <span className="text-[0.95rem] font-medium text-sable">Choisir</span>
                          </button>
                        )}

                        {dates.length > 0 && (
                          <>
                            <p className="mt-8 text-[0.85rem] text-creme/65">Ou choisissez un autre jour</p>
                            <ul className="mt-4 flex flex-wrap gap-2.5">
                              {visibles.map((k) => (
                                <li key={k}>
                                  <button type="button" aria-pressed={date === k} onClick={() => { setDate(k); setTime(null); }}
                                    className={`flex w-[4.4rem] flex-col items-center rounded-full border py-3 transition ${date === k ? "border-creme bg-creme text-cacao" : "border-creme/25 hover:border-creme/70"}`}>
                                    <span className="text-[0.8rem] opacity-70">{jourCourt(k)}</span>
                                    <span className="font-display text-2xl leading-none">{fromKey(k).getDate()}</span>
                                    <span className="mt-0.5 text-[0.8rem] opacity-70">{moisCourt(k)}</span>
                                  </button>
                                </li>
                              ))}
                              {!toutes && dates.length > 10 && (
                                <li>
                                  <button type="button" onClick={() => setToutes(true)} className="flex h-full min-h-[5.4rem] w-[4.4rem] items-center justify-center rounded-full border border-dashed border-creme/30 text-[0.9rem] font-medium text-creme/65 transition hover:text-creme">Plus</button>
                                </li>
                              )}
                            </ul>
                          </>
                        )}

                        {date && avail?.[date] && (
                          <div className="mt-8">
                            <p className="text-[0.9rem] capitalize text-creme/65">{longDate(date)}</p>
                            <ul className="mt-4 flex flex-wrap gap-2.5">
                              {avail[date].map((t) => (
                                <li key={t}>
                                  <button type="button" aria-pressed={time === t} onClick={() => {
                                    if (estCure) {
                                      ajouterSeanceCure(date, t);
                                      setDate(null);
                                      setTime(null);
                                    } else {
                                      setTime(t);
                                    }
                                  }}
                                    className={`rounded-full border px-6 py-3 text-sm transition ${time === t || (estCure && seancesCure.some((s) => s.date === date && s.time === t)) ? "border-creme bg-creme text-cacao" : "border-creme/30 hover:border-creme"}`}>{heure(t)}</button>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {estCure && seancesCure.length > 0 && (
                          <div className="mt-8">
                            <h4 className="font-display text-xl italic text-sable font-medium">Vos 5 séances ({seancesCure.length}/5)</h4>
                            <ul className="mt-4 space-y-2">
                              {seancesCure.map((s, i) => (
                                <li key={`${s.date}-${s.time}-${i}`} className="flex items-center justify-between border border-creme/20 px-4 py-3 rounded-lg">
                                  <span className="font-display text-lg capitalize">{longDate(s.date)} à {heure(s.time)}</span>
                                  <button type="button" onClick={() => supprimerSeanceCure(i)} className="text-creme/60 hover:text-sable text-sm">Supprimer</button>
                                </li>
                              ))}
                            </ul>
                            {seancesCure.length < 5 && (
                              <p className="mt-4 text-[0.9rem] text-creme/65">Choisissez {5 - seancesCure.length} séance(s) supplémentaire(s) en sélectionnant d'autres créneaux ci-dessus.</p>
                            )}
                          </div>
                        )}
                        {demo && <p className="mt-6 text-[0.8rem] text-creme/65">Mode démonstration : créneaux fictifs.</p>}
                      </div>
                    </div>
                  )}

                  {step === 1 && (
                    <div>
                      {!afficherPaiement ? (
                        <>
                          <div className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
                            <label className="block"><span className={label}>Nom et prénom</span><input className={champ} value={form.nom} onChange={set("nom")} autoComplete="name" /></label>
                            <label className="block"><span className={label}>Téléphone</span><input type="tel" className={champ} value={form.tel} onChange={(e) => { const val = e.target.value.replace(/\D/g, ""); set("tel")({ target: { value: val } } as React.ChangeEvent<HTMLInputElement>); }} placeholder="06 12 34 56 78" autoComplete="tel" /></label>
                            <label className="block"><span className={label}>E-mail</span><input type="email" className={champ} value={form.email} onChange={set("email")} autoComplete="email" /></label>
                            <div className="relative">
                              <label className="block"><span className={label}>Adresse du soin</span>
                                <input className={champ} value={form.adresse} onChange={set("adresse")} onFocus={() => setAdresseFocus(true)} onBlur={() => setTimeout(() => setAdresseFocus(false), 150)} onBlurCapture={() => calculerFrais()} placeholder="Ex: 12 rue de la République, 44340 Bouguenais" autoComplete="street-address" />
                              </label>
                              {adresseFocus && suggestions.length > 0 && (
                                <ul className="absolute left-0 right-0 top-full z-20 mt-1 max-h-56 overflow-auto border border-creme/25 bg-cacao shadow-lg">
                                  {suggestions.map((a) => (
                                    <li key={a}>
                                      <button type="button" onMouseDown={(e) => { e.preventDefault(); choisirSuggestion(a); }} className="block w-full px-4 py-2.5 text-left text-[0.85rem] font-light text-creme/85 transition hover:bg-creme/10 hover:text-creme">
                                        {a}
                                      </button>
                                    </li>
                                  ))}
                                </ul>
                              )}
                            </div>
                          </div>

                          <p className="mt-5 max-w-[56ch] text-[0.9rem] leading-relaxed text-creme/65" aria-live="polite">
                              {frais === "calcul" && "Calcul des frais de déplacement…"}
                              {typeof frais === "object" && frais && `Frais de déplacement : ${eur(frais.frais)} (${frais.km} km depuis le point de départ).`}
                              {(frais === null || frais === "indisponible") && "Les frais de déplacement, calculés au kilomètre, vous sont indiqués avant le règlement."}
                            </p>

                          <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
                            {carteCadeau ? (
                              <div className="min-w-[16rem]">
                                <label className="block"><span className={label}>Code de la carte cadeau</span>
                                  <input className={champ} value={form.code} onChange={(e) => { set("code")(e); setCarteInfo({ etat: "attente" }); }} placeholder="ATELIER-XXXX-XXXX" autoCapitalize="characters" />
                                </label>
                                <div className="mt-3 flex flex-wrap items-center gap-4">
                                  <button type="button" onClick={verifierCarte} disabled={!form.code.trim() || carteInfo.etat === "verif"} className="rounded-full border border-creme/50 px-5 py-2 text-[0.9rem] font-medium transition hover:bg-creme hover:text-cacao disabled:opacity-40">
                                    {carteInfo.etat === "verif" ? "Vérification…" : "Appliquer"}
                                  </button>
                                  <p className="text-[0.9rem] text-creme/85" aria-live="polite">
                                    {carteInfo.etat === "ok" && `Carte valide, solde ${eur(carteInfo.solde ?? 0)}.`}
                                    {carteInfo.etat === "invalide" && "Ce code n'est pas valide ou n'a plus de solde."}
                                    {carteInfo.etat === "erreur" && "La vérification a échoué. Merci de réessayer."}
                                    {carteInfo.etat === "demo" && "Mode démonstration : le code n'est pas vérifié."}
                                  </p>
                                </div>
                              </div>
                            ) : (
                              <button type="button" onClick={() => setCarteCadeau(true)} className="border-b border-creme/40 pb-1 text-[0.9rem] font-medium text-creme/70 transition-colors hover:border-sable hover:text-sable">J&apos;ai une carte cadeau</button>
                            )}
                          </div>

                          <p className="mt-10 max-w-[58ch] text-[0.85rem] leading-relaxed text-creme/65">En réservant, vous confirmez ne présenter aucun des cas à différer et fournir un certificat médical si votre situation l&apos;exige (voir les <a href="/#contre-indications" className="underline underline-offset-4 hover:text-sable">contre-indications</a>). Je ne prends pas en charge les femmes enceintes.</p>
                          <p className="mt-4 max-w-[58ch] text-[0.8rem] leading-relaxed text-creme/65">Le règlement sécurisé est effectué via Stripe. Paiement par carte bancaire.</p>

                          <label className="mt-8 flex max-w-[58ch] cursor-pointer items-start gap-3 text-[0.85rem] leading-relaxed text-creme/75">
                            <input type="checkbox" checked={cgvOk} onChange={(e) => setCgvOk(e.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-sable" />
                            <span>
                              J&apos;ai lu et j&apos;accepte les <a href="/conditions-generales-vente" target="_blank" className="underline underline-offset-4 hover:text-sable">conditions générales de vente</a> et la <a href="/remboursement" target="_blank" className="underline underline-offset-4 hover:text-sable">politique d&apos;annulation</a>, et je renonce expressément au droit de rétractation pour cette prestation datée, conformément à l&apos;article L221-28 du Code de la consommation.
                            </span>
                          </label>
                          {erreur && <p role="alert" className="mt-6 text-sm text-sable">{erreur}</p>}
                          <div className="mt-10 flex items-center gap-8">
                            <button type="button" onClick={() => setStep(0)} className="text-[0.95rem] font-medium text-creme/65 transition-colors hover:text-creme">Retour</button>
                            <button type="button" onClick={confirmer} disabled={envoi} className={bouton}>
                              {envoi ? "Enregistrement…" : carteOk && aPayer <= 0 ? "Confirmer avec ma carte cadeau" : `Confirmer et payer ${eur(aPayer)}`}
                            </button>
                          </div>
                        </>
                      ) : (
                        <div>
                          <button type="button" onClick={() => setAfficherPaiement(false)} className="text-[0.95rem] font-medium text-creme/65 transition-colors hover:text-creme mb-6">← Retour aux coordonnées</button>
                          <StripePaymentForm
                            montant={aPayer}
                            soinId={soin.id}
                            onPaymentSuccess={handlePaymentSuccess}
                            onPaymentError={handlePaymentError}
                            processing={paymentProcessing}
                            setProcessing={setPaymentProcessing}
                          />
                          {erreur && <p role="alert" className="mt-6 text-sm text-sable">{erreur}</p>}
                        </div>
                      )}
                    </div>
                  )}

                  {step === 2 && date && time && (
                    <div>
                      <CheckCircle size={44} weight="light" className="text-sable" />
                      <h3 className="mt-6 font-display text-4xl font-normal lg:text-5xl">Votre rendez-vous est confirmé</h3>
                      <p className="mt-5 max-w-[56ch] text-[1rem] leading-relaxed text-creme/75">
                        {soin.titre}, le {longDate(date)} à {heure(time)}, à l'adresse indiquée.
                        {demo ? " Mode démonstration : rien n'a été inscrit dans l'agenda." : " Votre créneau est inscrit dans l'agenda de la praticienne."}
                        {mailEnvoye ? ` Un e-mail de confirmation est envoyé à ${form.email}.` : ""}
                        {soin.prixUnitaire5 ? " Les séances suivantes sont à planifier ensemble." : ""}
                        {carteResultat ? ` Carte cadeau : ${eur(carteResultat.applique)} utilisés, solde restant ${eur(carteResultat.solde)}.${carteResultat.resteAPayer > 0 ? ` Reste à régler pour le soin : ${eur(carteResultat.resteAPayer)}.` : ""}` : ""}
                      </p>
                      <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-5">
                        <button type="button" onClick={recommencer} className={bouton}>Nouvelle réservation</button>
                      </div>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            <aside className="lg:col-span-4" aria-label="Récapitulatif">
              <div className="border border-creme/20 p-8 lg:sticky lg:top-32 rounded-[1.25rem] lg:rounded-[1.75rem]">
                <p className="font-display text-[1.3rem] italic text-sable font-medium">Votre réservation</p>
                <p className="mt-4 font-display text-2xl leading-snug">{soin.titre}</p>
                <p className="mt-1 font-display text-[1.1rem] italic text-creme/65 font-medium">{soin.duree}</p>
                <p className="mt-5 text-[0.95rem] text-creme/80">À domicile, {SITE.zone.toLowerCase()}</p>
                <p className="mt-2 min-h-[1.5rem] text-sm capitalize text-creme/80">{date && time ? `${longDate(date)}, ${heure(time)}` : "Créneau à choisir"}</p>
                <div className="mt-6 border-t border-creme/15 pt-5">
                  {montantFrais > 0 && <p className="mb-2 text-[0.9rem] text-creme/65">Soin {eur(soin.prix)} + déplacement {eur(montantFrais)}</p>}
                  {carteOk && <p className="mb-2 text-[0.9rem] text-creme/85">Carte cadeau : −{eur(applique)}</p>}
                  <p className="font-display text-4xl font-normal">{eur(aPayer)}</p>
                  {lieu === "domicile" && montantFrais === 0 && <p className="mt-2 text-[0.85rem] text-creme/65">Hors frais de déplacement</p>}
                </div>
                {step === 0 && (
                  <button type="button" disabled={!date || !time} onClick={() => setStep(1)} className={`${bouton} mt-8 w-full`}>Continuer</button>
                )}
              </div>
            </aside>
          </div>
        </div>
      </div>
    </section>
  );
}
