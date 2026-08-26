# BIZAITO External Calendar Connector Core

## External Calendar architecture

The internal Calendar remains a view of `sales_activities`. External events are imported into that same Unified Activity source. `external_event_mappings` stores only provider identity, calendar identity, event id, etag/version and provider metadata required for synchronization. The unique connection/calendar/event constraint prevents duplicate Activity creation.

## Google Login OAuth versus Calendar OAuth

Signup/login continues through Supabase using only `openid email profile`. Calendar access uses separate `/api/calendar/google/connect` and callback Route Handlers and starts only after an authenticated member clicks **Google Calendar 연결**. Calendar permission is not inferred from a Google identity.

The v1 Calendar connector requests Google's documented read-only Calendar scope only: `https://www.googleapis.com/auth/calendar.readonly`. OAuth uses state, PKCE S256, an exact server-derived redirect URI, HttpOnly/SameSite cookies and offline access. References: [Google OAuth web-server flow](https://developers.google.com/identity/protocols/oauth2/web-server), [Google OAuth scopes](https://developers.google.com/identity/protocols/oauth2/scopes#calendar), [CalendarList.list](https://developers.google.com/workspace/calendar/api/v3/reference/calendarList/list), [Events.list](https://developers.google.com/workspace/calendar/api/v3/reference/events/list).

## Connector interface and registry

`CalendarConnector` defines provider identity, supported modes, calendar listing and event listing. Create/update/delete/sync capabilities are represented by the boundary but only Google read operations are implemented in v1. The centralized TypeScript and DB registries prevent provider logic from being copied across UI pages.

| Provider | Current state |
|---|---|
| Google | Read-only implementation; external configuration required |
| Microsoft | Connector foundation, NOT IMPLEMENTED |
| ICS | Foundation only; SSRF-safe fetcher required |
| Apple/iCloud | RESEARCH REQUIRED |
| Naver | RESEARCH REQUIRED |

## Token security

Access and refresh tokens are encrypted server-side with AES-256-GCM using `CALENDAR_TOKEN_ENCRYPTION_KEY`. The key, OAuth client secret and plaintext tokens never use `NEXT_PUBLIC_`, client storage or logs. `calendar_connections` is not granted table SELECT to authenticated clients. Safe status and member-owned encrypted ciphertext are exposed through narrow RPCs; only server modules hold the decryption key. Production requires secret rotation and managed KMS/secret storage review.

## Sync modes

- READ_ONLY: implemented for Google → BIZAITO import.
- PUSH_ONLY: permission-required foundation; no write scope is requested.
- TWO_WAY: PARTIAL design only. No write/delete implementation.

The first import is bounded to the last 30 days and at most the next 90 days. Pagination is bounded by this time window. A future incremental sync should persist Google `nextSyncToken`, process cancellation tombstones and rate-limit retries.

## Event mapping and conflict strategy

Google event id plus calendar and connection is idempotent. Existing mappings update the same Activity. Provider etag and external update time are retained. Two-way conflict resolution is not implemented; future writes must compare etag/version and surface `conflict` rather than unconditional last-write-wins.

## Customer linking and privacy

Imported events have no CRM customer by default. Members manually connect an Activity from Event Detail. Event titles, attendee names and attendee emails never create CRM customers. The current importer stores only attendee count/self/response status, not attendee identity.

## Notification and reminders

Google provider reminders remain provider metadata. BIZAITO `activity_reminders` rows are created only after explicit member opt-in. The systems are distinct to avoid duplicate notifications. Actual Push delivery remains NOT IMPLEMENTED.

## Disconnect and audit

Disconnect attempts Google token revocation, then removes local encrypted tokens, disables calendar selection and records a token-free audit event. Logout, Google identity unlinking, account deletion and Calendar disconnect are separate operations. A failed external revoke is not reported as a confirmed Google-side revocation.

## Security

- RLS restricts connections, calendars, mappings and audit records by `auth.uid()`.
- Mutation RPCs derive the member identity server-side and verify calendar/activity/customer ownership.
- OAuth state and PKCE protect the callback; production redirects require `NEXT_PUBLIC_SITE_URL`.
- ICS networking is absent until allowlisted HTTPS, DNS/IP revalidation, redirect limits, response-size limits and private-network blocking are implemented.
- Webhook endpoints are absent; future endpoints require provider channel/resource verification and replay protection.
- API fetches use timeouts, bounded date windows and no token logging.

## Test matrix

| Test | Status |
|---|---|
| Connector Center and Paper Motion | Implemented; build/static verification |
| Unauthenticated route protection | Verified locally |
| Google OAuth start/callback/API | NOT TESTED — external config required |
| Calendar list/event import | Implementation present; real API NOT TESTED |
| Import idempotency/Unified Activity | Requires an existing local Auth User for RPC integration test |
| Customer manual link/reminder opt-in | Requires an existing local Auth User for RPC integration test |
| Anonymous RLS denial | Verified locally |
| Existing signup/consent | Code regression/build; live user absent in current LOCAL DB |

## Known issues

- No Google Calendar OAuth credentials or token encryption key are configured locally.
- No current LOCAL Auth User exists, so authenticated DB integration tests cannot run without creating prohibited fake data.
- Token refresh state transitions exist, but real expiry/denial behavior requires Google E2E.
- No webhook, push notification, write/export, delete propagation or conflict UI.

## Future providers

Microsoft Graph should implement the same interface with provider-specific scopes and webhook validation. ICS must remain read-only first and pass SSRF controls. Apple/iCloud and Naver require official integration research before any supported claim.
