"use client";

import { useState } from "react";
import { SITE } from "@/lib/site";

/** INTERFACE SIMULÉE : le message n'est pas envoyé. À brancher sur votre messagerie ou un service de formulaires. */
const champ =
  "w-full rounded-none border-0 border-b border-brun/30 bg-transparent px-0 py-3 text-[0.95rem] font-light text-cacao placeholder:text-cacao/75 focus:border-terre focus:outline-none";
const label = "font-display text-[1.3rem] italic leading-snug text-brun font-medium";

export default function Contact() {
  const [ok, setOk] = useState(false);
  const [nom, setNom] = useState("");
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const { email: mail, tel, instagram } = SITE.contact;

  const envoyer = () => {
    if (!nom.trim() || !email.includes("@") || !msg.trim()) {
      setErr("Merci de renseigner votre nom, un e-mail valide et votre message.");
      return;
    }
    setErr("");
    setOk(true);
  };

  return (
    <section id="contact" aria-labelledby="contact-title" className="px-3 pb-3 lg:px-5 lg:pb-5">
      <div className="bg-sable/60 px-6 py-24 lg:px-12 lg:py-36 rounded-[1.25rem] lg:rounded-[1.75rem]">
        <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-16 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <p className="font-display text-[1.3rem] italic leading-snug text-brun font-medium">Contact</p>
            <h2 id="contact-title" className="mt-5 font-display text-5xl font-light leading-[1.02] tracking-tight text-cacao lg:text-7xl">
              Une question, <em className="font-normal italic text-brun">un projet</em> de soin
            </h2>
            <dl className="mt-12 space-y-7">
              <div>
                <dt className={label}>À domicile</dt>
                <dd className="mt-2 font-display text-2xl">{SITE.zone}</dd>
                <dd className="mt-1 text-[0.95rem] text-cacao/75">Tous les jours, de 9h à 19h. Frais de déplacement calculés au kilomètre.</dd>
              </div>
              {mail && <div><dt className={label}>E-mail</dt><dd className="mt-2 font-display text-2xl"><a className="hover:text-brun" href={`mailto:${mail}`}>{mail}</a></dd></div>}
              {tel && <div><dt className={label}>Téléphone</dt><dd className="mt-2 font-display text-2xl"><a className="hover:text-brun" href={`tel:${String(tel).replace(/\s/g, "")}`}>{tel}</a></dd></div>}
              {instagram && <div><dt className={label}>Instagram</dt><dd className="mt-2 font-display text-2xl"><a className="hover:text-brun" href={`https://instagram.com/${String(instagram).replace("@", "")}`}>{instagram}</a></dd></div>}
            </dl>
          </div>

          <div className="lg:col-span-6 lg:col-start-7">
            {ok ? (
              <div>
                <h3 className="font-display text-3xl lg:text-4xl">Message bien reçu</h3>
                <p className="mt-4 max-w-[44ch] text-[0.95rem] leading-relaxed text-cacao/75">Merci {nom}, vous recevrez une réponse à l&apos;adresse {email}.</p>
              </div>
            ) : (
              <div>
                <div className="grid gap-8 sm:grid-cols-2">
                  <label className="block"><span className={label}>Nom</span><input className={champ} value={nom} onChange={(e) => setNom(e.target.value)} autoComplete="name" /></label>
                  <label className="block"><span className={label}>E-mail</span><input type="email" className={champ} value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></label>
                  <label className="block sm:col-span-2"><span className={label}>Message</span><textarea rows={5} className={`${champ} resize-none`} value={msg} onChange={(e) => setMsg(e.target.value)} /></label>
                </div>
                {err && <p role="alert" className="mt-6 text-sm text-brun">{err}</p>}
                <button type="button" onClick={envoyer} className="mt-10 rounded-full bg-cacao px-9 py-4 text-[0.95rem] font-medium text-creme transition duration-300 hover:bg-brun active:scale-[0.98]">Envoyer</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
