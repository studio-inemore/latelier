export const SITE = {
  name: "L'Atelier Lift & Drainage",
  baseline: "L'art de prendre soin du visage & du corps",
  certification: "Méthode Renata França",
  /** Signature de la citation (reprise de votre visuel), à modifier au besoin */
  owner: "Sophie Peureux",
  zone: "Presqu'île guérandaise",
  /** À compléter : les champs vides ne s'affichent pas */
  contact: { email: "atelierliftdrainage@gmail.com", tel: "", instagram: "", facebook: "", tiktok: "" },
  nav: [
    { label: "Soins", href: "/#soins" },
    { label: "Tarifs", href: "/#tarifs" },
    { label: "À propos", href: "/#a-propos" },
    { label: "Carte cadeau", href: "/#carte-cadeau" },
    { label: "Contact", href: "/#contact" },
  ] as const,
};
