# DATA Engine P1 migration security review

- Target guard: Clean TEST `gzmaxvukpgxkarenrdjy` only.
- Backfill: none.
- Direct raw event/session/touchpoint/identity-link table access: denied to anon and authenticated.
- Event insertion: allowlisted browser events through `ingest_data_event` only.
- Analytics/marketing/personalization/advertising ingestion: fail closed with `CONSENT_NOT_WIRED`.
- Server/domain authority events: rejected by the browser RPC.
- Identity auto-link: structurally disabled; table has no grants/policies and its check constraint rejects every row.
- Raw event and attribution rows: update/delete rejected by trigger.
- Idempotency: unique `event_id`; exact retry returns the existing row, conflicting ownership fails.
- Rate foundation: 60 calls per session/minute; this is abuse resistance, not a complete edge/WAF rate limiter.
- Payload: JSON object, per-event top-level key allowlist, 4 KiB hard ceiling, sensitive-key and email-pattern rejection.
- URL: pathname only; query and fragment rejected. Attribution accepts only explicit bounded fields.
- Financial/Auth/permission truth: explicitly excluded by authority checks and table comments.
- CRM: removes one-customer/one-lead unique constraint and adds deterministic current-lead lookup to affected RPCs.
- Rollback: blocked if new DATA rows exist or any customer has multiple Leads.

Known limitations before apply:

- Nested metadata values receive total-size and sensitive-key/email checks, but production-grade PII classification still belongs at the trusted server boundary.
- Consent wiring is intentionally off, so only essential browser `signup_started` can be ingested in P1 until a separate consent decision.
- Partner/referral/center/organization attribution requires a future trusted producer; browser RPC accepts MARKETING only.
