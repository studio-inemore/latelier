/**
 * Frais de déplacement pour les soins à domicile, calculés au kilomètre.
 * Variables d'environnement :
 *   DEPLACEMENT_DEPART        adresse de départ des trajets (obligatoire)
 *   DEPLACEMENT_TARIF_KM      tarif par kilomètre en euros (obligatoire)
 *   DEPLACEMENT_KM_OFFERTS    kilomètres offerts (défaut 0)
 *   DEPLACEMENT_ALLER_RETOUR  "false" pour ne compter que l'aller (défaut : aller-retour)
 *   OSRM_URL                  serveur d'itinéraires (défaut : serveur de démonstration public, à remplacer en production)
 * Géocodage : API Adresse (adresse.data.gouv.fr). Sans configuration, le site indique que les frais sont communiqués à la confirmation.
 */
export const deplacementConfigured = () => Boolean(process.env.DEPLACEMENT_DEPART && Number(process.env.DEPLACEMENT_TARIF_KM) > 0);

async function geocode(q: string): Promise<[number, number] | null> {
  const r = await fetch(`https://api-adresse.data.gouv.fr/search/?q=${encodeURIComponent(q)}&limit=1`, { next: { revalidate: 86400 } });
  if (!r.ok) return null;
  const j: { features?: { geometry?: { coordinates?: [number, number] } }[] } = await r.json();
  const c = j.features?.[0]?.geometry?.coordinates;
  return c ? [c[0], c[1]] : null;
}

export async function fraisDeplacement(adresse: string): Promise<{ km: number; frais: number } | null> {
  if (!deplacementConfigured()) return null;
  try {
    const [a, b] = await Promise.all([geocode(process.env.DEPLACEMENT_DEPART!), geocode(adresse)]);
    if (!a || !b) return null;
    const base = process.env.OSRM_URL ?? "https://router.project-osrm.org";
    const r = await fetch(`${base}/route/v1/driving/${a[0]},${a[1]};${b[0]},${b[1]}?overview=false`);
    if (!r.ok) return null;
    const j: { routes?: { distance?: number }[] } = await r.json();
    const metres = j.routes?.[0]?.distance;
    if (typeof metres !== "number") return null;
    const km = metres / 1000;
    const trajet = process.env.DEPLACEMENT_ALLER_RETOUR === "false" ? km : km * 2;
    const offerts = Number(process.env.DEPLACEMENT_KM_OFFERTS ?? 0);
    const frais = Math.max(0, Math.ceil((trajet - offerts) * Number(process.env.DEPLACEMENT_TARIF_KM)));
    return { km: Math.round(km * 10) / 10, frais };
  } catch (e) {
    console.error("[deplacement]", e);
    return null;
  }
}
