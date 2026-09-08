# BIZAITO Value Before Account Home Standard

Status: **APPROVED / LOCAL FRONTEND IMPLEMENTED**\
Remote DB: **UNCHANGED**\
Production: **UNTOUCHED**

## Official principles

`FIRST SCREEN = QUESTION`\
`DISCOVERY = QUESTIONS`\
`EXECUTION = CONVERSATION / ACTION`\
`MENU = SECONDARY`

The visitor journey is `VISITOR → FREE VALUE → VALUE EXPERIENCE → MORE USE → SAVE → FREE ACCOUNT`. Signup is a durable-action boundary such as save, publish, subscribe, inquiry, profile creation or private history—not the first screen.

The paid journey is `FREE MEMBER → REAL BUSINESS USE → RESULT → NEED MORE POWER → PRO → BUSINESS`. Pricing, quotas and benefits are not invented before product policy is approved. Subscription remains excluded from `CONTENT_REVENUE_V1`; only `CONTENT_SALE`, `EDUCATION_FEE`, and `MARKETPLACE_TRANSACTION` are eligible.

## Home contract

Home centers BIZAITO, “무엇을 도와드릴까요?”, one large natural-language input and seven general questions. Choosing a question reveals a smaller set of follow-up questions connected to the Capability Registry. Typing natural language skips the tree.

Every result exposes factual `available`, `preview`, or `coming_soon` status. Question routing never grants Auth, role, tenancy, RLS, payment or Settlement authority. The previous purpose tabs remain available only behind “전체 기능 보기”.

No visitor popup, forced signup, price popup, feature dump, fake personalization or fake execution is allowed. Mobile question and result controls use at least 44px targets and must not introduce horizontal overflow at 390px or 320px.

## Capability metadata

Question metadata lives in `src/config/capability-questions.ts` and references existing Capability IDs. Capability ownership, route, availability, permission hint and signup trigger remain in `src/config/capabilities.ts`. This avoids duplicating domain ownership while allowing question wording and follow-up order to evolve.

Future contextual, behavioral and Next Best Questions require authoritative data. Without it, only generic questions are displayed.

## Product Review result

- Real problem: users do not need to know product/module names.
- Activation/return: first useful route becomes reachable before signup.
- Useful DATA: no new collection in this frontend phase; future save remains consent/Auth gated.
- Outcome/revenue: connects intent to an actionable workflow without inventing conversion.
- Seller OS: customer, promotion, creation, selling, education and analysis intents connect to existing owner domains.
- Hard blockers: none for local UI. Remote/Auth/financial execution remains blocked.

## Cross references

- `FOUNDER_PHILOSOPHY.md`
- `PRODUCT_REVIEW_TEMPLATE.md`
- `BIZAITO_PURPOSE_FIRST_UX_STANDARD.md`
- `BIZAITO_MEMBER_GROWTH_ACQUISITION_STANDARD.md`
- `BIZAITO_FRONTEND_FIRST_AUTOMATION_STANDARD.md`
- `BIZAITO_ADAPTIVE_QUESTION_ENGINE_STANDARD.md`
