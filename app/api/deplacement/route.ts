import { NextResponse } from "next/server";
import { deplacementConfigured, fraisDeplacement } from "@/lib/deplacement";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const hits = new Map<string, number[]>();

export async function GET(req: Request) {
  if (!deplacementConfigured()) return NextResponse.json({ error: "not_configured" }, { status: 503 });
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  list.push(now);
  hits.set(ip, list);
  if (list.length > 20) return NextResponse.json({ error: "too_many" }, { status: 429 });

  const adresse = (new URL(req.url).searchParams.get("adresse") ?? "").replace(/[\u0000-\u001f]+/g, " ").trim().slice(0, 200);
  if (adresse.length < 6) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  const r = await fraisDeplacement(adresse);
  return r ? NextResponse.json(r) : NextResponse.json({ error: "not_found" }, { status: 422 });
}
