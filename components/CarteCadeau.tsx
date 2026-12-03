"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import CarteVisuel from "./CarteVisuel";
import { CURES, SEANCES, eur } from "@/lib/tarifs";
import StripeGiftCardForm from "./StripeGiftCardForm";
import { CircleNotch } from "@phosphor-icons/react";

/**
 * Paiement par Stripe Checkout (/api/carte-cadeau/checkout). Après le paiement, le webhook Stripe crée la carte (code unique)
 * et l'envoie par e-mail, tout de suite ou à la date choisie. Sans clés Stripe (voir .env.example), ce formulaire reste en démonstration.
 */

const champ =
  "w-full rounded-none border-0 border-b border-brun/30 bg-transparent px-0 py-3 text-[0.95rem] font-light text-cacao placeholder:text-cacao/75 focus:border-terre focus:outline-none";
const label = "font-display text-[1.3rem] italic leading-snug text-brun font-medium";
const spring = { type: "spring", stiffness: 110, damping: 22 } as const;

const code = () => {
  const c = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bloc = () => Array.from({ length: 4 }, () => c[Math.floor(Math.random() * c.length)]).join("");
  return `ATELIER-${bloc()}-${bloc()}`;
};

export default function CarteCadeau() {
  const [mode, setMode] = useState<"seance" | "cure">("seance");
  const [soinId, setSoinId] = useState(SEANCES[0].id);
  const [de, setDe] = useState("");
  const [pour, setPour] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [date, setDate] = useState("");
  const [emailAcheteur, setEmailAcheteur] = useState("");
  const [enCours, setEnCours] = useState(false);
  const [demo, setDemo] = useState(false);
  const [erreur, setErreur] = useState("");
  const [envoyee, setEnvoyee] = useState<string | null>(null);
  const [afficherPaiement, setAfficherPaiement] = useState(false);
  const [paymentProcessing, setPaymentProcessing] = useState(false);
  const [cgvOk, setCgvOk] = useState(false);
  const aujourdhui = new Date().toISOString().slice(0, 10);
  const dansUnAn = new Date(Date.now() + 365 * 86400_000).toISOString().slice(0, 10);

  const prestations = mode === "seance" ? SEANCES : CURES;
  const soin = prestations.find((s) => s.id === soinId) || prestations[0];
  const valeur = soin.prix;

  const envoyer = async () => {
    if (!pour.trim() || !de.trim() || !email.includes("@") || !emailAcheteur.includes("@")) {
      setErreur("Merci de renseigner les deux prénoms et les deux adresses e-mail.");
      return;
    }
    if (!cgvOk) {
      setErreur("Merci d'accepter les conditions générales de vente pour continuer.");
      return;
    }
    setErreur("");
    setAfficherPaiement(true);
  };

  const handlePaymentSuccess = async (paymentIntentId: string) => {
    setEnCours(true);
    setPaymentProcessing(true);
    try {
      const r = await fetch("/api/carte-cadeau/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentIntentId }),
      });
      if (!r.ok) {
        setErreur("Le paiement a échoué. Merci de réessayer.");
        setAfficherPaiement(false);
      } else {
        setEnvoyee(code());
        setAfficherPaiement(false);
        // Garder l'utilisateur sur la section carte cadeau
        setTimeout(() => {
          const section = document.getElementById("carte-cadeau");
          if (section) {
            section.scrollIntoView({ behavior: "smooth", block: "start" });
          }
        }, 100);
      }
    } catch {
      setErreur("Le paiement a échoué. Merci de réessayer.");
      setAfficherPaiement(false);
    } finally {
      setEnCours(false);
      setPaymentProcessing(false);
    }
  };

  const handlePaymentError = (error: string) => {
    setErreur(error);
    setPaymentProcessing(false);
  };

  return (
    <section id="carte-cadeau" aria-labelledby="cadeau-title" className="px-6 py-28 lg:px-12 lg:py-40">
      <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-16 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-6">
          <p className="font-display text-[1.3rem] italic leading-snug text-brun font-medium">Carte cadeau</p>
          <h2 id="cadeau-title" className="mt-5 font-display text-5xl font-normal leading-[1.02] tracking-tight text-cacao lg:text-7xl">
            Offrir un <em className="font-normal italic text-brun">moment</em> de soin
          </h2>
          <p className="mt-6 max-w-[46ch] text-[0.95rem] font-normal leading-relaxed text-cacao/75">
            Choisissez une séance ou une cure. La carte est envoyée par e-mail à la personne de votre choix, tout de suite ou à la date que vous indiquez.
          </p>

          <AnimatePresence mode="wait">
            {envoyee ? (
              <motion.div key="ok" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={spring} className="mt-14">
                <h3 className="font-display text-3xl lg:text-4xl">La carte est en route</h3>
                <p className="mt-4 max-w-[46ch] text-[0.95rem] font-normal leading-relaxed text-cacao/75">
                  {pour} la recevra par e-mail à l&apos;adresse {email}{date ? `, le ${new Date(date).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}` : ""}. {demo ? " (Mode démonstration : aucun paiement ni envoi réel.)" : ""} Code de la carte : <span className="tracking-[0.12em] text-cacao">{envoyee}</span>
                </p>
                <button type="button" onClick={() => { setEnvoyee(null); setCgvOk(false); }} className="mt-8 border-b border-cacao/40 pb-1 text-[0.95rem] font-medium transition-colors hover:border-terre hover:text-brun">Offrir une autre carte</button>
              </motion.div>
            ) : (
              <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.12 } }} className="mt-12" layout>
                <div className="mt-8">
                  <div className="mb-6">
                    <label className="block mb-3"><span className={label}>Type de prestation</span></label>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setMode("seance");
                          setSoinId(SEANCES[0].id);
                        }}
                        className={`flex-1 rounded-full px-6 py-3 text-[0.95rem] font-medium transition ${mode === "seance" ? "bg-cacao text-creme" : "border border-brun/30 text-cacao hover:border-brun"}`}
                      >
                        À la séance
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMode("cure");
                          setSoinId(CURES[0].id);
                        }}
                        className={`flex-1 rounded-full px-6 py-3 text-[0.95rem] font-medium transition ${mode === "cure" ? "bg-cacao text-creme" : "border border-brun/30 text-cacao hover:border-brun"}`}
                      >
                        En cure (5 séances)
                      </button>
                    </div>
                  </div>
                  <label className="block mb-4"><span className={label}>Choisissez le soin à offrir</span></label>
                  <ul className="border-t border-brun/15">
                    {prestations.map((p) => (
                      <li key={p.id} className="border-b border-brun/15">
                        <button type="button" aria-pressed={soinId === p.id} onClick={() => setSoinId(p.id)} className={`flex w-full items-center justify-between gap-6 py-4 text-left transition-colors ${soinId === p.id ? "text-brun" : "hover:text-brun"}`}>
                          <span className="font-display text-xl">{p.titre}</span>
                          <span className="font-display text-2xl font-normal">{eur(p.prix)}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-12 grid gap-x-10 gap-y-8 sm:grid-cols-2">
                  <label className="block"><span className={label}>Pour</span><input className={champ} value={pour} onChange={(e) => setPour(e.target.value)} placeholder="Prénom du bénéficiaire" /></label>
                  <label className="block"><span className={label}>De la part de</span><input className={champ} value={de} onChange={(e) => setDe(e.target.value)} placeholder="Votre prénom" /></label>
                  <label className="block"><span className={label}>E-mail du bénéficiaire</span><input type="email" className={champ} value={email} onChange={(e) => setEmail(e.target.value)} /></label>
                  <label className="block"><span className={label}>Votre e-mail</span><input type="email" className={champ} value={emailAcheteur} onChange={(e) => setEmailAcheteur(e.target.value)} autoComplete="email" /></label>
                  <label className="block"><span className={label}>Envoi le (facultatif)</span><input type="date" className={champ} value={date} min={aujourdhui} max={dansUnAn} onChange={(e) => setDate(e.target.value)} /></label>
                  <label className="block sm:col-span-2"><span className={label}>Message (facultatif)</span><input className={champ} value={message} onChange={(e) => setMessage(e.target.value.slice(0, 140))} placeholder="Quelques mots pour accompagner la carte" /></label>
                </div>

                {erreur && <p role="alert" className="mt-6 text-sm text-brun">{erreur}</p>}
                <label className="mt-8 flex max-w-[48ch] cursor-pointer items-start gap-3 text-[0.85rem] leading-relaxed text-cacao/75">
                  <input type="checkbox" checked={cgvOk} onChange={(e) => setCgvOk(e.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-brun" />
                  <span>
                    J&apos;ai lu et j&apos;accepte les <a href="/conditions-generales-vente" target="_blank" className="underline underline-offset-4 hover:text-brun">conditions générales de vente</a>. La carte cadeau est remboursable sous 14 jours si elle n&apos;a pas été utilisée (voir la <a href="/remboursement" target="_blank" className="underline underline-offset-4 hover:text-brun">politique d&apos;annulation</a>).
                  </span>
                </label>
                {!afficherPaiement ? (
                  <>
                    <button type="button" onClick={envoyer} disabled={enCours} className="mt-10 rounded-full bg-cacao px-9 py-4 text-[0.95rem] font-medium text-creme transition duration-300 hover:bg-brun active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-3">
                      {enCours ? (
                        <>
                          <CircleNotch size={18} className="animate-spin" />
                          Chargement…
                        </>
                      ) : (
                        `Payer ${eur(valeur)} et offrir`
                      )}
                    </button>
                    <p className="mt-4 max-w-[48ch] text-[0.85rem] font-normal text-cacao/75">Paiement sécurisé en ligne. La carte est envoyée par e-mail dès la confirmation du paiement.</p>
                  </>
                ) : (
                  <div className="mt-8">
                    <button type="button" onClick={() => setAfficherPaiement(false)} className="text-[0.95rem] font-medium text-cacao/65 transition-colors hover:text-cacao mb-6">← Retour au formulaire</button>
                    <StripeGiftCardForm
                      montant={valeur}
                      metadata={{
                        soinId,
                        de,
                        pour,
                        emailBeneficiaire: email,
                        emailAcheteur,
                        message,
                        date,
                      }}
                      onPaymentSuccess={handlePaymentSuccess}
                      onPaymentError={handlePaymentError}
                      processing={paymentProcessing}
                      setProcessing={setPaymentProcessing}
                    />
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="lg:col-span-5 lg:col-start-8">
          <div className="lg:sticky lg:top-32">
            <CarteVisuel montant={valeur >= 20 ? valeur : null} soin={soin.titre} pour={pour} de={de} message={message} />
            <p className="mt-6 text-[0.75rem] font-normal text-cacao/75">Aperçu de la carte reçue par e-mail. Les informations se remplissent au fur et à mesure.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
