/** Bienfaits affichés dans la section dédiée. À relire : ne gardez que ceux que vous assumez. */
export const BIENFAITS_TITRE = "Les bienfaits du drainage lymphatique";

export type Bienfait = { icone: "jambes" | "ventre" | "peau" | "organisme" | "sport" | "technique"; titre: string; texte: string };

export const BIENFAITS: Bienfait[] = [
  { icone: "technique", titre: "Une technique reconnue", texte: "Une technique reconnue pour affiner votre silhouette et offrir à votre corps une cure de légèreté grâce à un massage manuel unique." },
  { icone: "jambes", titre: "Jambes plus légères et plus lisses", texte: "La circulation de la lymphe est relancée : l'eau accumulée s'évacue et les jambes retrouvent de la légèreté." },
  { icone: "ventre", titre: "Ventre plus léger", texte: "Moins de ballonnements, pour un ventre apaisé." },
  { icone: "peau", titre: "Peau et visage lumineux", texte: "Le teint gagne en éclat et les contours du visage sont redessinés." },
  { icone: "organisme", titre: "Un appui pour l'organisme", texte: "Le drainage aide le corps à éliminer plus facilement ses déchets." },
  { icone: "sport", titre: "L'alliée des sportifs", texte: "Pour mieux récupérer après l'effort et atténuer les courbatures." },
];
