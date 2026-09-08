# Premium Business OS Action Adapter Standard

Status: `LOCAL_VERIFIED`\
Owner: `PREMIUM_BUSINESS_OS_MASTER_FREEZE_V1`\
Executable registry: `src/lib/business-os/contracts/step4-contracts.ts`

## Purpose and product gate

The adapter boundary connects evidence to the next useful business action without pretending that a local simulation is a Remote or commercial result. It serves small businesses as well as larger organizations, keeps human approval around professional and financial decisions, and preserves explicit error/help states. It does not authorize a provider, database, payment, settlement, or Production operation.

## Mandatory contract shape

Every action declares `ACTION_ID`, `OWNER_MASTER`, `INPUT`, `OUTPUT`, `ERROR`, `AUTH_REQUIREMENT`, `ROLE_SCOPE`, `TENANT_SCOPE`, `ENTITLEMENT`, `APPROVAL_LEVEL`, `MOCK_ADAPTER`, `REAL_ADAPTER_INTERFACE`, `PERSISTENCE`, `AUDIT_EVENT`, `EVIDENCE`, `TEST_STATUS`, and `STATUS`.

Only `PROPOSED`, `CONTRACTED`, `MOCKED`, `LOCAL_VERIFIED`, `REMOTE_REQUIRED`, and `LIVE` are valid lifecycle states. `LIVE` requires provider/runtime/Remote/Production evidence and cannot be inferred from a passing local test.

## Execution order

`Identity → Organization → Role → Subscription/Capability → Professional License/Country/Contract → BC Status → Human Approval → allowed local tool/data → BRAIN/Adapter`

The LLM never decides permission. The deterministic guard fails closed before adapter execution. Tenant ownership is derived from trusted execution context and compared with the requested organization. Missing identity, role, entitlement, license, tenant, credit, contract, or approval produces an explicit error; no success toast may be displayed.

## Common errors and frontend behavior

The standard codes are `UNAUTHENTICATED`, `FORBIDDEN`, `ENTITLEMENT_REQUIRED`, `TENANT_SCOPE_DENIED`, `INVALID_INPUT`, `NOT_FOUND`, `DEPENDENCY_UNAVAILABLE`, `APPROVAL_REQUIRED`, `INSUFFICIENT_CREDIT`, `TOP_UP_REQUIRED`, `MOCK_ONLY`, `REMOTE_REQUIRED`, and `INTERNAL_ERROR`.

`frontendErrorState` maps every code to a visible warning or danger state with `fakeSuccessAllowed: false`. Provider or persistence absence is never translated into a completed commercial action.

## Local adapter guarantees

- TypeScript input, output, context, and discriminated result types.
- Fixed fixture time and stable IDs: identical input produces identical output.
- Side-effect free: no database, network, message, file, payment, refund, payout, or settlement operation.
- Every success includes `isMock: true`, `source: BIZAITO_LOCAL_FIXTURE`, `generatedAt`, evidence, and a local audit event name.
- Payment and settlement say `PAID_MOCK` and `SETTLEMENT_READY_MOCK` and include plain simulation disclaimers. Provider and payout execution flags remain false.
- Per-action estimated BC is not exposed to general users. Cost and margin remain an internal/admin concern.

## Contract registry

| Order | Action | Local adapter | Approval | Status |
|---:|---|---|---|---|
| 1 | BUSINESS_SCAN | deterministic fixture scan | NONE | LOCAL_VERIFIED |
| 2 | BUSINESS_SCORE | deterministic score/dimensions | NONE | LOCAL_VERIFIED |
| 3 | LEAD | consent-linked qualified mock | NONE | LOCAL_VERIFIED |
| 4 | OPPORTUNITY | discovery mock and next action | NONE | LOCAL_VERIFIED |
| 5 | BIZAITO_BRAIN | evidence-linked routing/recommendation | NONE | LOCAL_VERIFIED |
| 6 | LIVE_CONSULTING | fact/inference-separated analysis | HUMAN_REVIEW | LOCAL_VERIFIED |
| 7 | PROFESSIONAL_ROUTING | verified fixture license/territory | HUMAN_REVIEW | LOCAL_VERIFIED |
| 8 | DEAL_ROOM_AGREEMENT | unified typed deal-room draft | HUMAN_REVIEW | LOCAL_VERIFIED |
| 9 | ORDER_PAYMENT | no-provider payment simulation | FINANCIAL_APPROVAL | LOCAL_VERIFIED |
| 10 | REVENUE_SETTLEMENT | no-payout allocation simulation | FINANCIAL_APPROVAL | LOCAL_VERIFIED |
| 11 | VALUE_LEDGER | evidence-verified value entry | NONE | LOCAL_VERIFIED |

## Evidence and Deal Room

Scan, score, opportunity, BRAIN, consultation, agreement, and value results carry evidence records with Fact/Source/Timestamp and, where analytical, Inference/Confidence/Verification Needed/Human Decision. The Deal Room binds opportunity, consultation, analysis, proposal, quote, agreement, files, professional, project, payment status, settlement status, and outcome evidence without Remote storage.

## Verification contract

Each action is tested for valid input, deterministic mock success, invalid input, unauthenticated actor, forbidden role, tenant denial, entitlement denial, insufficient credit, and applicable approval denial. The shared frontend error map covers every standard error. The end-to-end MONEY LOOP must complete all 11 actions with exactly zero remote mutations, external calls, real payments, and real settlements.
