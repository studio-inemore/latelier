import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Suggestions d'adresses via l'API Adresse (data.gouv.fr) — gratuite, sans clé. */
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("q")?.trim().slice(0, 120) ?? "";
  if (q.length < 3) return NextResponse.json({ adresses: [] });
  try {
    const u = new URL("https://api-adresse.data.gouv.fr/search/");
    u.searchParams.set("q", q);
    u.searchParams.set("limit", "6");
    const r = await fetch(u.toString(), { signal: AbortSignal.timeout(5000) });
    if (!r.ok) return NextResponse.json({ adresses: [] });
    const j = (await r.json()) as { features?: { properties?: { name?: string; postcode?: string; city?: string; label?: string } }[] };
    const vus = new Set<string>();
    const adresses = (j.features ?? [])
      .map((f) => {
        const p = f.properties ?? {};
        const base = p.name?.trim() || "";
        const ville = [p.postcode, p.city].filter(Boolean).join(" ").trim();
        return base && ville ? `${base}, ${ville}` : (p.label ?? "");
      })
      .filter((a) => a && !vus.has(a) && vus.add(a));
    return NextResponse.json({ adresses });
  } catch {
    return NextResponse.json({ adresses: [] });
  }
}
