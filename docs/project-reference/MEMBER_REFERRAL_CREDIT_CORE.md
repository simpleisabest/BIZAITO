# BIZAITO MEMBER / REFERRAL / CREDIT CORE

Status: `LOCAL FOUNDATION · PRODUCTION NOT APPROVED`

## Architecture

The existing `AUTH CORE` and `CONSENT CORE` remain unchanged. `MEMBER CORE` reads the established `profiles`, Supabase Auth identity, and consent evidence. `REFERRAL CORE` owns direct attribution and event identity. `CREDIT CORE` owns non-cash service-credit rules, accounts, and an append-oriented ledger.

Module boundary:

- AUTH CORE: Supabase Auth, OAuth callback, session and provider identity
- MEMBER CORE: `/my`, profile/account views and member summaries
- CONSENT CORE: versioned legal documents and consent evidence
- REFERRAL CORE: direct relationship, attribution, qualification and events
- CREDIT CORE: rules, account and ledger transactions

Referral and Credit are optional after signup. Their failure must not block authentication, required consent, or activation.

## Schema

- `referral_levels`: configurable level definitions; no thresholds are seeded.
- `referral_profiles`: one collision-resistant `BIZ-XXXXXXXX` code per active member.
- `referrals`: one direct referrer per referred member, with lifecycle and campaign metadata.
- `referral_event_types`: central event registry so event codes are not repeated across application code.
- `referral_events`: idempotent value-event evidence with Pending/Confirmed/Reversed states and optional platform revenue.
- `credit_rules`: Fixed Credit or percentage of actual Platform Revenue. No active rules are seeded.
- `credit_accounts`: one non-cash service-credit account per member.
- `credit_transactions`: traceable ledger with source, referral, rule, event, expiry, reversal and idempotency references.

Existing `profiles` remains the only application profile. Auth email and connected providers remain in Supabase Auth. Phone, interests, occupation and company/business details are not collected until purpose, access, retention and editing policy are approved.

## Referral Flow

1. Active member opens MY Referral and receives a code through an authenticated RPC.
2. `/r/{code}` validates the code format, stores HttpOnly SameSite attribution, and redirects to ordinary signup.
3. Signup without a referral code remains unchanged.
4. A later authenticated boundary may call `claim_direct_referral`; it derives the referred user from `auth.uid()` and accepts no user id from the client.
5. Self-referral, duplicate ownership and recursive referral cycles are rejected.
6. Only DIRECT REFERRAL is supported. Multi-level rewards are explicitly out of scope.

The cookie attribution period is a Local Foundation value, not an approved Production policy.

## Credit Flow

1. A registered event type identifies the business event.
2. `referral_events.idempotency_key` prevents duplicate event processing.
3. An approved active rule may calculate Fixed Credit or a percentage of Platform Revenue.
4. The ledger records Pending credit before confirmation.
5. Confirmation makes it available; cancellation/refund can create reversal-linked records and mark the original Reversed.
6. Balance is derived from Confirmed ledger amounts. There is no mutable balance column and no cash withdrawal feature.

No reward rates, values, expiry days, or active rules are seeded.

## Security

- RLS is enabled on every new domain table.
- Members can select only their own referral profile, participating referral relationships, own events, own credit account and own ledger.
- Client insert/update/delete policies are absent.
- Referral claim and foundation creation derive identity from the verified server session.
- Credit Rule and adjustment writes require a future privileged ADMIN boundary.
- Account ownership is enforced by a composite ledger foreign key.
- Referral events and ledger entries have unique idempotency keys.
- Service secrets are not referenced by Client Components or recorded here.

## Test Matrix

| Test | Foundation status |
| --- | --- |
| MY BIZAITO authenticated read | Local test required with browser session |
| Guest `/my` gate | Implemented |
| Profile/Auth identity display | Implemented |
| Consent evidence display | Implemented |
| Referral code creation | Implemented; Local DB verified |
| Self referral rejection | Local DB verified |
| Duplicate/cycle constraint | Schema verified; second real member required for E2E |
| Signup without referral | Existing path unchanged |
| Referral link attribution | Implemented; claim wiring is a later signup boundary |
| Credit account/zero balance | Implemented; Local DB verified |
| Duplicate event/reward | Unique constraints implemented |
| Pending/Confirmed/Reversed | Schema implemented |
| External payment/reversal integration | NOT TESTED / INTEGRATION REQUIRED |

## Known Issues

- Referral cookie is not yet consumed automatically after activation, to avoid changing the signup callback during E2E stabilization.
- Marketing consent changes are read-only in MY; an audited mutation RPC is still required.
- No ADMIN UI or privileged adjustment service exists.
- Referral Level progress is empty until approved rules exist.
- Profile editing and additional optional fields are not implemented.

## Future Multi-Tenant

Current v1 remains single-service and does not add speculative `tenant_id` or `service_id` columns. Future extraction should introduce a service/tenant owner at referral profile, campaign, rule, account, event, and ledger boundaries with composite uniqueness and tenant-scoped RLS. Cross-tenant attribution and ledger transfer must remain prohibited by default.

## LEGAL REVIEW REQUIRED

- Attribution/cookie notice and retention period
- Referral advertising disclosure and personal-data sharing
- Consent/audit retention after account deletion
- Credit expiry, cancellation, refund and transfer terms
- Tax/accounting treatment and consumer disclosures
- Provider and member data visibility
- Production account deletion and rejoin policy

## BUSINESS RULE REQUIRED

- Qualification and Active Referral conditions
- Fixed Credit values and Platform Revenue percentage
- Per-user/campaign limits and validity windows
- Credit service usage and expiry
- Pending confirmation periods and refund reversal policy
- Referral Level thresholds and fraud review workflow

Cash value, withdrawal, transfer, multi-level rewards and guaranteed reward rates are not supported by this Foundation.
