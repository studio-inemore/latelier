import { MIN_NOTICE_HOURS, SLOTS, lieuDuCreneau, parisDate, type Lieu } from "./booking";
import { busyIntervalsGoogle, createBookingGoogle, googleConfigured } from "./calendar-google";
import { busyIntervalsICloud, createBookingICloud, icloudConfigured } from "./calendar-icloud";
import type { Interval } from "./calendar-types";

/**
 * Agenda de la praticienne : Google Agenda (compte de service) ou agenda Apple iCloud (CalDAV).
 * Google est utilisé dès que ses variables GOOGLE_* sont renseignées, sinon iCloud (variables ICLOUD_*).
 */
const BUFFER_MIN = Number(process.env.BOOKING_BUFFER_MIN ?? 30); // marge de trajet avant et après chaque événement

export const calendarProvider = (): "google" | "icloud" | null => (googleConfigured() ? "google" : icloudConfigured() ? "icloud" : null);
export const calendarConfigured = () => calendarProvider() !== null;

const busyIntervals = (rs: Date, re: Date): Promise<Interval[]> => (calendarProvider() === "google" ? busyIntervalsGoogle(rs, re) : busyIntervalsICloud(rs, re));

/** Ajoute le rendez-vous à l'agenda de la praticienne et renvoie le fichier .ics correspondant (pour l'e-mail de confirmation) */
export const createBooking = (e: { uid: string; start: Date; end: Date; summary: string; location: string; description: string }): Promise<string> =>
  calendarProvider() === "google" ? createBookingGoogle(e) : createBookingICloud(e);

/** Créneaux libres d'une journée pour une durée de soin donnée */
export async function slotsFor(dateKey: string, minutes: number): Promise<{ time: string; libre: boolean }[]> {
  const [y, m, d] = dateKey.split("-").map(Number);
  const dayStart = parisDate(y, m, d, 0, 0).getTime();
  const dayEnd = parisDate(y, m, d + 1, 0, 0).getTime();
  const busy = await busyIntervals(new Date(dayStart - 6 * 3600e3), new Date(dayEnd + 6 * 3600e3));
  const earliest = Date.now() + MIN_NOTICE_HOURS * 3600e3;
  const buf = BUFFER_MIN * 60_000;
  return SLOTS.map((time) => {
    const [hh, mm] = time.split(":").map(Number);
    const start = parisDate(y, m, d, hh, mm).getTime();
    const end = start + minutes * 60_000;
    const libre = start >= earliest && !busy.some((b) => start - buf < b.end && end + buf > b.start);
    return { time, libre };
  });
}

/** Créneaux libres sur plusieurs jours pour un lieu donné (une seule lecture de l'agenda). Ne renvoie que les jours avec au moins un créneau. */
export async function slotsRange(fromKey: string, days: number, minutes: number, lieu: Lieu): Promise<Record<string, string[]>> {
  const [y, m, d] = fromKey.split("-").map(Number);
  const rangeStart = parisDate(y, m, d, 0, 0).getTime();
  const rangeEnd = parisDate(y, m, d + days, 0, 0).getTime();
  const busy = await busyIntervals(new Date(rangeStart - 6 * 3600e3), new Date(rangeEnd + 6 * 3600e3));
  const earliest = Date.now() + MIN_NOTICE_HOURS * 3600e3;
  const buf = BUFFER_MIN * 60_000;
  const pad = (n: number) => String(n).padStart(2, "0");
  const out: Record<string, string[]> = {};
  for (let i = 0; i < days; i++) {
    const day = new Date(Date.UTC(y, m - 1, d + i));
    if (day.getUTCDay() === 0) continue; // dimanche fermé
    const [yy, mm, dd] = [day.getUTCFullYear(), day.getUTCMonth() + 1, day.getUTCDate()];
    const key = `${yy}-${pad(mm)}-${pad(dd)}`;
    const libres = SLOTS.filter((time) => {
      if (lieuDuCreneau(key, time) !== lieu) return false;
      const [hh, mi] = time.split(":").map(Number);
      const start = parisDate(yy, mm, dd, hh, mi).getTime();
      const end = start + minutes * 60_000;
      return start >= earliest && !busy.some((b) => start - buf < b.end && end + buf > b.start);
    });
    if (libres.length) out[key] = libres;
  }
  return out;
}
