import type { ImageKey } from "./images";

export type SoinPage = {
  slug: string;
  titre: string;
  kicker: string;
  image: ImageKey;
  /** Seconde photo (détail du geste) */
  detail: ImageKey;
  h1: string;
  meta: string;
  intro: string;
  accroche: string;
  texte: string[];
  effets: { titre: string; texte: string }[];
  description?: string;
  bienfaits?: string[];
  deroule?: { titre: string; texte: string }[];
  /** À quelle fréquence : quatre profils */
  frequence?: { icone: "activer" | "entretenir" | "saison" | "evenement"; titre: string; texte: string }[];
  duree: string;
  prestations: string[];
  noteTarif?: string;
};

export const SOINS_PAGES: SoinPage[] = [
  {
    slug: "drainage-lymphatique",
    titre: "Drainage lymphatique",
    kicker: "Corps et visage",
    image: "drainage",
    detail: "drainage2",
    h1: "Drainage lymphatique à Saint-Nazaire et sur la presqu'île guérandaise",
    meta: "Drainage lymphatique manuel selon la Méthode Renata França, à domicile sur la presqu'île guérandaise. Corps, jambes, ventre et visage. Résultats rapides et visibles. Réservation en ligne.",
    intro: "À domicile.",
    accroche: "Des soins sur mesure qui sculptent, détoxifient et vous offrent un moment de bien-être.",
    texte: [
      "Mon approche est de vous proposer des soins personnalisés qui travaillent sur votre silhouette, détoxifient votre organisme et sublimentent votre peau, tout en vous offrant un véritable moment de détente.",
      "Le drainage lymphatique Méthode Renata França est une technique manuelle précise qui active votre circulation lymphatique naturelle.",
      "Je travaille sur l'ensemble du corps (jambes, ventre, bras, dos), sur des zones ciblées ou en incluant le visage. Chaque séance s'adapte à votre morphologie et à vos besoins.",
      "Cette méthode brésilienne, créée par Renata França, se caractérise par des gestes dynamiques et volontaires qui stimulent les ganglions lymphatiques de manière ciblée.",
      "Ce pompage rythmique des ganglions permet un drainage profond de l'organisme, facilitant l'évacuation des toxines et réduisant la rétention d'eau dans les tissus.",
      "Dès la première séance, vous ressentirez un allègement et votre peau sera plus tonique. Les effets s'installent progressivement au fil des soins.",
      "Le soin se déroule dans une ambiance apaisante, directement chez vous sur la presqu'île guérandaise.",
      "Avant chaque séance, nous prenons le temps d'échanger sur vos attentes et de vérifier l'absence de contre-indications. Votre soin est adapté à votre morphologie.",
    ],
    effets: [
      { titre: "Moins de rétention d'eau", texte: "Des jambes plus légères" },
      { titre: "Une silhouette affinée", texte: "Séance après séance" },
      { titre: "Une peau plus lisse", texte: "Plus tonique" },
    ],
    description:
      "Le drainage lymphatique Renata França est une méthode innovante de massage manuel, développée par l'esthéticienne brésilienne Renata França. Contrairement aux techniques traditionnelles, elle combine des manœuvres dynamiques, rapides et fermes, avec des pressions ciblées et un pompage rythmique des ganglions. Ce soin favorise un drainage lymphatique en profondeur, permettant une élimination efficace des toxines, une réduction de la rétention d'eau, et une amélioration visible de la qualité de la peau dès la première séance.",
    bienfaits: ["Réduit la rétention d'eau", "Affine la silhouette", "Améliore la texture de la peau", "Rend la peau plus tonique et plus lisse"],
    frequence: [
      { icone: "activer", titre: "Activer", texte: "Pour des résultats rapides et durables : une cure de 5 séances, étalées sur 5 à 8 semaines selon votre évolution, pour relancer le métabolisme." },
      { icone: "entretenir", titre: "Entretenir", texte: "Une séance toutes les 4 à 6 semaines, pour conserver les résultats dans la durée." },
      { icone: "saison", titre: "Détox de saison", texte: "Une séance à chaque changement de saison, soit une par trimestre, pour une action détoxifiante sur le corps." },
      { icone: "evenement", titre: "Événements", texte: "Mariage, anniversaire, fête ou vacances : une séance avant la date pour vous sentir légère et à l'aise." },
    ],
    duree: "40 min à 1h30",
    prestations: ["corps", "corps-visage", "jambes", "ventre"],
  },
];
