# BIZAITO Persistent Session Standard

Status: APPROVED / LOCAL IMPLEMENTED / REMOTE UNCHANGED / PRODUCTION UNTOUCHED

## UX target

**GOOGLE-LIKE PERSISTENT LOGIN**

> 평소에는 로그인 상태를 의식하지 않는다.

Once a member completes a normal login, BIZAITO restores and refreshes the session through the existing Supabase Auth SDK. The application must not repeatedly present login while the session remains valid.

## Default session behavior

- Restore the SDK session on a later visit and after a browser restart where the browser retains the Supabase SSR cookies.
- Refresh an expiring access token with the provider-managed refresh token.
- Skip `/login` when the member session is valid and membership/consent remains admissible.
- Preserve the public Question-First Home at `/`; authenticated users are not forced away from it unless they explicitly visit the login route.
- End the local session when the user explicitly logs out.
- Never copy or permanently store an access token in application `localStorage`.
- Do not add silent infinite refresh retries. Show a clear re-login action when safe refresh fails.
- Preserve the existing provider multi-device/session policy.

## Reauthentication boundary

Reauthentication is required only for these high-risk categories:

1. Password change
2. Primary email or core account information change
3. Super Admin or role change
4. Payment
5. Settlement
6. Revenue Distribution
7. Important security settings

Account deletion belongs to core account information change. Ordinary browsing, Question-First Home, member Home, session restoration, automatic refresh, dashboard reads and logout must not introduce an additional reauthentication prompt.

The current local recent-authentication window is 15 minutes. A future high-risk mutation must call the centralized Gate immediately before execution; UI presence alone is not a security Gate.

## Actual implementation boundary

- Coded: Supabase SSR cookie persistence, automatic refresh configuration, request-boundary claim refresh, login-page bypass, explicit refresh-failure UX, local logout, centralized high-risk classification.
- Locally verified: static/session contract tests, existing Auth consent regression, type/lint/build, 390px and 320px failure/recovery UI.
- Not claimed: real-member browser-restart recovery, forced expired-refresh-token E2E, Production verification. These require controlled credentials or external Auth state and separate approval where mutation is involved.

REMOTE DB: UNCHANGED\
AUTH PROVIDER SETTINGS: UNCHANGED\
RLS: UNCHANGED\
PRODUCTION: UNTOUCHED
