/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { findPrestation } from "@/lib/booking";
import { aujourdhui } from "@/lib/cartes";
import { randomUUID } from "node:crypto";
import { traiterPaiement } from "@/lib/cartes-flow";
import { creerSessionCarteCadeau, modeSansPaiement, stripeConfigured } from "@/lib/stripe";
import { storeKind } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  list.push(now);
  hits.set(ip, list);
  return list.length > 10;
}
const clean = (v: unknown, max: number) => String(v ?? "").replace(/[\u0000-\u001f]+/g, " ").trim().slice(0, max);
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const eur = (n: number) => `${n.toLocaleString("fr-FR")} €`;

export async function POST(req: Request) {
  if (!stripeConfigured() && !modeSansPaiement()) return NextResponse.json({ error: "paiement_non_configure" }, { status: 503 });
  if (!storeKind()) return NextResponse.json({ error: "stockage_non_configure" }, { status: 503 });
  if (limited(req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local")) return NextResponse.json({ error: "too_many" }, { status: 429 });

  let b: any;
  try {
    b = await req.json();
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }

  // Le montant est toujours recalculé ici : pour un soin, d'après le tarif du site ; sinon un nombre entier d'euros borné
  const max = Number(process.env.GIFT_MAX ?? 1000);
  let euros: number;
  let intitule: string;
  if (b.mode === "soin") {
    const soin = findPrestation(clean(b.soinId, 40));
    if (!soin) return NextResponse.json({ error: "bad_request" }, { status: 400 });
    euros = soin.prix;
    intitule = `Carte cadeau : ${soin.titre}`;
  } else {
    euros = Number(b.montant);
    if (!Number.isInteger(euros) || euros < 20 || euros > max) return NextResponse.json({ error: "montant" }, { status: 400 });
    intitule = `Carte cadeau de ${eur(euros)}`;
  }

  const de = clean(b.de, 60);
  const pour = clean(b.pour, 60);
  const emailBenef = clean(b.emailBeneficiaire, 120);
  const emailAcheteur = clean(b.emailAcheteur, 120);
  const message = clean(b.message, 140);
  const date = clean(b.date, 10);
  const limiteDate = new Date(Date.now() + 365 * 86400_000).toISOString().slice(0, 10);
  if (!de || !pour || !EMAIL.test(emailBenef) || !EMAIL.test(emailAcheteur)) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  if (date && (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < aujourdhui() || date > limiteDate)) return NextResponse.json({ error: "date" }, { status: 400 });

  const base = process.env.NEXT_PUBLIC_SITE_URL ?? new URL(req.url).origin;
  const metadata = { type: "carte_cadeau", montant_cents: String(euros * 100), intitule, de, pour, email_benef: emailBenef, message, date };

  // Mode essai : la carte est créée sans paiement (code, e-mails et page de la carte comme après un vrai paiement)
  if (!stripeConfigured()) {
    try {
      const { carte } = await traiterPaiement({ id: `essai_${randomUUID()}`, payment_status: "paid", amount_total: euros * 100, customer_email: emailAcheteur, customer_details: { email: emailAcheteur }, metadata });
      return NextResponse.json({ url: `${base}/carte-cadeau/merci?essai=${encodeURIComponent(carte.code)}`, essai: true });
    } catch (e) {
      console.error("[carte-cadeau:essai]", e);
      return NextResponse.json({ error: "essai" }, { status: 502 });
    }
  }

  try {
    const s = await creerSessionCarteCadeau({
      centimes: euros * 100,
      intitule,
      emailAcheteur,
      successUrl: `${base}/carte-cadeau/merci?session_id={CHECKOUT_SESSION_ID}`,
      cancelUrl: `${base}/#carte-cadeau`,
      metadata,
    });
    return NextResponse.json({ url: s.url });
  } catch (e) {
    console.error("[carte-cadeau:checkout]", e);
    return NextResponse.json({ error: "paiement" }, { status: 502 });
  }
}
