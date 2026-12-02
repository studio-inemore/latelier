/**
 * Bienfaits de la méthode, rédigés à partir des textes fournis (reformulés, sans prix ni coordonnées).
 * À relire : ne gardez que ce que vous assumez.
 */
export type BienfaitMethode = {
  icone: "silhouette" | "legerete" | "eau" | "circulation" | "cellulite" | "peau" | "detente" | "muscles" | "operation" | "digestion" | "detox" | "visible" | "technique";
  titre: string;
  texte: string;
};

export const BIENFAITS_METHODE_INTRO = "Cette méthode offre une multitude de bienfaits :";

export const BIENFAITS_METHODE: BienfaitMethode[] = [
  { icone: "technique", titre: "Une technique reconnue", texte: "Une technique reconnue pour affiner votre silhouette et offrir à votre corps une cure de légèreté grâce à un massage manuel unique." },
  { icone: "silhouette", titre: "Une silhouette affinée", texte: "Le corps s'affine séance après séance." },
  { icone: "legerete", titre: "Une légèreté immédiate", texte: "Une sensation de légèreté qui se ressent dès la fin du soin." },
  { icone: "eau", titre: "Moins de rétention d'eau", texte: "L'excès de lymphe quitte les tissus : les œdèmes et les gonflements s'apaisent, les jambes lourdes s'allègent." },
  { icone: "circulation", titre: "Une meilleure circulation", texte: "La circulation lymphatique et sanguine est stimulée : les toxines s'évacuent, le système immunitaire est soutenu, les tissus sont mieux oxygénés." },
  { icone: "cellulite", titre: "Une cellulite réduite", texte: "Moins d'eau et de graisse accumulées : le corps se tonifie, le ventre et les jambes s'affinent." },
  { icone: "peau", titre: "Une peau lisse et tonique", texte: "Elle se raffermit et gagne en qualité, avec une production de collagène stimulée." },
  { icone: "detente", titre: "Détente et moins de stress", texte: "Une vraie sensation de bien-être, qui apaise le stress et l'anxiété." },
  { icone: "muscles", titre: "Des muscles apaisés", texte: "La récupération après l'effort est favorisée et les tensions se relâchent." },
  { icone: "operation", titre: "Après une opération", texte: "Avec l'accord de votre médecin, le drainage accompagne la récupération et réduit les œdèmes." },
  { icone: "digestion", titre: "Un meilleur confort digestif", texte: "Moins de ballonnements, pour un transit amélioré." },
  { icone: "detox", titre: "Une détoxification du corps", texte: "On élimine les toxines dont le corps n'a plus besoin." },
  { icone: "visible", titre: "Des résultats visibles", texte: "Les effets se voient et se ressentent rapidement, c'est l'une des forces de la méthode." },
];
