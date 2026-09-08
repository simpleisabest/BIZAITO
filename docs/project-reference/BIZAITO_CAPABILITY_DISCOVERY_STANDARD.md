# BIZAITO Capability Discovery Standard V1

## Decision

Every approved or existing capability has one registry record and at least one discoverability path: AI Command, Navigation, Search, Recommendation, Recent Work or Related Action. A capability is not frontend-complete when users cannot find or understand it.

Required registry fields: id, internal name, member display name, description, owner domain, purpose, keywords, synonyms, route, availability, permission hint, mobile priority, search terms, coming-soon state, recommended actions and optional signup trigger.

Availability is factual: `available`, `preview`, or `coming_soon`. Preview never implies Remote application, real payment, publication, permission or Production verification.

Natural-language mapping is deterministic and local in V1. It does not call an LLM, persist the query or infer sensitive traits. Examples include 홈페이지 만들기 → Site Factory Preview, 블로그 쓰기 → Content/Blog, 콘텐츠 판매 수익 → Revenue Calculator Preview, 오늘 연락할 고객 → Customer 365, 강의 → Academy and 사업 분석 → DATA/Business Score.

Capability ownership follows `ONE CAPABILITY. ONE SOURCE OWNER. MANY ENTRY POINTS.` Labels, availability and route are centrally maintained. Entry points may filter or reorder but must not invent a different permission or status.

## Safety

- Anonymous discovery never creates Customer, Lead or durable profile.
- Member-only destinations still enforce their own server/auth boundary.
- Coming-soon destinations may point only to an honest related hub, not a fake working action.
- Revenue Calculator remains synthetic Preview; Subscription is excluded and the three locked revenue types are unchanged.
- AI Command is a frontend intent matcher only; no external AI provider is invoked.
- Remote DB and Production are unchanged.
