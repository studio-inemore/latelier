import { randomInt } from "node:crypto";
import { parisDate } from "./booking";
import { getStore } from "./store";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // sans 0, 1, I, O (confusions)

export type Carte = {
  code: string;
  /** Montant initial en centimes */
  montant: number;
  intitule: string;
  de: string;
  pour: string;
  emailBeneficiaire: string;
  emailAcheteur: string;
  message: string;
  /** Prestation associée à la carte (id), si la carte a été achetée pour un soin précis */
  soinId?: string;
  /** Date d'envoi souhaitée (AAAA-MM-JJ), ou null pour un envoi immédiat */
  envoiLe: string | null;
  envoyee: boolean;
  creeLe: string;
  session: string;
};

export type NouvelleCarte = Omit<Carte, "code" | "envoyee" | "creeLe">;

export const aujourdhui = () => new Intl.DateTimeFormat("fr-CA", { timeZone: "Europe/Paris" }).format(new Date());

export function genererCode() {
  const bloc = () => Array.from({ length: 4 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");
  return `ATELIER-${bloc()}-${bloc()}`;
}

/** Accepte « atelier-abcd-2345 », « ABCD 2345 », « ABCD2345 »... et renvoie le format canonique, ou null */
export function normaliserCode(saisie: string): string | null {
  const c = saisie.toUpperCase().replace(/[^A-Z0-9]/g, "");
  const corps = c.startsWith("ATELIER") ? c.slice(7) : c;
  if (!/^[A-HJ-NP-Z2-9]{8}$/.test(corps)) return null;
  return `ATELIER-${corps.slice(0, 4)}-${corps.slice(4)}`;
}

const kCarte = (code: string) => `carte:${code}`;
const kSolde = (code: string) => `solde:${code}`;
const kHist = (code: string) => `hist:${code}`;
const kSession = (id: string) => `session:${id}`;
const ENVOIS = "cartes:envois";

export async function obtenirCarte(code: string): Promise<Carte | null> {
  const raw = await getStore().get(kCarte(code));
  return raw ? (JSON.parse(raw) as Carte) : null;
}

export async function solde(code: string): Promise<number> {
  return Number((await getStore().get(kSolde(code))) ?? 0);
}

/** Crée la carte pour un paiement Stripe. Idempotent : un même paiement ne crée jamais deux cartes. */
export async function creerCarte(n: NouvelleCarte): Promise<{ carte: Carte; deja: boolean }> {
  const s = getStore();
  const candidat = genererCode();
  const premier = await s.set(kSession(n.session), candidat, { nx: true });
  const code = premier ? candidat : ((await s.get(kSession(n.session))) as string);
  const existante = await obtenirCarte(code);
  if (existante) return { carte: existante, deja: true };
  const carte: Carte = { ...n, code, envoyee: false, creeLe: new Date().toISOString() };
  await s.set(kCarte(code), JSON.stringify(carte));
  await s.set(kSolde(code), String(n.montant));
  await s.rpush(kHist(code), JSON.stringify({ t: carte.creeLe, type: "creation", centimes: n.montant }));
  return { carte, deja: false };
}

/** Débite la carte de façon atomique. Si le solde est insuffisant, rien n'est débité. */
export async function utiliser(code: string, centimes: number, ref: string): Promise<{ ok: boolean; reste: number }> {
  const s = getStore();
  const nouveau = await s.incrby(kSolde(code), -centimes);
  if (nouveau < 0) {
    await s.incrby(kSolde(code), centimes);
    return { ok: false, reste: nouveau + centimes };
  }
  await s.rpush(kHist(code), JSON.stringify({ t: new Date().toISOString(), type: "utilisation", centimes, ref }));
  return { ok: true, reste: nouveau };
}

export async function rembourser(code: string, centimes: number, ref: string) {
  const s = getStore();
  await s.incrby(kSolde(code), centimes);
  await s.rpush(kHist(code), JSON.stringify({ t: new Date().toISOString(), type: "remboursement", centimes, ref }));
}

export async function marquerEnvoyee(carte: Carte) {
  const s = getStore();
  await s.set(kCarte(carte.code), JSON.stringify({ ...carte, envoyee: true }));
  await s.zrem(ENVOIS, carte.code);
}

/** Programme l'envoi à 8 h (heure de Paris) du jour choisi, ou tout de suite (nouvelle tentative par la tâche planifiée) */
export async function planifierEnvoi(carte: Carte, quand: "date" | "maintenant") {
  let score = Date.now();
  if (quand === "date" && carte.envoiLe) {
    const [y, m, d] = carte.envoiLe.split("-").map(Number);
    score = parisDate(y, m, d, 8, 0).getTime();
  }
  await getStore().zadd(ENVOIS, score, carte.code);
}

export async function codesAEnvoyer(): Promise<string[]> {
  return getStore().zrangebyscore(ENVOIS, Date.now());
}

export async function historique(code: string) {
  return (await getStore().lrange(kHist(code))).map((x) => JSON.parse(x));
}
