# Premium Business OS — MASTER FREEZE v1

Status: `FROZEN`

This document fixes the product execution order for the BIZAITO Premium Business OS. It does not authorize remote database changes, production changes, real payments, payouts, secrets, permission changes, or other approval-gated operations.

## Product boundary

- Preserve `MASTER FREEZE v1` until the founder explicitly approves a version change.
- Apply `FOUNDER_PHILOSOPHY.md` and `PRODUCT_REVIEW_TEMPLATE.md` to every scope decision.
- Build from a real customer problem to a clear next action and a measurable outcome.
- Preserve HELP access, user choice, export paths, evidence, and human verification for high-risk decisions.
- Do not use fake revenue, reviews, urgency, hidden costs, dark patterns, forced lock-in, or unverified AI certainty.
- Do not represent preview, proposal, synthetic, local, or TEST evidence as Production operation.

## Frozen execution order

1. Maintain MASTER FREEZE v1.
2. Renew the full Premium Business OS frontend.
3. Audit and connect every page, menu, and button.
4. Normalize API and Action Contracts.
5. Build the Entitlement, Subscription, and BC Wallet foundation.
6. Build the Service Catalog.
7. Build BIZAITO BRAIN P1.
8. Build Business Scan, Score, and Opportunity Radar.
9. Build CRM, Lead, and Opportunity.
10. Build LIVE CONSULTING and Consultation Intelligence.
11. Build Professional Network, License, and Routing.
12. Build Deal Room and Agreement Center.
13. Build Marketplace P1 automation.
14. Build Order and Toss Payments.
15. Build the Revenue Engine and Settlement.
16. Build the Value Ledger, ROI, and repurchase loop.
17. Run a 20-person Founding Professional pilot.
18. Validate the first real company customer, payment, and settlement.
19. Measure actual AI, API, and database costs.
20. Calculate actual Gross Margin and optimize pricing.

## Gate model

Each numbered item must pass its exit criteria before the next dependent item can be called complete. Parallel work is allowed only when it does not bypass a dependency or widen data, permission, financial, external-service, or Production scope.

### Gates 1–4: product and interface contract

- Freeze scope, terms, information architecture, visual system, and product claims.
- Complete route inventory and Desktop, Tablet, 390 px, and 320 px rendered checks.
- Classify every interactive control as connected, intentionally disabled, or removed.
- Give every mutation an authenticated, authorized, validated, idempotent where needed, observable Action Contract.
- Keep Loading, Empty, Error, Help, success, cancellation, retry, and permission-denied behavior explicit.

### Gates 5–6: commercial foundation

- Separate plan entitlement, subscription lifecycle, wallet ledger, catalog offering, price, tax, and fulfillment contracts.
- Wallet value must be ledger-derived and auditable; no client-authored balance or silent expiry.
- Catalog claims, eligibility, price, provider, delivery, refund, and evidence requirements must be explicit.

### Gates 7–12: intelligence and professional workflow

- AI output must expose source, confidence or uncertainty, next action, and human review boundaries.
- Scan and score results must connect to CRM opportunities and measurable outcomes.
- Consultation, professional credential, routing, deal, and agreement actions must enforce role, consent, jurisdiction, version, and audit boundaries.
- Regulated, legal, financial, or contractual decisions remain human-approved.

### Gates 13–16: transaction and value loop

- Marketplace automation must preserve seller and buyer choice and provide exception handling.
- Orders, payments, refunds, revenue recognition, allocation, settlement, and payout are distinct states.
- Payment provider webhooks must be authenticated, replay-safe, idempotent, and reconciled against an immutable transaction snapshot.
- Value Ledger and ROI must use traceable observed data, distinguish estimates from recognized values, and connect to follow-up and repurchase actions.

### Gates 17–20: real-world validation

- Pilot participants must provide informed consent and receive a clear support and exit path.
- Real customer, payment, refund, settlement, or payout operations require an explicit approval at the exact execution boundary.
- Cost measurement must use actual metered AI, API, database, payment, support, and other agreed COGS inputs.
- Gross Margin must be calculated from recognized revenue and the approved COGS policy; estimates must remain labeled as estimates.
- Pricing optimization must be evidence-based and must not use deceptive urgency, hidden charges, or forced lock-in.

## Approval boundaries

Explicit founder approval is required immediately before:

- any remote database write, migration application, RLS/ACL/RPC change, or Auth mutation;
- any Production change;
- any real payment, refund, settlement, payout, invoice, or other financial execution;
- any secret, credential, provider configuration, or core permission change;
- pilot outreach or any external message sent in BIZAITO's name;
- any destructive, irreversible, externally chargeable, or remote Git action.

Local design, implementation, tests, static security review, contract definition, synthetic transaction fixtures, and credential-free documentation may proceed without those approvals.

## Completion evidence

An item is complete only when its relevant evidence exists:

- code and contract review;
- TypeScript, lint, production build, and diff checks;
- domain regression tests;
- security, privacy, authorization, and claim audit;
- rendered viewport evidence for UI changes;
- local, TEST, or Production status labeled without ambiguity;
- rollback or recovery path for high-risk work;
- observed business evidence for pilot, payment, settlement, cost, margin, and pricing claims.

## Current baseline note

At freeze creation, the repository is on `fix/news-reporter-identity` at `c42e3d2` with extensive pre-existing tracked and untracked work. Those changes are preserved. Existing audit evidence reports partial frontend, CRM, Customer 365, and local revenue-policy foundations, while the authoritative order → payment → settlement loop and Production validation remain incomplete.
