import { NextResponse } from "next/server";
import { codesAEnvoyer, obtenirCarte } from "@/lib/cartes";
import { envoyerCarte } from "@/lib/cartes-flow";
import { storeKind } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Tâche planifiée (une fois par jour suffit) : envoie les cartes dont la date est arrivée, et retente les envois échoués.
 * Protégée par CRON_SECRET (en-tête « Authorization: Bearer ... », envoyé automatiquement par les tâches planifiées Vercel).
 */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return NextResponse.json({ error: "non_autorise" }, { status: 401 });
  if (!storeKind()) return NextResponse.json({ error: "stockage_non_configure" }, { status: 503 });

  let envoyees = 0;
  let echecs = 0;
  for (const code of await codesAEnvoyer()) {
    const carte = await obtenirCarte(code);
    if (!carte || carte.envoyee) continue;
    if (await envoyerCarte(carte)) envoyees++;
    else echecs++;
  }
  return NextResponse.json({ envoyees, echecs });
}
