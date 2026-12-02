import { NextResponse } from "next/server";
import { normaliserCode, obtenirCarte, solde } from "@/lib/cartes";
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

/** Vérifie un code de carte cadeau et renvoie son solde (en euros). */
export async function POST(req: Request) {
  if (!storeKind()) return NextResponse.json({ error: "stockage_non_configure" }, { status: 503 });
  if (limited(req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local")) return NextResponse.json({ error: "too_many" }, { status: 429 });
  let b: { code?: string };
  try {
    b = await req.json();
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }
  const code = normaliserCode(String(b.code ?? ""));
  if (!code) return NextResponse.json({ valide: false });
  try {
    const carte = await obtenirCarte(code);
    if (!carte) return NextResponse.json({ valide: false });
    const s = await solde(code);
    return NextResponse.json({ valide: s > 0, solde: s / 100 });
  } catch (e) {
    console.error("[carte-cadeau:verifier]", e);
    return NextResponse.json({ error: "stockage" }, { status: 502 });
  }
}
