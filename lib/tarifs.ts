export type Prestation = {
  id: string;
  titre: string;
  detail: string;
  duree: string;
  /** Durée d'une séance, en minutes (agenda) */
  minutes: number;
  prix: number;
  /** Prix cumulé de 5 séances à l'unité, pour les cures */
  prixUnitaire5?: number; // ex. pour une séance à 150 € : 750 €
};

export const SEANCES: Prestation[] = [
  { id: "corps", titre: "Drainage lymphatique corps", detail: "Un drainage complet du corps : jambes, ventre, bras, dos.", duree: "1h15", minutes: 75, prix: 150 },
  { id: "corps-visage", titre: "Drainage lymphatique corps et visage", detail: "Un drainage complet du corps (jambes, ventre, bras, dos) complété par le visage.", duree: "1h20 à 1h30", minutes: 90, prix: 180 },
  { id: "jambes", titre: "Drainage lymphatique jambes", detail: "Un drainage ciblé sur les jambes.", duree: "40 min", minutes: 40, prix: 65 },
  { id: "ventre", titre: "Massage drainant du ventre", detail: "Un massage drainant ciblé sur le ventre.", duree: "40 min", minutes: 40, prix: 65 },
  { id: "miracle-face", titre: "Miracle Face", detail: "Un drainage du visage, aux effets visibles dès la première séance.", duree: "30 min", minutes: 30, prix: 60 },
  { id: "remodelage", titre: "Remodelage", detail: "Un massage tonique qui cible la cellulite adipeuse et fibreuse.", duree: "1h15", minutes: 75, prix: 150 },
];

/** Les cures : 5 séances avec 15% de réduction */
export const CURES: Prestation[] = SEANCES.map((s) => {
  const prix5 = Math.round(s.prix * 5 * 0.85); // 15% de réduction sur 5 séances
  return {
    id: `cure-${s.id}`,
    titre: `Cure ${s.titre}`,
    detail: `Cinq séances de ${s.titre.toLowerCase()}.`,
    duree: `${s.duree} × 5`,
    minutes: s.minutes,
    prix: prix5,
    prixUnitaire5: s.prix * 5, // Prix de 5 séances à l'unité, pour comparaison avec la cure
  };
});

export const eur = (n: number) =>
  new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", minimumFractionDigits: 0 }).format(n);
