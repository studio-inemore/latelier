import type { ImageKey } from "./images";
import { CURES, SEANCES, eur, type Prestation } from "./tarifs";
import type { Effet } from "@/components/soin/SoinEffets";

export type Formule = {
  id: string;
  slug: string;
  cure: boolean;
  h1: string;
  intro: string;
  accroche: string;
  texte: string[];
  effets: Effet[];
  image: ImageKey;
  detail: ImageKey;
  description?: string;
  frequence?: { icone: "activer" | "entretenir" | "saison" | "evenement"; titre: string; texte: string }[];
  /** Sous-titre SEO du hero */
  seo: string;
  /** Sous-titre SEO pour la cure associée */
  seoCure?: string;
  /** Troisième photo de la galerie */
  img3?: ImageKey;
};

const SLUGS: Record<string, string> = {
  corps: "drainage-lymphatique-corps",
  "corps-visage": "drainage-lymphatique-corps-et-visage",
  jambes: "drainage-lymphatique-jambes",
  ventre: "massage-drainant-ventre",
  "miracle-face": "miracle-face",
  remodelage: "remodelage",
  "cure-corps": "cure-drainage-lymphatique-corps",
  "cure-corps-visage": "cure-drainage-lymphatique-corps-et-visage",
  "cure-jambes": "cure-drainage-lymphatique-jambes",
  "cure-ventre": "cure-massage-drainant-ventre",
};
export const formuleSlug = (id: string) => SLUGS[id];

const ALL: Prestation[] = [...SEANCES, ...CURES];
const get = (id: string) => ALL.find((p) => p.id === id)!;

/** Contenu propre à chaque séance à l'unité (sans les cures) */
const BASE: Record<string, { h1: string; accroche: string; texte: string[]; effets: Effet[]; image: ImageKey; detail: ImageKey; description?: string; frequence?: Formule["frequence"]; seo: string; seoCure?: string; img3?: ImageKey }> = {
  corps: {
    h1: "Drainage lymphatique du corps",
    accroche: "Un drainage complet du corps, des jambes jusqu'au dos.",
    texte: [
      "Un drainage complet du corps : jambes, ventre, bras, dos. Technique manuelle de la Méthode Renata França, qui stimule la circulation lymphatique.",
      "Je travaille sur l'ensemble du corps, sur des zones ciblées ou en incluant le visage. Chaque séance s'adapte à votre morphologie et à vos besoins. Cette méthode brésilienne se caractérise par des gestes dynamiques et volontaires qui stimulent les ganglions lymphatiques de manière ciblée.",
      "Ce pompage rythmique des ganglions permet un drainage profond de l'organisme, facilitant l'évacuation des toxines et réduisant la rétention d'eau. Dès la première séance, vous ressentirez un allègement et votre peau sera plus tonique.",
      "Le soin se déroule dans une ambiance apaisante, directement chez vous sur la presqu'île guérandaise. Avant chaque séance, nous échangeons sur vos attentes et vérifions l'absence de contre-indications.",
    ],
    effets: [
      { icone: "jambes", titre: "Les jambes", texte: "Un drainage ciblé" },
      { icone: "ventre", titre: "Le ventre", texte: "Un massage drainant" },
      { icone: "corps", titre: "Les bras et le dos", texte: "Pour un soin complet" },
    ],
    image: "drainage",
    detail: "dos",
    description:
      "Développée par l'esthéticienne brésilienne Renata França, cette méthode de massage dynamique allie pressions fermes, rythme rapide et pompage des ganglions. En drainant l'organisme en profondeur, ce soin élimine les toxines, combat la rétention d'eau et améliore visiblement la peau dès le premier rendez-vous.",
    frequence: [
      { icone: "activer", titre: "Activer", texte: "Pour des résultats rapides et durables : une cure de 5 séances, étalées sur 5 à 8 semaines selon votre évolution, pour relancer le métabolisme." },
      { icone: "entretenir", titre: "Entretenir", texte: "Une séance toutes les 4 à 6 semaines, pour conserver les résultats dans la durée." },
      { icone: "saison", titre: "Détox de saison", texte: "Une séance à chaque changement de saison, soit une par trimestre, pour une action détoxifiante sur le corps." },
      { icone: "evenement", titre: "Événements", texte: "Mariage, anniversaire, fête ou vacances : une séance avant la date pour vous sentir légère et à l'aise." },
    ],
    seo: "Drainage lymphatique complet du corps à domicile sur la presqu'île guérandaise : jambes, ventre, bras et dos, méthode Renata França.",
    seoCure: "Cure de drainage lymphatique du corps à domicile : cinq soins mensuels pour un résultat durable, méthode Renata França.",
    img3: "drainage2",
  },
  "corps-visage": {
    h1: "Drainage lymphatique corps et visage",
    accroche: "Le drainage complet du corps, prolongé par le visage.",
    texte: ["Un drainage complet du corps (jambes, ventre, bras, dos) complété par le visage.", "Le soin du visage repose sur les mêmes bases que celui du corps, appliqué à la sphère faciale : ses effets se voient dès la première séance."],
    effets: [
      { icone: "corps", titre: "Le corps entier", texte: "Un drainage complet", puces: ["Jambes", "Ventre", "Bras", "Dos"] },
      { icone: "visage", titre: "Le visage", texte: "Un drainage facial", puces: ["Poches et cernes", "Ovale du visage", "Teint éclatant"] },
      { icone: "duree", titre: "Une seule séance", texte: "Du corps aux traits", puces: ["1h20 à 1h30"] },
    ],
    image: "visage",
    detail: "visage2",
    seo: "Drainage lymphatique du corps et du visage à domicile : soin complet en 1h20, méthode Renata França sur la presqu'île guérandaise.",
    seoCure: "Cure de drainage lymphatique corps et visage à domicile : cinq soins mensuels, méthode Renata França.",
    img3: "dos3",
  },
  jambes: {
    h1: "Drainage lymphatique des jambes",
    accroche: "Un drainage ciblé sur les jambes, en quarante minutes.",
    texte: ["Un drainage lymphatique ciblé sur les jambes.", "Technique manuelle de la Méthode Renata França, qui stimule la circulation lymphatique et réduit la rétention d'eau."],
    effets: [
      { icone: "jambes", titre: "Les jambes", texte: "Un drainage ciblé" },
      { icone: "duree", titre: "40 minutes", texte: "Une séance courte" },
      { icone: "eau", titre: "Rétention d'eau", texte: "Une sensation de légèreté" },
    ],
    image: "jambes",
    detail: "jambe2",
    seo: "Drainage lymphatique des jambes à domicile, 40 minutes : jambes légères et détoxifiées, méthode Renata França.",
    seoCure: "Cure de drainage lymphatique des jambes à domicile : cinq soins mensuels pour des jambes légères, méthode Renata França.",
    img3: "jambe3",
  },
  ventre: {
    h1: "Massage drainant du ventre",
    accroche: "Un massage drainant ciblé sur le ventre, en quarante minutes.",
    texte: ["Un massage drainant ciblé sur le ventre.", "Réalisé selon la Méthode Renata França, technique manuelle qui stimule la circulation lymphatique."],
    effets: [
      { icone: "ventre", titre: "Le ventre", texte: "Un massage drainant ciblé" },
      { icone: "duree", titre: "40 minutes", texte: "Une séance courte" },
      { icone: "lieu", titre: "À domicile", texte: "Sur la presqu'île guérandaise" },
    ],
    image: "ventre",
    detail: "ventre2",
    seo: "Massage drainant du ventre à domicile, 40 minutes, méthode Renata França sur la presqu'île guérandaise.",
    seoCure: "Cure de massage drainant du ventre à domicile : cinq soins mensuels, méthode Renata França.",
    img3: "ventre3",
  },
  "miracle-face": {
    h1: "Miracle Face, drainage du visage",
    accroche: "Un drainage du visage, aux effets visibles dès la première séance.",
    texte: ["Le Miracle Face repose sur les mêmes bases que le drainage du corps, appliqué à la sphère faciale.", "Il atténue les poches et les cernes, affine les traits, redéfinit l'ovale du visage et donne un teint éclatant."],
    effets: [
      { icone: "visage", titre: "Le visage", texte: "Un drainage facial", puces: ["Poches et cernes", "Ovale du visage", "Teint éclatant"] },
      { icone: "duree", titre: "30 minutes", texte: "Une séance courte" },
      { icone: "eau", titre: "Effet immédiat", texte: "Une bonne mine dès la sortie" },
    ],
    image: "miracle",
    detail: "visage3",
    seo: "Miracle Face, drainage du visage à domicile, 30 minutes : effet bonne mine immédiat, méthode Renata França.",
    img3: "visage2",
  },
  remodelage: {
    h1: "Remodelage du corps",
    accroche: "Un massage tonique, aux gestes fermes et rapides, qui cible la cellulite.",
    texte: ["Le remodelage est un massage tonique qui cible la cellulite adipeuse et fibreuse.", "Ses mouvements fermes et rapides affinent la silhouette, raffermissent la peau et laissent un corps plus lisse et redessiné."],
    effets: [
      { icone: "corps", titre: "Le corps", texte: "Un massage tonique" },
      { icone: "duree", titre: "1h15", texte: "Une séance complète" },
      { icone: "eau", titre: "La cellulite", texte: "Adipeuse et fibreuse" },
    ],
    image: "remodelage",
    detail: "dos2",
    seo: "Remodelage du corps à domicile, 1h15 : massage tonique contre la cellulite, méthode Renata França.",
    img3: "dos4",
  },
};

export const FORMULES: Formule[] = SEANCES.map((p) => {
  const cure = Boolean(p.prixUnitaire5);
  const base = BASE[p.id.replace("cure-", "")];
  const zone = base.h1.replace("Drainage lymphatique ", "drainage lymphatique ").replace("Massage drainant", "massage drainant");
  const eco = p.prixUnitaire5 ? p.prixUnitaire5 - p.prix : 0;
  return {
    id: p.id,
    slug: SLUGS[p.id],
    cure,
    h1: cure ? `Cure ${zone}` : base.h1,
    intro: cure ? "Cinq séances, une par mois." : `${p.duree}, à domicile.`,
    accroche: cure ? "Cinq séances, une par mois, pour un soin qui s'inscrit dans la durée." : base.accroche,
    texte: cure
      ? [`${base.texte[0]}`, "Une séance par mois pendant cinq mois. Vous commandez la cure et choisissez la date de la première séance."]
      : base.texte,
    effets: cure
      ? [
          { icone: "calendrier", titre: "5 séances", texte: "Une cure complète" },
          { icone: "cycle", titre: "Une par mois", texte: "Sur cinq mois" },
          { icone: "tarif", titre: `${eur(eco)} de moins`, texte: "Qu'à l'unité" },
        ]
      : base.effets,
    image: base.image,
    detail: base.detail,
    description: base.description,
    frequence: base.frequence,
    seo: cure && base.seoCure ? base.seoCure : base.seo,
    img3: base.img3,
  };
});

export const findFormule = (slug: string) => FORMULES.find((f) => f.slug === slug);
export const prestationOf = (id: string) => get(id);
export const counterpartId = (id: string) => (id.startsWith("cure-") ? id.replace("cure-", "") : `cure-${id}`);
