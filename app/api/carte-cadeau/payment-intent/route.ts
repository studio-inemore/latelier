/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { findPrestation, sansAccents } from "@/lib/booking";
import { stripeConfigured } from "@/lib/stripe";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const clean = (v: unknown, max = 120) => String(v ?? "").replace(/[\u0000-\u001f]+/g, " ").trim().slice(0, max);
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
  if (!stripeConfigured()) return NextResponse.json({ error: "paiement_non_configure" }, { status: 503 });

  let b: any;
  try {
    b = await req.json();
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }

  const soinId = clean(b.soinId, 40);
  const soin = findPrestation(soinId);
  if (!soin) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  const euros = soin.prix;
  const intitule = `Carte cadeau : ${soin.titre}`;

  const de = sansAccents(clean(b.de, 60));
  const pour = sansAccents(clean(b.pour, 60));
  const emailBenef = clean(b.emailBeneficiaire, 120);
  const emailAcheteur = clean(b.emailAcheteur, 120);
  const message = sansAccents(clean(b.message, 140));
  const date = clean(b.date, 10);
  const limiteDate = new Date(Date.now() + 365 * 86400_000).toISOString().slice(0, 10);
  if (!de || !pour || !EMAIL.test(emailBenef) || !EMAIL.test(emailAcheteur)) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  if (date && (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < new Date().toISOString().slice(0, 10) || date > limiteDate)) return NextResponse.json({ error: "date" }, { status: 400 });

  try {
    // Créer un PaymentIntent
    const p = new URLSearchParams();
    p.set("amount", String(euros * 100));
    p.set("currency", "eur");
    p.set("metadata[type]", "carte_cadeau");
    p.set("metadata[soin_id]", soinId);
    p.set("metadata[intitule]", intitule);
    p.set("metadata[de]", de);
    p.set("metadata[pour]", pour);
    p.set("metadata[email_benef]", emailBenef);
    p.set("metadata[email_acheteur]", emailAcheteur);
    p.set("metadata[message]", message);
    p.set("metadata[date]", date);

    const r = await fetch(`https://api.stripe.com/v1/payment_intents`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: p.toString(),
    });

    const j = await r.json();
    if (!r.ok) throw new Error(`Stripe : ${j?.error?.message ?? r.status}`);

    return NextResponse.json({ clientSecret: j.client_secret });
  } catch (e) {
    console.error("[carte-cadeau:payment-intent]", e);
    return NextResponse.json({ error: "paiement" }, { status: 502 });
  }
}
