/* eslint-disable @typescript-eslint/no-explicit-any */
import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { findPrestation, isOpenDay, lieuDuCreneau, parisDate, SLOTS, sansAccents } from "@/lib/booking";
import { calendarConfigured, createBooking, slotsRange } from "@/lib/calendar";
import { normaliserCode, obtenirCarte, rembourser, solde as soldeCarte, utiliser } from "@/lib/cartes";
import { fraisDeplacement } from "@/lib/deplacement";
import { storeKind } from "@/lib/store";
import { mailConfigured, sendBookingMails } from "@/lib/mail";
import { eur } from "@/lib/tarifs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Limitation simple (par instance) : 5 demandes par IP et par 10 minutes
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  list.push(now);
  hits.set(ip, list);
  return list.length > 5;
}

const clean = (v: unknown, max = 120) => String(v ?? "").replace(/[\u0000-\u001f]+/g, " ").trim().slice(0, max);

export async function POST(req: Request) {
  if (limited(req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local")) return NextResponse.json({ error: "too_many" }, { status: 429 });

  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }

  // Prix, durée et lieu du créneau viennent toujours du serveur, jamais du navigateur
  const soin = findPrestation(clean(body.soinId, 40));
  const date = clean(body.date, 10);
  const time = clean(body.time, 5);
  const dm = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  const lieu = "domicile";
  const c = body.client ?? {};
  const nomComplet = sansAccents(clean(c.nom, 100));
  const [prenom] = nomComplet.split(" ");
  const client = { email: clean(c.email), tel: clean(c.tel, 30), adresse: clean(c.adresse, 200) };
  const seancesCure = body.seancesCure as { date: string; time: string }[] | undefined;

  const complet = nomComplet && client.tel && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(client.email) && client.adresse;
  if (!soin || !dm || !SLOTS.includes(time) || !complet) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  const [y, mo, d] = [Number(dm[1]), Number(dm[2]), Number(dm[3])];
  if (!isOpenDay(y, mo, d) || lieuDuCreneau(date, time) !== lieu) return NextResponse.json({ error: "closed" }, { status: 409 });

  // Pour les cures, vérifier qu'on a bien 5 séances
  const estCure = soin.id.startsWith("cure-");
  if (estCure) {
    if (!seancesCure || seancesCure.length !== 5) {
      return NextResponse.json({ error: "cure_incomplete" }, { status: 400 });
    }
    // Vérifier que les 5 créneaux sont valides
    for (const s of seancesCure) {
      const dm2 = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s.date);
      if (!dm2 || !SLOTS.includes(s.time)) {
        return NextResponse.json({ error: "invalid_slot" }, { status: 400 });
      }
      const [y2, mo2, d2] = [Number(dm2[1]), Number(dm2[2]), Number(dm2[3])];
      if (!isOpenDay(y2, mo2, d2) || lieuDuCreneau(s.date, s.time) !== lieu) {
        return NextResponse.json({ error: "closed" }, { status: 409 });
      }
    }
  }

  try {
    // Vérifier tous les créneaux (pour les cures, vérifier les 5 séances)
    const allSlots = estCure ? seancesCure! : [{ date, time }];
    for (const slot of allSlots) {
      const libres = (await slotsRange(slot.date, 1, soin.minutes, lieu))[slot.date] ?? [];
      if (!libres.includes(slot.time)) {
        return NextResponse.json({ error: "slot_taken" }, { status: 409 });
      }
    }

    // Carte cadeau : on calcule la part couverte AVANT de vérifier le paiement Stripe
    // (le débit atomique a lieu plus bas, après vérification du PaymentIntent)
    const saisie = clean(body.code, 40);
    let codeCarte: string | null = null;
    let appliqueEstime = 0;
    if (saisie) {
      const code = normaliserCode(saisie);
      const existe = code && storeKind() ? await obtenirCarte(code) : null;
      if (!code || !existe) return NextResponse.json({ error: "carte_invalide" }, { status: 422 });
      const dispo = await soldeCarte(code);
      if (dispo <= 0) return NextResponse.json({ error: "carte_vide" }, { status: 422 });
      codeCarte = code;
      appliqueEstime = Math.min(dispo, soin.prix * 100);
    }

    // Le Stripe ne doit couvrir que le reste à payer (prix du soin moins la part carte)
    const montantStripeAttendu = soin.prix * 100 - appliqueEstime;

    // Vérifier le paiement si un paymentIntentId est fourni
    const paymentIntentId = clean(body.paymentIntentId, 100);
    if (paymentIntentId) {
      try {
        const r = await fetch(`https://api.stripe.com/v1/payment_intents/${encodeURIComponent(paymentIntentId)}`, {
          headers: { Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}` },
        });
        const paymentIntent: { status: string; amount: number; metadata?: Record<string, string> } = await r.json();
        if (paymentIntent.status !== "succeeded") {
          return NextResponse.json({ error: "payment_not_succeeded" }, { status: 400 });
        }
        if (paymentIntent.amount !== montantStripeAttendu) {
          return NextResponse.json({ error: "payment_amount_mismatch" }, { status: 400 });
        }
      } catch {
        return NextResponse.json({ error: "payment_verification_failed" }, { status: 502 });
      }
    }

    const adresse = sansAccents(client.adresse);
    const trajet = await fraisDeplacement(client.adresse);
    const uid = `${randomUUID()}@latelier`;

    // Carte cadeau : débit atomique, recrédité si l'inscription à l'agenda échoue
    let carte: { code: string; applique: number; reste: number } | null = null;
    if (codeCarte) {
      const aDebiter = appliqueEstime;
      const r = await utiliser(codeCarte, aDebiter, uid);
      if (!r.ok) return NextResponse.json({ error: "carte_solde" }, { status: 409 });
      carte = { code: codeCarte, applique: aDebiter, reste: r.reste };
    }

    // Créer les événements pour toutes les séances
    const bookings: { date: string; time: string; uid: string }[] = [];
    let description = "";
    for (const slot of allSlots) {
      // Re-vérifier le créneau juste avant de créer (évite la race condition)
      const libres = (await slotsRange(slot.date, 1, soin.minutes, lieu))[slot.date] ?? [];
      if (!libres.includes(slot.time)) {
        // Recréditer la carte cadeau si débitée
        if (carte) await rembourser(carte.code, carte.applique, uid);
        return NextResponse.json({ error: "slot_taken" }, { status: 409 });
      }

      const dm3 = /^(\d{4})-(\d{2})-(\d{2})$/.exec(slot.date);
      const [y3, mo3, d3] = [Number(dm3![1]), Number(dm3![2]), Number(dm3![3])];
      const [hh3, mm3] = slot.time.split(":").map(Number);
      const start = parisDate(y3, mo3, d3, hh3, mm3);
      const end = new Date(start.getTime() + soin.minutes * 60_000);
      const bookingUid = `${randomUUID()}@latelier`;

      description = [
        `Soin : ${soin.titre} (${soin.duree}, ${eur(soin.prix)})`,
        `Lieu : à domicile, ${adresse}${trajet ? ` (${trajet.km} km, frais de déplacement ${eur(trajet.frais)})` : ""}`,
        `Cliente : ${nomComplet}`,
        `Téléphone : ${client.tel}`,
        `E-mail : ${client.email}`,
        estCure ? `Cure : séance ${bookings.length + 1}/5` : soin.prixUnitaire5 ? "Cure : première séance, les suivantes sont à planifier." : "",
        carte ? `Carte cadeau ${carte.code} : ${eur(carte.applique / 100)} utilisés, solde restant ${eur(carte.reste / 100)}. Reste à régler pour le soin : ${eur((soin.prix * 100 - carte.applique) / 100)}.` : "",
        "Réservé depuis le site.",
        "Annulation/décalage possible jusqu'à 48h avant le soin (sauf gros soucis).",
      ].filter(Boolean).join("\n");

      try {
        await createBooking({ uid: bookingUid, start, end, summary: `${soin.titre} | ${nomComplet}`, location: adresse, description });
        bookings.push({ date: slot.date, time: slot.time, uid: bookingUid });
      } catch (e) {
        // Si une séance échoue, on recrédite la carte cadeau
        if (carte) await rembourser(carte.code, carte.applique, uid);
        throw e;
      }
    }

    let mail = false;
    if (mailConfigured()) {
      try {
        const quand = bookings[0] ? new Date(bookings[0].date + "T" + bookings[0].time + ":00").toLocaleString("fr-FR", { timeZone: "Europe/Paris", weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }) : "";
        const ics = bookings.length > 0 ? bookings.map((b) => {
          const [hh, mm] = b.time.split(":").map(Number);
          const [y, m, d] = b.date.split("-").map(Number);
          const start = parisDate(y, m, d, hh, mm);
          const end = new Date(start.getTime() + soin.minutes * 60_000);
          const f = (x: Date) => `${x.getFullYear()}${String(x.getMonth() + 1).padStart(2, "0")}${String(x.getDate()).padStart(2, "0")}T${String(x.getHours()).padStart(2, "0")}${String(x.getMinutes()).padStart(2, "0")}00`;
          const stamp = new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
          const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
          return [
            "BEGIN:VEVENT", `UID:${stamp}-${b.uid}`, `DTSTAMP:${stamp}`, `DTSTART:${f(start)}`, `DTEND:${f(end)}`,
            `SUMMARY:${esc(`${soin.titre} | ${nomComplet}`)}`, `LOCATION:${esc(adresse)}`, `DESCRIPTION:${esc(`Séance de cure ${soin.titre}`)}`,
            "BEGIN:VALARM", "TRIGGER:-PT2H", "ACTION:DISPLAY", "DESCRIPTION:Rendez-vous L'Atelier dans 2 heures", "END:VALARM",
            "END:VEVENT",
          ].join("\r\n");
        }).join("\r\n") : "";

        await sendBookingMails({
          to: client.email,
          subject: estCure ? "Votre cure L'Atelier Lift & Drainage" : "Votre rendez-vous L'Atelier Lift & Drainage",
          text: `Bonjour ${prenom},\n\n${estCure ? `Votre cure est confirmée : ${soin.titre} (${bookings.length} séances).` : `Votre rendez-vous est confirmé : ${soin.titre}, le ${quand}`}, à l'adresse ${adresse}.\n${estCure ? `Séances :\n${bookings.map((b, i) => `${i + 1}. ${new Date(b.date + "T" + b.time + ":00").toLocaleString("fr-FR", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })}`).join("\n")}\n\nVous pouvez décaler les dates jusqu'à 48h avant chaque séance (sauf gros soucis).` : `Le fichier joint l'ajoute à votre agenda.`}\n\nÀ très bientôt,\nL'Atelier Lift & Drainage`,
          ics,
          notifySubject: `Nouvelle réservation : ${nomComplet}`,
          notifyText: `${soin.titre}\n${quand}\n${adresse}\n\n${description}`,
        });
        mail = true;
      } catch (e) {
        console.error("[reservation:mail]", e);
      }
    }
    return NextResponse.json({
      ok: true,
      mail,
      frais: trajet?.frais ?? null,
      carte: carte ? { applique: carte.applique / 100, solde: carte.reste / 100, resteAPayer: (soin.prix * 100 - carte.applique) / 100 } : null,
    });
  } catch (e) {
    console.error("[reservation]", e);
    return NextResponse.json({ error: "calendar_error" }, { status: 502 });
  }
}
