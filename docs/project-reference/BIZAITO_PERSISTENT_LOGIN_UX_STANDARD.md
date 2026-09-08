# BIZAITO Persistent Login UX Standard

Canonical standard: `BIZAITO_PERSISTENT_SESSION_STANDARD.md`

Status: LOCAL IMPLEMENTED / REMOTE UNCHANGED / PRODUCTION UNTOUCHED

## Session contract

- BIZAITO uses `@supabase/ssr` cookie storage. Auth tokens must not be copied into application `localStorage`.
- Browser Auth enables `persistSession` and `autoRefreshToken`; the Next.js request boundary validates and refreshes claims, then writes refreshed cookies.
- A valid active member visiting `/login` continues directly to the safe requested member route. `/` remains the Question-First public Home; the default authenticated continuation is `/my`.
- Refresh synchronization failure is surfaced once with a clear re-login action. There is no silent infinite retry.
- Explicit logout uses local-session `signOut` and redirects to login. Existing provider multi-device policy is unchanged.

## Risk-based reauthentication

Recent authentication is required only for password, primary email/core account, Super Admin/role, payment, settlement, Revenue Distribution and important security settings. Account deletion is treated as a core account change, not as an extra independent category.

Only account deletion and password recovery currently have executable high-risk mutation paths. Payment, settlement, Revenue Distribution and role mutations remain non-executable Preview/Foundation areas; their future implementation must call the centralized Gate before any mutation and must receive the separate Remote/Production approvals.

## Verification boundary

- Local/static verified: SDK configuration, refresh listener, login bypass, protected-route recovery message, logout code, reauth classification/window.
- Browser restart/session restoration with a real member requires a non-test user session and is not claimed by static tests alone.
- No Auth provider setting, RLS, Remote DB, Production or multi-device policy was changed.
