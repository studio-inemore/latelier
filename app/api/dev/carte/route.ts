import { NextResponse } from "next/server";
import { creerCarte } from "@/lib/cartes";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Développement uniquement : crée une carte de test sans paiement, pour essayer la réservation. Ex. /api/dev/carte?montant=100 */
export async function GET(req: Request) {
  if (process.env.NODE_ENV === "production") return NextResponse.json({ error: "indisponible" }, { status: 404 });
  const montant = Number(new URL(req.url).searchParams.get("montant") ?? 100);
  if (!Number.isInteger(montant) || montant < 1) return NextResponse.json({ error: "montant" }, { status: 400 });
  const { carte } = await creerCarte({
    montant: montant * 100, intitule: "Carte de test", de: "Test", pour: "Test", emailBeneficiaire: "", emailAcheteur: "", message: "", envoiLe: null, session: `test-${Date.now()}`,
  });
  return NextResponse.json({ code: carte.code, solde: montant });
}
