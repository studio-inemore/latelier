/**
 * Intégration Google Agenda - implementation complète
 * Nécessite GOOGLE_SERVICE_ACCOUNT_EMAIL, GOOGLE_PRIVATE_KEY, GOOGLE_CALENDAR_ID
 */

import { google } from "googleapis";
import type { Interval } from "./calendar-types";
import { buildEventIcs } from "./ics";

export function googleConfigured(): boolean {
  return !!(
    process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL &&
    process.env.GOOGLE_PRIVATE_KEY &&
    process.env.GOOGLE_CALENDAR_ID
  );
}

async function getCalendarClient(): Promise<any | null> {
  if (!googleConfigured()) return null;

  const auth = new google.auth.GoogleAuth({
    credentials: {
      client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
      private_key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
    },
    scopes: ["https://www.googleapis.com/auth/calendar"],
  });

  const client = await auth.getClient();
  return google.calendar({ version: "v3", auth: client as any });
}

export async function busyIntervalsGoogle(start: Date, end: Date): Promise<Interval[]> {
  if (!googleConfigured()) {
    console.log("[calendar-google] Not configured");
    return [];
  }

  try {
    console.log("[calendar-google] Fetching busy intervals from", start.toISOString(), "to", end.toISOString());
    const calendar = await getCalendarClient();
    if (!calendar) {
      console.log("[calendar-google] Failed to get calendar client");
      return [];
    }

    const calendarId = process.env.GOOGLE_CALENDAR_ID!;
    const busyCalendars = process.env.GOOGLE_BUSY_CALENDARS?.split(",").map(c => c.trim()) || [calendarId];

    console.log("[calendar-google] Calendar ID:", calendarId);
    console.log("[calendar-google] Busy calendars:", busyCalendars);

    const intervals: Interval[] = [];

    for (const calId of busyCalendars) {
      console.log("[calendar-google] Querying calendar:", calId);
      const response = await calendar.freebusy.query({
        requestBody: {
          timeMin: start.toISOString(),
          timeMax: end.toISOString(),
          items: [{ id: calId }],
        },
      });

      console.log("[calendar-google] Response for", calId, ":", JSON.stringify(response.data, null, 2));

      if (response.data.calendars?.[calId]?.busy) {
        for (const busy of response.data.calendars[calId].busy) {
          if (busy.start && busy.end) {
            intervals.push({
              start: new Date(busy.start).getTime(),
              end: new Date(busy.end).getTime(),
            });
          }
        }
      }
    }

    console.log("[calendar-google] Found", intervals.length, "busy intervals");
    return intervals;
  } catch (error) {
    console.error("[calendar-google] Error fetching busy intervals:", error);
    throw error; // Ne pas retourner [] silencieusement - cela masquerait les erreurs
  }
}

export async function createBookingGoogle(e: {
  uid: string;
  start: Date;
  end: Date;
  summary: string;
  location: string;
  description: string;
}): Promise<string> {
  if (!googleConfigured()) {
    console.log("[calendar-google] Not configured, returning ICS");
    return buildEventIcs(e);
  }

  try {
    console.log("[calendar-google] Creating booking:", e.summary);
    const calendar = await getCalendarClient();
    if (!calendar) {
      console.log("[calendar-google] Failed to get calendar client");
      return buildEventIcs(e);
    }

    const calendarId = process.env.GOOGLE_CALENDAR_ID!;
    console.log("[calendar-google] Inserting event into calendar:", calendarId);

    // Ne pas spécifier l'ID - Google le générera automatiquement
    await calendar.events.insert({
      calendarId,
      requestBody: {
        summary: e.summary,
        location: e.location,
        description: e.description,
        start: {
          dateTime: e.start.toISOString(),
          timeZone: "Europe/Paris",
        },
        end: {
          dateTime: e.end.toISOString(),
          timeZone: "Europe/Paris",
        },
        reminders: {
          useDefault: false,
          overrides: [
            { method: "email", minutes: 1440 }, // 24h avant
            { method: "popup", minutes: 60 },
          ],
        },
      },
    });

    console.log("[calendar-google] Event created successfully");
    // Retourne le fichier .ics pour l'e-mail de confirmation
    return buildEventIcs(e);
  } catch (error) {
    console.error("[calendar-google] Error creating booking:", error);
    // En cas d'erreur, retourne quand même le fichier .ics
    return buildEventIcs(e);
  }
}
