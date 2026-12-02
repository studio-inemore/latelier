/**
 * Intégration iCloud (CalDAV) - stub implementation
 * Nécessite ICLOUD_APPLE_ID, ICLOUD_APP_PASSWORD, ICLOUD_BOOKING_CALENDAR
 * Note: L'API tsdav a changé, nécessite une mise à jour de l'implémentation
 */

import type { Interval } from "./calendar-types";
import { buildEventIcs } from "./ics";

export function icloudConfigured(): boolean {
  return !!(
    process.env.ICLOUD_APPLE_ID &&
    process.env.ICLOUD_APP_PASSWORD &&
    process.env.ICLOUD_BOOKING_CALENDAR
  );
}

export async function busyIntervalsICloud(start: Date, end: Date): Promise<Interval[]> {
  // Stub: à implémenter avec la nouvelle API tsdav
  return [];
}

export async function createBookingICloud(e: {
  uid: string;
  start: Date;
  end: Date;
  summary: string;
  location: string;
  description: string;
}): Promise<string> {
  // Stub: à implémenter avec la nouvelle API tsdav
  throw new Error("iCloud Calendar not configured");
}
