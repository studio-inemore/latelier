import { createHmac, timingSafeEqual } from "node:crypto";

/** Paiement Stripe Checkout, par l'API REST (aucune dépendance). Variables : STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET. */
export const stripeConfigured = () => Boolean(process.env.STRIPE_SECRET_KEY);

export type StripeSession = {
  id: string;
  payment_status: string;
  amount_total: number | null;
  customer_email?: string | null;
  customer_details?: { email?: string | null } | null;
  metadata?: Record<string, string> | null;
};

async function api<T>(path: string, init?: { method?: string; body?: URLSearchParams }): Promise<T> {
  const r = await fetch(`https://api.stripe.com/v1/${path}`, {
    method: init?.method ?? "GET",
    headers: { Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}`, ...(init?.body ? { "Content-Type": "application/x-www-form-urlencoded" } : {}) },
    body: init?.body?.toString(),
    cache: "no-store",
  });
  const j = await r.json();
  if (!r.ok) throw new Error(`Stripe : ${j?.error?.message ?? r.status}`);
  return j as T;
}

export async function creerSessionCarteCadeau(o: {
  centimes: number;
  intitule: string;
  emailAcheteur: string;
  successUrl: string;
  cancelUrl: string;
  metadata: Record<string, string>;
}): Promise<{ id: string; url: string }> {
  const p = new URLSearchParams();
  p.set("mode", "payment");
  p.set("locale", "fr");
  p.set("customer_email", o.emailAcheteur);
  p.set("success_url", o.successUrl);
  p.set("cancel_url", o.cancelUrl);
  p.set("line_items[0][quantity]", "1");
  p.set("line_items[0][price_data][currency]", "eur");
  p.set("line_items[0][price_data][unit_amount]", String(o.centimes));
  p.set("line_items[0][price_data][product_data][name]", o.intitule);
  for (const [k, v] of Object.entries(o.metadata)) p.set(`metadata[${k}]`, v);
  return api<{ id: string; url: string }>("checkout/sessions", { method: "POST", body: p });
}

export async function creerSessionReservation(o: {
  centimes: number;
  intitule: string;
  emailClient: string;
  successUrl: string;
  cancelUrl: string;
  metadata: Record<string, string>;
}): Promise<{ id: string; url: string }> {
  const p = new URLSearchParams();
  p.set("mode", "payment");
  p.set("locale", "fr");
  p.set("customer_email", o.emailClient);
  p.set("success_url", o.successUrl);
  p.set("cancel_url", o.cancelUrl);
  p.set("line_items[0][quantity]", "1");
  p.set("line_items[0][price_data][currency]", "eur");
  p.set("line_items[0][price_data][unit_amount]", String(o.centimes));
  p.set("line_items[0][price_data][product_data][name]", o.intitule);
  for (const [k, v] of Object.entries(o.metadata)) p.set(`metadata[${k}]`, v);
  return api<{ id: string; url: string }>("checkout/sessions", { method: "POST", body: p });
}

export const lireSession = (id: string) => api<StripeSession>(`checkout/sessions/${encodeURIComponent(id)}`);

/** Vérifie la signature d'un webhook Stripe (en-tête Stripe-Signature) : HMAC SHA-256 de « horodatage.corps », avec tolérance de 5 minutes. */
export function verifierWebhook(corps: string, entete: string | null, secret: string, maintenant = Date.now()): boolean {
  if (!entete) return false;
  const parts = entete.split(",").map((x) => x.trim().split("="));
  const t = parts.find(([k]) => k === "t")?.[1];
  const signatures = parts.filter(([k]) => k === "v1").map(([, v]) => v);
  if (!t || signatures.length === 0 || Math.abs(maintenant / 1000 - Number(t)) > 300) return false;
  const attendu = createHmac("sha256", secret).update(`${t}.${corps}`).digest("hex");
  return signatures.some((s) => s.length === attendu.length && timingSafeEqual(Buffer.from(s), Buffer.from(attendu)));
}

/**
 * Mode essai : tant que Stripe n'est pas branché, la carte peut être créée sans paiement pour tester tout le parcours (code, e-mail, page de la carte).
 * Actif en développement ; en production, uniquement avec GIFT_SANS_PAIEMENT=oui (jamais à laisser sur un site ouvert au public).
 */
export const modeSansPaiement = () => !stripeConfigured() && (process.env.GIFT_SANS_PAIEMENT === "oui" || process.env.NODE_ENV !== "production");
