/** Contenu des e-mails de carte cadeau (texte et HTML). Aucune dépendance : testable seul. */
type Infos = { code: string; montant: number; intitule: string; de: string; pour: string; message: string; site: string; soinId?: string };

const BRUN = "#7a5540";
const CREME = "#ebdbce";
const CACAO = "#3a2a22";
const euros = (centimes: number) => `${(centimes / 100).toLocaleString("fr-FR", { minimumFractionDigits: 0, maximumFractionDigits: 2 })} €`;
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function habillage(titre: string, corps: string) {
  return `<!doctype html><html lang="fr"><head><meta name="viewport" content="width=device-width, initial-scale=1"><style>@media (max-width:480px){.col{display:block!important;width:100%!important}}</style></head><body style="margin:0;padding:0;background:${CREME};">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${CREME};padding:32px 12px;"><tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;font-family:Arial,Helvetica,sans-serif;color:${CACAO};">
<tr><td style="padding:0 8px 20px;font-family:Georgia,'Times New Roman',serif;font-size:26px;color:${BRUN};">L'Atelier <span style="font-size:18px;font-style:italic;">Lift &amp; Drainage</span></td></tr>
<tr><td style="padding:0 8px 18px;font-family:Georgia,'Times New Roman',serif;font-size:30px;line-height:1.15;color:${CACAO};">${titre}</td></tr>
${corps}
<tr><td style="padding:32px 8px 0;border-top:1px solid #d9c3b2;margin-top:24px;">
<div style="font-family:Georgia,'Times New Roman',serif;font-size:18px;color:${CACAO};margin-bottom:4px;">L'Atelier Lift &amp; Drainage</div>
<div style="font-size:14px;color:${BRUN};margin-bottom:2px;">L'art de prendre soin du visage &amp; du corps</div>
<div style="font-size:13px;color:${BRUN};margin-bottom:16px;">Drainage lymphatique, Méthode Renata França</div>
<div style="font-size:13px;"><a href="https://share.google/Bkohjt2O8xbQLwesv" style="color:${BRUN};text-decoration:underline;">Voir notre fiche Google</a></div>
</td></tr>
</table></td></tr></table></body></html>`;
}

const soinDe = (intitule: string) => /^Carte cadeau : (.+)$/.exec(intitule)?.[1] ?? "à valoir sur le soin de votre choix";

/** Le bon cadeau : image générée par /api/carte-image, identique au visuel du site (CarteVisuel). imgSrc permet d'utiliser une pièce jointe CID. */
function carteBloc(i: Infos, imgSrc?: string) {
  const q = new URLSearchParams({ montant: String(i.montant), intitule: i.intitule, pour: i.pour, de: i.de, message: i.message, code: i.code });
  const src = imgSrc ?? (i.site ? `${i.site}/api/carte-image?${q}` : "");
  if (!src) {
    return `<tr><td style="padding:6px 0 22px;"><div style="background:${CREME};border:1px solid #d9c3b2;border-radius:18px;padding:22px;font-family:Arial,Helvetica,sans-serif;font-size:15px;color:${CACAO};line-height:1.6;">
<strong>Bon Cadeau</strong><br>${euros(i.montant)} — ${esc(soinDe(i.intitule))}<br>Pour : ${esc(i.pour)}<br>De la part de : ${esc(i.de)}${i.message ? `<br>« ${esc(i.message)} »` : ""}<br>Code : ${esc(i.code)}
</div></td></tr>`;
  }
  return `<tr><td style="padding:6px 0 22px;"><img src="${esc(src)}" alt="Bon cadeau ${esc(euros(i.montant))} — ${esc(i.pour)}" width="552" style="display:block;width:100%;max-width:552px;height:auto;border:0;border-radius:12px;"></td></tr>`;
}

export function mailBeneficiaire(i: Infos, imgSrc?: string) {
  const subject = `Une carte cadeau L'Atelier pour vous, de la part de ${i.de}`;
  const lien = i.soinId ? `${i.site}/?soin=${encodeURIComponent(i.soinId)}&code=${encodeURIComponent(i.code)}#reserver` : `${i.site}/#reserver`;
  const text = [
    `Bonjour ${i.pour},`,
    ``,
    `${i.de} vous offre une carte cadeau L'Atelier Lift & Drainage : ${i.intitule}, ${euros(i.montant)}.`,
    i.message ? `\n« ${i.message} »\n` : ``,
    `Votre code : ${i.code}`,
    ``,
    `Pour l'utiliser, cliquez sur le bouton ci-dessous : votre soin et votre code seront pré-remplis.`,
  ].join("\n");
  const corps = `<tr><td style="padding:0 8px 16px;font-size:16px;line-height:1.55;">Bonjour ${esc(i.pour)},<br>${esc(i.de)} vous offre une carte cadeau.</td></tr>
${i.message ? `<tr><td style="padding:0 8px 18px;font-family:Georgia,'Times New Roman',serif;font-style:italic;font-size:20px;line-height:1.4;color:${BRUN};">«&nbsp;${esc(i.message)}&nbsp;»</td></tr>` : ""}
${carteBloc(i, imgSrc)}
<tr><td style="padding:0 8px;font-size:15px;line-height:1.55;">Pour l'utiliser, réservez votre soin en ligne et saisissez ce code à l'étape des coordonnées.</td></tr>
<tr><td style="padding:14px 8px 0;font-family:Arial,Helvetica,sans-serif;font-size:14px;color:${BRUN};">Votre code : <span style="font-family:'Courier New',monospace;font-size:16px;font-weight:bold;letter-spacing:1px;color:${CACAO};user-select:all;">${esc(i.code)}</span></td></tr>
<tr><td style="padding:18px 8px 0;"><a href="${lien}" style="display:inline-block;background:${CACAO};color:${CREME};text-decoration:none;padding:14px 28px;border-radius:30px;font-size:15px;">Réserver mon soin</a></td></tr>`;
  return { subject, text, html: habillage("Une carte cadeau pour vous", corps) };
}

export function mailAcheteur(i: Infos & { envoiLe: string | null; emailBeneficiaire: string; immediat: boolean }, imgSrc?: string) {
  const quand = i.immediat ? "elle a été envoyée" : `elle sera envoyée le ${new Date(i.envoiLe + "T12:00:00").toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}`;
  const subject = `Votre carte cadeau pour ${i.pour} est confirmée`;
  const text = `Merci ${i.de}, votre paiement est confirmé.\n\nLa carte cadeau (${i.intitule}, ${euros(i.montant)}) pour ${i.pour} : ${quand} à ${i.emailBeneficiaire}.\nCode de la carte : ${i.code}`;
  const corps = `<tr><td style="padding:0 8px 16px;font-size:16px;line-height:1.55;">Merci ${esc(i.de)}, votre paiement est confirmé.<br>La carte cadeau pour ${esc(i.pour)} : ${quand} à ${esc(i.emailBeneficiaire)}.</td></tr>${carteBloc(i, imgSrc)}`;
  return { subject, text, html: habillage("Votre carte cadeau est confirmée", corps) };
}

export function mailPraticienne(i: Infos & { envoiLe: string | null; emailBeneficiaire: string; emailAcheteur: string }) {
  const subject = `Nouvelle carte cadeau : ${euros(i.montant)} de ${i.de} pour ${i.pour}`;
  const text = [`Carte cadeau achetée.`, `${i.intitule}, ${euros(i.montant)}`, `De : ${i.de} (${i.emailAcheteur})`, `Pour : ${i.pour} (${i.emailBeneficiaire})`, `Envoi : ${i.envoiLe ?? "immédiat"}`, `Code : ${i.code}`, i.message ? `Message : ${i.message}` : ``].filter(Boolean).join("\n");
  return { subject, text };
}
