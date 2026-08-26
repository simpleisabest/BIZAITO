export type CalendarProvider = "google" | "microsoft" | "ics" | "apple" | "naver";
export type CalendarConnectionStatus = "not_connected" | "connecting" | "connected" | "token_expired" | "permission_required" | "error" | "not_supported";
export type CalendarSyncMode = "read_only" | "push_only" | "two_way";

export type ExternalCalendar = { accessRole?: string; description?: string; etag?: string; id: string; primary?: boolean; summary?: string; timeZone?: string };
export type ExternalCalendarEvent = { attendees?: { displayName?: string; responseStatus?: string; self?: boolean }[]; description?: string; end?: { date?: string; dateTime?: string }; etag?: string; htmlLink?: string; id: string; location?: string; reminders?: unknown; start?: { date?: string; dateTime?: string }; status?: string; summary?: string; updated?: string };

export interface CalendarConnector {
  readonly provider: CalendarProvider;
  readonly supportedModes: readonly CalendarSyncMode[];
  listCalendars(accessToken: string): Promise<ExternalCalendar[]>;
  listEvents(accessToken: string, calendarId: string, range: { from: string; to: string }): Promise<ExternalCalendarEvent[]>;
}

export const calendarConnectorRegistry = {
  google: { label: "Google Calendar", availability: "available", supportedModes: ["read_only"] },
  microsoft: { label: "Microsoft Outlook Calendar", availability: "foundation", supportedModes: [] },
  ics: { label: "ICS Calendar", availability: "foundation", supportedModes: [] },
  apple: { label: "Apple / iCloud", availability: "research_required", supportedModes: [] },
  naver: { label: "Naver Calendar", availability: "research_required", supportedModes: [] },
} as const satisfies Record<CalendarProvider, { availability: string; label: string; supportedModes: readonly CalendarSyncMode[] }>;
