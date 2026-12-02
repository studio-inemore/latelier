export type IgPost = { id: string; src: string; href: string; alt: string };

/**
 * Dernières publications du compte Instagram (API officielle « Instagram API with Instagram Login »).
 * Nécessite un compte professionnel (Business ou Creator) et un jeton dans INSTAGRAM_ACCESS_TOKEN (voir README).
 * Mise en cache d'une heure : le site n'appelle pas Instagram à chaque visite.
 * Sans jeton, ou en cas d'erreur, renvoie une liste vide et le pied de page affiche un simple lien vers le compte.
 */
export async function getLatestPosts(n = 6): Promise<IgPost[]> {
  const token = process.env.INSTAGRAM_ACCESS_TOKEN;
  if (!token) return [];
  try {
    const fields = "id,caption,media_type,media_url,thumbnail_url,permalink,timestamp";
    const r = await fetch(`https://graph.instagram.com/me/media?fields=${fields}&limit=${n + 6}&access_token=${token}`, { next: { revalidate: 3600 } });
    if (!r.ok) throw new Error(`Instagram ${r.status}`);
    const j: { data?: { id: string; caption?: string; media_type: string; media_url?: string; thumbnail_url?: string; permalink: string }[] } = await r.json();
    return (j.data ?? [])
      .map((m) => ({
        id: m.id,
        src: m.media_type === "VIDEO" ? m.thumbnail_url ?? "" : m.media_url ?? "",
        href: m.permalink,
        alt: m.caption ? m.caption.replace(/\s+/g, " ").slice(0, 110) : "Publication Instagram",
      }))
      .filter((p) => p.src)
      .slice(0, n);
  } catch (e) {
    console.error("[instagram]", e);
    return [];
  }
}
