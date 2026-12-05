import { aujourdhui, creerCarte, marquerEnvoyee, planifierEnvoi, type Carte } from "./cartes";
import { envoyer, mailConfigured } from "./mail";
import { mailAcheteur, mailBeneficiaire, mailPraticienne } from "./mail-carte";
import { getStore } from "./store";
import { findPrestation } from "./booking";
import type { StripeSession } from "./stripe";

const site = () => process.env.NEXT_PUBLIC_SITE_URL ?? "";
const infos = (c: Carte) => ({ code: c.code, montant: c.montant, intitule: c.intitule, de: c.de, pour: c.pour, message: c.message, site: site(), soinId: c.soinId });

/** Génère le visuel de la carte et le joint en pièce jointe inline (CID), pour que l'image s'affiche même si le domaine n'est pas encore public. */
async function imageCarte(carte: Carte) {
  const s = site();
  if (!s) return null;
  const q = new URLSearchParams({ montant: String(carte.montant), intitule: carte.intitule, pour: carte.pour, de: carte.de, message: carte.message, code: carte.code });
  try {
    const r = await fetch(`${s}/api/carte-image?${q}`, { cache: "no-store" });
    if (!r.ok) return null;
    const buf = Buffer.from(await r.arrayBuffer());
    return { cid: "carte-cadeau", filename: "carte-cadeau.png", content: buf, contentType: "image/png" };
  } catch {
    return null;
  }
}

/** Envoie la carte à la personne qui la reçoit. En cas d'échec (ou sans configuration d'e-mail), un nouvel essai est programmé. */
export async function envoyerCarte(carte: Carte): Promise<boolean> {
  if (!mailConfigured()) {
    console.error("[carte cadeau] e-mail non configuré : envoi reporté", carte.code);
    await planifierEnvoi(carte, "maintenant");
    return false;
  }
  try {
    const img = await imageCarte(carte);
    const m = mailBeneficiaire(infos(carte), img ? "cid:carte-cadeau" : undefined);
    await envoyer({ to: carte.emailBeneficiaire, ...m, attachments: img ? [img] : undefined });
    await marquerEnvoyee(carte);
    return true;
  } catch (e) {
    console.error("[carte cadeau] échec d'envoi", carte.code, e);
    await planifierEnvoi(carte, "maintenant");
    return false;
  }
}

/** Traite un paiement Stripe validé : crée la carte, l'envoie (tout de suite ou à la date choisie), prévient l'acheteur et la praticienne. */
export async function traiterPaiement(session: StripeSession): Promise<{ carte: Carte; deja: boolean }> {
  const m = session.metadata ?? {};
  if (m.type !== "carte_cadeau") throw new Error("Session sans carte cadeau valide");

  let montant: number;
  let intitule: string;

  if (m.soin_id) {
    // Nouveau format : carte cadeau pour un soin
    const soin = findPrestation(m.soin_id);
    if (!soin) throw new Error("Soin non trouvé");
    montant = soin.prix * 100;
    intitule = m.intitule ?? `Carte cadeau : ${soin.titre}`;
  } else {
    // Ancien format : montant en cents
    montant = Number(m.montant_cents);
    if (!Number.isInteger(montant) || montant <= 0) throw new Error("Session sans carte cadeau valide");
    intitule = m.intitule ?? "Carte cadeau";
  }

  if (session.amount_total !== montant) throw new Error(`Montant payé (${session.amount_total}) différent du montant de la carte (${montant})`);

  const { carte, deja } = await creerCarte({
    montant,
    intitule,
    de: m.de ?? "",
    pour: m.pour ?? "",
    emailBeneficiaire: m.email_benef ?? "",
    emailAcheteur: session.customer_details?.email ?? session.customer_email ?? "",
    message: m.message ?? "",
    soinId: m.soin_id,
    envoiLe: m.date ? m.date : null,
    session: session.id,
  });
  if (deja) return { carte, deja };
  // Le webhook et la page de confirmation peuvent traiter le même paiement en même temps : un seul envoie les e-mails
  if (!(await getStore().set(`traite:${session.id}`, new Date().toISOString(), { nx: true }))) return { carte, deja: true };

  const immediat = !carte.envoiLe || carte.envoiLe <= aujourdhui();
  if (immediat) await envoyerCarte(carte);
  else await planifierEnvoi(carte, "date");

  if (mailConfigured()) {
    try {
      const img = carte.emailAcheteur ? await imageCarte(carte) : null;
      const attachments = img ? [img] : undefined;
      const imgSrc = img ? "cid:carte-cadeau" : undefined;
      if (carte.emailAcheteur) {
        const a = mailAcheteur({ ...infos(carte), envoiLe: carte.envoiLe, emailBeneficiaire: carte.emailBeneficiaire, immediat }, imgSrc);
        await envoyer({ to: carte.emailAcheteur, ...a, attachments });
      }
      const p = mailPraticienne({ ...infos(carte), envoiLe: carte.envoiLe, emailBeneficiaire: carte.emailBeneficiaire, emailAcheteur: carte.emailAcheteur });
      await envoyer({ to: process.env.NOTIFY_EMAIL ?? process.env.SMTP_USER!, ...p });
    } catch (e) {
      console.error("[carte cadeau] e-mails de confirmation", e);
    }
  }
  return { carte, deja };
}
