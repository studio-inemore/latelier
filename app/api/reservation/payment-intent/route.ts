/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { findPrestation } from "@/lib/booking";
import { stripeConfigured } from "@/lib/stripe";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const clean = (v: unknown, max = 120) => String(v ?? "").replace(/[\u0000-\u001f]+/g, " ").trim().slice(0, max);

export async function POST(req: Request) {
  if (!stripeConfigured()) return NextResponse.json({ error: "paiement_non_configure" }, { status: 503 });

  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }

  const soinId = clean(body.soinId, 40);
  const soin = findPrestation(soinId);
  if (!soin) return NextResponse.json({ error: "soin_invalide" }, { status: 400 });

  // Montant demandé (reste à payer après carte cadeau). Borné au prix du soin.
  const montantDemande = Number(body.montantCentimes);
  const montant = Number.isInteger(montantDemande) && montantDemande > 0 && montantDemande <= soin.prix * 100 ? montantDemande : soin.prix * 100;

  try {
    // Créer un PaymentIntent
    const p = new URLSearchParams();
    p.set("amount", String(montant));
    p.set("currency", "eur");
    p.set("metadata[soin_id]", soin.id);
    p.set("metadata[soin_titre]", soin.titre);
    p.set("metadata[type]", "reservation");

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
    console.error("[payment-intent]", e);
    return NextResponse.json({ error: "paiement" }, { status: 502 });
  }
}
