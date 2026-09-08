# BIZAITO Frontend-First Automation Standard V1

## 1. Official status

- FRONTEND-FIRST: REQUIRED
- MOBILE-FIRST: REQUIRED
- PURPOSE-FIRST: REQUIRED
- AUTOMATION: APPROVED AS ARCHITECTURE
- MASS IMPLEMENTATION: DEFERRED UNTIL FRONTEND READY
- REMOTE DB: UNCHANGED
- PRODUCTION: UNTOUCHED

Official principle: **“사용자는 목표를 말한다. BIZAITO는 필요한 일을 연결한다.”** The operating rule is **SIMPLE FRONT. POWERFUL BACK.** Automation is incomplete when the member cannot understand the purpose, current state, next action and result.

## 2. Required implementation order

Every new automation follows this order without skipping gates:

1. Frontend route and IA contract.
2. Purpose-first workflow and user wording.
3. Domain Source of Truth and provenance.
4. Automation implementation.
5. Result/status UI.
6. Consent-safe feedback evidence.
7. Measured improvement loop.

An approved idea does not authorize immediate Agent, DB, external-provider or Production implementation. Owner Domain, Route, Frontend Contract, Source of Truth, Permission, Automation Level, Approval Requirement and Mobile UX are required first.

## 3. Frontend readiness gate

Before connecting automation, the evidence checklist is: Route, Navigation, purpose-first label, one primary action, loading, empty, error, success, Desktop, Tablet, 390 px, 320 px, accessibility, overflow/focus/keyboard behavior and permission boundary. The product must also show what data is real, synthetic, inferred, recommended, pending or unavailable.

If any essential item is missing, `AUTOMATION CONNECTION = DEFERRED`. Route existence or a polished Preview is not backend connection, Remote application or Production verification.

## 4. One automation UX

The shared member journey is `GOAL → INPUT → PREVIEW → APPROVE → RUN → RESULT → NEXT ACTION`. Internal Agent names and orchestration are hidden. A member says “이번 주 홍보 준비해줘”; BIZAITO selects an approved workflow and explains required input, expected result, approval level and current status.

Shared visual primitives are Button, Card, Input, Command, Drawer, Bottom Sheet, Progress, Status, Approval, Preview, Result, Error, Retry and Skeleton. Labels, navigation, statuses, approval language, design tokens and feature availability have one central owner; page-local copies must not drift.

## 5. Automation levels

### Level 1 — AUTO

Low-risk, reversible assistance may run automatically within consent, tenant, cost and provenance boundaries: classification, editable tag/category recommendations, DATA analysis, transparent rule score, content ideas/drafts, Next Best Action, reports and related-content recommendations. AUTO output is not fact merely because AI produced it.

### Level 2 — REVIEW & EXECUTE

Blog publication, SNS/Shorts publication, email sending, landing publication and Campaign start require preview and user review immediately before execution. External communication preserves destination, audience, version, schedule, cost and rollback/cancel evidence.

### Level 3 — EXPLICIT APPROVAL

Payment, refund, Settlement, Revenue Distribution, permission change, bulk external sending, Remote DB/schema, Production and high-risk policy changes require explicit approval and audit evidence. Automation cannot infer approval from a prior click, UI visibility, role label or scheduled workflow.

## 6. Status contract and failure behavior

Canonical member-facing states: 준비 중, 초안 생성 완료, 검토 필요, 예약됨, 실행 중, 완료, 실패, 다시 시도. Internal implementations may add precise codes, but the user-visible meaning must remain consistent.

Every status records source, responsible domain, last update and available next action. `완료` requires authoritative success evidence, not a dispatched request. Failure is visible, preserves safe inputs where appropriate, explains retry safety and never silently repeats an external or financial side effect. Silent Failure is prohibited.

## 7. Domain applications

- BLOG: topic analysis, editable taxonomy/tags, title/body/SEO/meta/related Content/CTA and repurpose drafts may be Level 1. Publication is Level 2. External video remains approved streaming link only.
- Free Tool: `Input → Instant Result → Recommendation → Save → Signup → Workflow`; shared engine first. Anonymous inputs must be credential-free, purpose-limited and rate/cost guarded.
- Business Score: deterministic rule-based score, basis, strengths, weaknesses and recommended action. Unsupported AI precision is prohibited.
- Opportunity: match only explicitly permitted Role, Skill, Region, Interest and Activity. Label outputs `INFERRED` or `RECOMMENDED`; do not claim eligibility or authority.
- Content repurpose: one source/version to reviewed Blog, SNS, Shorts Script, newsletter, card news, Site and Campaign variants. External publication follows Level 2/3.
- Share Card and Embed Widget: proposal candidates only. Generation does not authorize public sharing, third-party embedding, Lead creation or personal-data transfer.
- Daily Business Brief: displays only authoritative current DATA. Missing DATA produces an honest empty state, never synthetic counts.

## 8. Growth and DATA boundary

Automation may connect `NEWS → BLOG → SEO/AEO → TRAFFIC → FREE TOOL → SIGNUP → ACTIVATION → CRM → CUSTOMER 365 → MARKETING → RESULT → CONTENT/SHARE ↺`, but each stage retains its Source Owner. Page view, click, AI output and Analytics event do not automatically become Lead, Customer, Revenue or Settlement facts.

Feedback collection needs purpose, consent class, retention, sensitivity and source. It may improve UX but cannot silently expand profiling. High-risk DATA and cross-tenant reads remain blocked.

## 9. Current frontend evidence — 2026-09-02 audit

The current static audit found **102 actual `page.tsx` source routes**, **19 Complete UI**, **64 Partial UI**, **19 Skeleton**, **21 explicit MASTER-scope missing routes** and **47% weighted source completion**. This supersedes the earlier 101/19/63/19/22 snapshot because `/business` was added. The audit is source-depth evidence only, not backend or Production readiness.

Current automation evidence is mixed:

- C/L: Purpose selection, Content workspace state/result UI, shared CTA/Journey foundations, selected preview/status/approval components and governance/cost guards.
- PARTIAL/SKELETON: `/my/automation` has a shared frontend Preview contract but no execution backend; many Admin/Center/Growth/Revenue screens remain explicit Preview or synthetic-safe empty states.
- MISSING: one shared Automation UX implementation, central public status contract, durable run Source of Truth, retry/idempotency contract, cross-domain approval ledger and Production E2E.

Therefore mass automation expansion is deferred. The immediate product priority remains Frontend Foundation and completion of the smallest domain-specific gate.

## 10. Safety and approval

Automation must never independently execute real payments, refunds, settlements, revenue splits/payouts, permission elevation/reduction, bulk external messages, Remote schema changes or Production changes. It must not hide cost, fabricate success, use fake urgency, create fake DATA or weaken RLS/consent.

## 11. Cross references

- `BIZAITO_VALUE_BEFORE_ACCOUNT_HOME_STANDARD.md` — question-first execution entry and save/account boundary.

- `FOUNDER_PHILOSOPHY.md`
- `PRODUCT_REVIEW_TEMPLATE.md`
- `BIZAITO_PURPOSE_FIRST_UX_STANDARD.md`
- `BIZAITO_MEMBER_GROWTH_ACQUISITION_STANDARD.md`
- `BIZAITO_ADAPTIVE_QUESTION_ENGINE_STANDARD.md`
- `BIZAITO_NEWS_BLOG_CONTENT_HUB_STANDARD.md`
- `GLOBAL_UI_DESIGN_SYSTEM.md`
- `AI_UX_80_20_PRINCIPLE.md`
- `AI_AGENT_ZERO_COST_POLICY.md`
- `BUSINESS_AUTOMATION_BACKLOG.md`

The requested `BIZAITO_GLOBAL_INFORMATION_ARCHITECTURE_STANDARD.md` filename is not present at this audit point. Current route audit, navigation configuration and actual UI standards are used instead; its absence is not concealed.
