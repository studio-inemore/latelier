import { NextResponse } from "next/server";
import { traiterPaiement } from "@/lib/cartes-flow";
import { verifierWebhook, type StripeSession } from "@/lib/stripe";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Stripe appelle cette adresse après un paiement. Événements : checkout.session.completed, checkout.session.async_payment_succeeded, payment_intent.succeeded. */
export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) return NextResponse.json({ error: "webhook_non_configure" }, { status: 503 });
  const corps = await req.text(); // corps brut, indispensable pour la signature
  if (!verifierWebhook(corps, req.headers.get("stripe-signature"), secret)) return NextResponse.json({ error: "signature" }, { status: 400 });

  const event: { type: string; data: { object: any } } = JSON.parse(corps);

  // Checkout Session (ancien système, pour compatibilité)
  if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
    const s = event.data.object as StripeSession;
    if (s.payment_status === "paid" && s.metadata?.type === "carte_cadeau") {
      try {
        await traiterPaiement(s);
      } catch (e) {
        console.error("[stripe:webhook:carte]", e);
        return NextResponse.json({ error: "traitement" }, { status: 500 });
      }
    }
  }

  // Payment Intent (nouveau système pour Stripe Elements)
  if (event.type === "payment_intent.succeeded") {
    const pi = event.data.object;
    if (pi.metadata?.type === "carte_cadeau") {
      try {
        const session = {
          id: pi.id,
          payment_status: "paid",
          amount_total: pi.amount,
          customer_email: pi.metadata?.email_acheteur,
          customer_details: { email: pi.metadata?.email_acheteur },
          metadata: pi.metadata,
        };
        await traiterPaiement(session);
      } catch (e) {
        console.error("[stripe:webhook:payment-intent:carte]", e);
        return NextResponse.json({ error: "traitement" }, { status: 500 });
      }
    }
  }

  return NextResponse.json({ received: true });
}
