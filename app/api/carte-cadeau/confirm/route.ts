/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { traiterPaiement } from "@/lib/cartes-flow";
import { lireSession } from "@/lib/stripe";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }

  const paymentIntentId = body.paymentIntentId;
  if (!paymentIntentId) return NextResponse.json({ error: "missing_payment_intent" }, { status: 400 });

  try {
    // Récupérer le PaymentIntent depuis Stripe
    const r = await fetch(`https://api.stripe.com/v1/payment_intents/${encodeURIComponent(paymentIntentId)}`, {
      headers: { Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}` },
    });
    const paymentIntent: { status: string; amount: number; metadata?: Record<string, string> } = await r.json();

    if (paymentIntent.status !== "succeeded") {
      return NextResponse.json({ error: "payment_not_succeeded" }, { status: 400 });
    }

    if (paymentIntent.metadata?.type !== "carte_cadeau") {
      return NextResponse.json({ error: "invalid_type" }, { status: 400 });
    }

    // Simuler une session Stripe pour utiliser la fonction existante
    const session = {
      id: paymentIntentId,
      payment_status: "paid",
      amount_total: paymentIntent.amount,
      customer_email: paymentIntent.metadata?.email_acheteur,
      customer_details: { email: paymentIntent.metadata?.email_acheteur },
      metadata: paymentIntent.metadata,
    };

    await traiterPaiement(session);

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("[carte-cadeau:confirm]", e);
    return NextResponse.json({ error: "traitement" }, { status: 502 });
  }
}
