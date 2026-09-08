# Premium Business OS API / Action Contracts

Status: `LOCAL FOUNDATION`

Authority: `PREMIUM_BUSINESS_OS_MASTER_FREEZE_V1`. The executable local registry is `src/lib/business-os/contracts.ts`.

## Contract rules

- Every mutation authenticates the actor, derives ownership server-side, validates tenant scope, and rejects caller-authored authority.
- Financial, agreement, professional, and high-risk AI actions remain reviewable and versioned.
- Retryable create/payment operations require an idempotency key and immutable request reference.
- Mock results are labeled `MOCK`; local types and previews are not Remote, Production, payment, settlement, or legal evidence.
- Loading, validation, permission, tenant mismatch, dependency failure, conflict, and internal failure are explicit states.
- Evidence IDs accompany AI findings, opportunity creation, proposals, reports, settlement statements, and outcome claims.

## Registry

| Action | Purpose | Permission | Tenant | Status | Mock | Approval boundary |
|---|---|---|---|---|---:|---|
| `saveBusinessProfile` | Save a scoped profile draft | BUSINESS, ADMIN | ORGANIZATION | LOCAL | YES | None for local draft |
| `createLead` | Create an owner-derived lead | BUSINESS, PROFESSIONAL, PARTNER | ORGANIZATION | LOCAL | YES | Remote schema changes remain gated |
| `runBusinessScan` | Produce an evidence-linked scan | BUSINESS, PROFESSIONAL | ORGANIZATION | MOCK | YES | Human verification of findings |
| `createOpportunity` | Convert a need into an owned opportunity | BUSINESS, PROFESSIONAL, PARTNER | ORGANIZATION | MOCK | YES | Attribution review where rewards may follow |
| `createCase` | Open a consent-linked consultation case | PROFESSIONAL | ORGANIZATION | MOCK | YES | Professional authority and consent |
| `generateProposal` | Generate a non-binding proposal draft | BUSINESS, PROFESSIONAL | ORGANIZATION | MOCK | YES | Human approval before external delivery |
| `createAgreement` | Create a versioned agreement draft | BUSINESS, PROFESSIONAL, PARTNER | ORGANIZATION | MOCK | YES | Legal/human approval before signature |
| `createOrder` | Create an immutable commercial snapshot | BUSINESS, MEMBER | ORGANIZATION | MOCK | YES | Remote transaction schema approval |
| `requestPayment` | Request a provider-neutral payment session | BUSINESS, MEMBER | ORGANIZATION | APPROVAL_REQUIRED | NO | Credentials, remote ledger, and real payment |
| `getSettlement` | Read a reconciled settlement statement | BUSINESS, PROFESSIONAL, PARTNER, ADMIN | ORGANIZATION | REMOTE_REQUIRED | YES | Remote ledger and least-privilege policies |
| `runBrainCommand` | Route safe analysis/draft work | BUSINESS, PROFESSIONAL, PARTNER, ADMIN | ORGANIZATION | MOCK | YES | External/high-risk execution remains blocked |

## Adjacent local contracts

- Entitlement: identity, tenant, role, subscription, professional license, country, contract, and credit inputs; feature, agent, DATA, API, and export decisions.
- Credit/BC: ledger-derived balance, budget cap, opt-in auto top-up flag, fair-use limit, and 50/20/10 balance states. Per-action estimated BC is hidden by default.
- Catalog: problem, need, scope, provider, professional requirement, price version, deliverables, contract, revenue, and margin metadata.
- Evidence: verified fact, customer statement, internal data, external data, and AI inference remain separate types.
- Attribution: direct, professional, connector, partner, and creator contribution timelines do not create perpetual subscription or top-up revenue sharing.
- Professional: verified qualification, territory, validity, allowed pack/action, and compliance scope are required for routing.
- Value Ledger: estimated, observed, and verified value are never aggregated as the same evidence class.
- BRAIN: deterministic local routing emits explicit DEMO events and retains a human approval event.

## Approval queue

### Remote transaction and entitlement persistence

- REASON: authoritative tables, RPCs, RLS, grants, and audit policy require Remote DB changes.
- NEXT ACTION: review proposal SQL and security evidence, then request exact TEST-project approval.
- RISK: tenant leakage, unauthorized access, incorrect financial authority, or schema incompatibility.
- ROLLBACK: compensating proposal and verified backup required before apply.

### Toss Payments / real payment

- REASON: provider credentials and live financial execution are not authorized.
- NEXT ACTION: complete provider-neutral local adapter, webhook replay/idempotency tests, legal/tax/security review, and request explicit execution approval.
- RISK: charge, duplicate capture, refund mismatch, financial loss, or personal-data exposure.
- ROLLBACK: provider void/refund and ledger reconciliation procedure must be approved before activation.

### Real settlement and payout

- REASON: recognized revenue, allocation policy, tax treatment, reconciliation, and payout authority are not Production-verified.
- NEXT ACTION: complete synthetic closed-loop tests and human settlement-review UI before requesting approval.
- RISK: incorrect payout, tax/accounting error, dispute, or irreversible transfer.
- ROLLBACK: adjustment/reversal ledger; never rewrite the original transaction snapshot.
