import "server-only";

import type { CalendarConnector, ExternalCalendar, ExternalCalendarEvent } from "./connectors";

// Official Google Calendar read-only scope:
// https://developers.google.com/identity/protocols/oauth2/scopes#calendar
export const GOOGLE_CALENDAR_READONLY_SCOPE = "https://www.googleapis.com/auth/calendar.readonly";
export const GOOGLE_AUTHORIZATION_ENDPOINT = "https://accounts.google.com/o/oauth2/v2/auth";
export const GOOGLE_TOKEN_ENDPOINT = "https://oauth2.googleapis.com/token";
const GOOGLE_CALENDAR_API = "https://www.googleapis.com/calendar/v3";

export const googleCalendarConnector: CalendarConnector = {
  provider: "google",
  supportedModes: ["read_only"],
  async listCalendars(accessToken) {
    const result: ExternalCalendar[] = []; let pageToken: string | undefined;
    do {
      const url = new URL(`${GOOGLE_CALENDAR_API}/users/me/calendarList`); if (pageToken) url.searchParams.set("pageToken", pageToken);
      const response = await googleFetch(url, accessToken); const payload = await response.json() as { items?: ExternalCalendar[]; nextPageToken?: string };
      result.push(...(payload.items ?? [])); pageToken = payload.nextPageToken;
    } while (pageToken);
    return result;
  },
  async listEvents(accessToken, calendarId, range) {
    const result: ExternalCalendarEvent[] = []; let pageToken: string | undefined;
    do {
      const url = new URL(`${GOOGLE_CALENDAR_API}/calendars/${encodeURIComponent(calendarId)}/events`);
      url.searchParams.set("timeMin", range.from); url.searchParams.set("timeMax", range.to); url.searchParams.set("singleEvents", "true"); url.searchParams.set("orderBy", "startTime"); url.searchParams.set("maxResults", "250");
      if (pageToken) url.searchParams.set("pageToken", pageToken);
      const response = await googleFetch(url, accessToken); const payload = await response.json() as { items?: ExternalCalendarEvent[]; nextPageToken?: string };
      result.push(...(payload.items ?? [])); pageToken = payload.nextPageToken;
    } while (pageToken);
    return result;
  },
};

async function googleFetch(url: URL, accessToken: string) {
  const response = await fetch(url, { headers: { Authorization: `Bearer ${accessToken}` }, cache: "no-store", signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new GoogleCalendarApiError(response.status);
  return response;
}

export class GoogleCalendarApiError extends Error { constructor(public readonly statusCode: number) { super(`Google Calendar API request failed (${statusCode}).`); } }

