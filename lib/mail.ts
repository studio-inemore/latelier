import nodemailer from "nodemailer";

/** E-mails facultatifs. Actifs si SMTP_HOST, SMTP_USER et SMTP_PASS sont définis. */
export const mailConfigured = () => Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

function transport() {
  const port = Number(process.env.SMTP_PORT ?? 587);
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
}
const from = () => process.env.SMTP_FROM ?? process.env.SMTP_USER!;

/** Envoi d'un e-mail simple (texte et, si fourni, version HTML) */
export async function envoyer(o: { to: string; subject: string; text: string; html?: string; attachments?: { filename: string; content: Buffer; cid: string; contentType: string }[] }) {
  await transport().sendMail({ from: from(), to: o.to, subject: o.subject, text: o.text, html: o.html, attachments: o.attachments });
}

/** Confirmation de rendez-vous à la cliente (avec le .ics) et notification à la praticienne */
export async function sendBookingMails(o: { to: string; subject: string; text: string; ics: string; notifySubject: string; notifyText: string }) {
  const t = transport();
  await t.sendMail({ from: from(), to: o.to, subject: o.subject, text: o.text, icalEvent: { filename: "rendez-vous-latelier.ics", method: "PUBLISH", content: o.ics } });
  await t.sendMail({ from: from(), to: process.env.NOTIFY_EMAIL ?? process.env.SMTP_USER!, subject: o.notifySubject, text: o.notifyText });
}
