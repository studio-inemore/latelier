import { CURES, SEANCES, type Prestation } from "./tarifs";

/** Créneaux de début proposés (heure de Paris). Du lundi au samedi. */
export const SLOTS = ["09:00", "10:30", "14:00", "15:30", "17:00"];
export const TZ = "Europe/Paris";
/** Délai minimal entre la réservation et le soin */
export const MIN_NOTICE_HOURS = 24;

export const findPrestation = (id: string): Prestation | undefined => [...SEANCES, ...CURES].find((p) => p.id === id);

/** Instant UTC correspondant à une date et une heure murales à Paris (gère l'heure d'été). */
export function parisDate(y: number, m: number, d: number, hh: number, mm: number): Date {
  const utc = Date.UTC(y, m - 1, d, hh, mm);
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone: TZ,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    })
      .formatToParts(new Date(utc))
      .map((p) => [p.type, p.value]),
  );
  const asParis = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute);
  return new Date(utc - (asParis - utc));
}

export const isOpenDay = (y: number, m: number, d: number) => new Date(Date.UTC(y, m - 1, d)).getUTCDay() !== 0;

export type Lieu = "domicile";

/**
 * Les soins se déroulent uniquement à domicile.
 * Créneaux proposés : lundi au samedi (isOpenDay), horaires SLOTS.
 */
export function lieuDuCreneau(dateKey: string, time: string): Lieu {
  return "domicile";
}
