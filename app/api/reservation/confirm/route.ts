/* eslint-disable @typescript-eslint/no-explicit-any */
import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { findPrestation, isOpenDay, lieuDuCreneau, SLOTS, sansAccents } from "@/lib/booking";
import { calendarConfigured, createBooking, slotsRange } from "@/lib/calendar";
import { normaliserCode, obtenirCarte, rembourser, solde as soldeCarte, utiliser } from "@/lib/cartes";
import { fraisDeplacement } from "@/lib/deplacement";
import { storeKind } from "@/lib/store";
import { mailConfigured, sendBookingMails } from "@/lib/mail";
import { eur } from "@/lib/tarifs";
import { lireSession } from "@/lib/stripe";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const clean = (v: unknown, max = 120) => String(v ?? "").replace(/[\u0000-\u001f]+/g, " ").trim().slice(0, max);

export async function POST(req: Request) {
  if (!calendarConfigured()) return NextResponse.json({ error: "calendar_not_configured" }, { status: 503 });

  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }

  const sessionId = clean(body.sessionId, 100);
  if (!sessionId) return NextResponse.json({ error: "missing_session" }, { status: 400 });

  try {
    // Récupérer les détails de la session Stripe
    const session = await lireSession(sessionId);
    if (session.payment_status !== "paid") {
      return NextResponse.json({ error: "payment_not_paid" }, { status: 400 });
    }

    const metadata = session.metadata ?? {};
    const type = metadata.type;
    if (type !== "reservation") {
      return NextResponse.json({ error: "invalid_type" }, { status: 400 });
    }

    // Extraire les données de la réservation
    const soinId = clean(metadata.soin_id, 40);
    const date = clean(metadata.date, 10);
    const time = clean(metadata.time, 5);
    const lieu = "domicile";
    const nomComplet = sansAccents(clean(metadata.client_nom, 100));
    const [prenom] = nomComplet.split(" ");
    const client = {
      email: clean(metadata.client_email),
      tel: clean(metadata.client_tel, 30),
      adresse: clean(metadata.client_adresse, 200),
    };
    const codeCarte = clean(metadata.code_carte, 40);

    const soin = findPrestation(soinId);
    const dm = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
    if (!soin || !dm || !SLOTS.includes(time)) {
      return NextResponse.json({ error: "invalid_data" }, { status: 400 });
    }

    const [y, mo, d] = [Number(dm[1]), Number(dm[2]), Number(dm[3])];
    if (!isOpenDay(y, mo, d) || lieuDuCreneau(date, time) !== lieu) {
      return NextResponse.json({ error: "closed" }, { status: 409 });
    }

    // Vérifier que le créneau est toujours libre
    const libres = (await slotsRange(date, 1, soin.minutes, lieu))[date] ?? [];
    if (!libres.includes(time)) {
      return NextResponse.json({ error: "slot_taken" }, { status: 409 });
    }

    const [hh, mm] = time.split(":").map(Number);
    const start = new Date(y, mo - 1, d, hh, mm);
    const end = new Date(start.getTime() + soin.minutes * 60_000);
    const adresse = sansAccents(client.adresse);
    const trajet = await fraisDeplacement(client.adresse);
    const uid = `${randomUUID()}@latelier`;

    // Carte cadeau : débit atomique
    let carte: { code: string; applique: number; reste: number } | null = null;
    if (codeCarte) {
      const code = normaliserCode(codeCarte);
      const existe = code && storeKind() ? await obtenirCarte(code) : null;
      if (!code || !existe) return NextResponse.json({ error: "carte_invalide" }, { status: 422 });
      const dispo = await soldeCarte(code);
      if (dispo <= 0) return NextResponse.json({ error: "carte_vide" }, { status: 422 });
      const aDebiter = Math.min(dispo, soin.prix * 100);
      const r = await utiliser(code, aDebiter, uid);
      if (!r.ok) return NextResponse.json({ error: "carte_solde" }, { status: 409 });
      carte = { code, applique: aDebiter, reste: r.reste };
    }

    const description = [
      `Soin : ${soin.titre} (${soin.duree}, ${eur(soin.prix)})`,
      `Lieu : à domicile, ${adresse}${trajet ? ` (${trajet.km} km, frais de déplacement ${eur(trajet.frais)})` : ""}`,
      `Cliente : ${nomComplet}`,
      `Téléphone : ${client.tel}`,
      `E-mail : ${client.email}`,
      soin.prixUnitaire5 ? "Cure : première séance, les suivantes sont à planifier." : "",
      carte ? `Carte cadeau ${carte.code} : ${eur(carte.applique / 100)} utilisés, solde restant ${eur(carte.reste / 100)}. Reste à régler pour le soin : ${eur((soin.prix * 100 - carte.applique) / 100)}.` : "",
      `Paiement Stripe : session ${sessionId}`,
      "Réservé depuis le site.",
    ].filter(Boolean).join("\n");

    let ics: string;
    try {
      ics = await createBooking({ uid, start, end, summary: `${soin.titre} | ${nomComplet}`, location: adresse, description });
    } catch (e) {
      if (carte) await rembourser(carte.code, carte.applique, uid);
      throw e;
    }

    let mail = false;
    if (mailConfigured()) {
      try {
        const quand = start.toLocaleString("fr-FR", { timeZone: "Europe/Paris", weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
        await sendBookingMails({
          to: client.email,
          subject: "Votre rendez-vous L'Atelier Lift & Drainage",
          text: `Bonjour ${prenom},\n\nVotre rendez-vous est confirmé : ${soin.titre}, le ${quand}, à l'adresse ${adresse}.\nLe fichier joint l'ajoute à votre agenda.\n\nÀ très bientôt,\nL'Atelier Lift & Drainage`,
          ics,
          notifySubject: `Nouvelle réservation : ${nomComplet}`,
          notifyText: `${soin.titre}\n${quand}\n${adresse}\n\n${description}`,
        });
        mail = true;
      } catch (e) {
        console.error("[reservation:mail]", e);
      }
    }

    return NextResponse.json({ ok: true, mail });
  } catch (e) {
    console.error("[reservation:confirm]", e);
    return NextResponse.json({ error: "calendar_error" }, { status: 502 });
  }
}
