# BIZAITO Purpose-First UX Standard

Status: **UX PHILOSOPHY APPROVED**
Global design standard: **YES**
Implementation: **Customer 365 first; phased thereafter**
Remote DB: **UNCHANGED**
Production: **UNTOUCHED**

## Core principle

Members do not choose a feature or an AI agent first. They choose or describe a purpose; BIZAITO determines the smallest helpful combination of internal capabilities.

The primary entry question is:

> 무엇을 하고 싶으세요?

Members may select a purpose or use natural language. The product must be complex enough to coordinate tools internally, without requiring the member to understand that complexity.

## Product Experience Principle

Status: **PRODUCT EXPERIENCE PRINCIPLE APPROVED**
Global UX rule: **YES**

Official principle:

> 앞에서는 단순하게, 뒤에서는 강력하게.

Internal expression: **SIMPLE FRONT. POWERFUL BACK.**

The front layer presents one purpose, one question, and one clear next action. The back layer may coordinate DATA, Customer 365, CRM, marketing, sales, factories, marketplace, education, agents, analytics, commerce, and automation as needed. Members do not select that architecture before beginning work.

### Front layer

The member experience centers on “오늘 무엇을 하고 싶으세요?”, AI Command Search, recommended actions, today actions, recent work, purpose-based Command Drawer navigation, and the minimum explanation necessary to start.

Each screen should make one Primary Action clear. Examples are “무엇을 하고 싶으세요?” on Home, “오늘 연락할 고객” in 내 고객, “홈페이지 만들기” in a website workflow, “강의 열기” for education, and “홍보 시작하기” for marketing. Secondary actions remain available without competing with the primary action.

### Orchestration layer

Intent detection, context resolution, permission checks, data retrieval, workflow composition, agent selection, factory execution, analytics, commerce, and automation belong behind the member-facing layer.

One intent may coordinate many systems. For example, recruiting learners for a future class may internally combine education, landing, content, marketing, lead capture, CRM, Customer 365, and follow-up. The front layer only explains the relevant workflow and its next action.

AI Command Search is the universal entry point. It routes a natural-language request to an actionable sequence:

`Intent → recommended workflow → required input → action`

It must not end at chat-only text when a valid workflow can be started.

### Complexity, facts, and permissions

Progressive complexity is:

`Simple → Advanced → Expert`

Beginners start with purpose, experienced members can work through workflows, and experts may reach CRM, analytics, automation, or API capabilities where authorized. Features are not deleted; their exposure order is managed.

Members must not need to understand RPC, RLS, Event Store, attribution, Customer 365 architecture, agent routing, factory engines, funnel schema, or data provenance in order to begin work.

Context-aware home content is evidence-based. New members receive the universal purpose prompt. Existing members may see persisted work, new inquiries, follow-ups, and recommended actions only when the relevant data exists. Fake personalization is prohibited.

The UI distinguishes domain facts from recommendations. “신규 문의 3건” is `FACT`; “오늘 먼저 연락하는 것이 좋습니다” is `RECOMMENDED`.

AI recommendation and workflow composition never grant access. Auth, role, RLS, and the permission source of truth remain authoritative.

### UX quality gate

Every new feature must be checked against these questions:

1. Must a member know an internal product name to start? If yes, improve the UX.
2. Can the member start from a purpose? If not, improve the UX.
3. Is one Primary Action clear? If not, improve the UX.
4. Did the first screen become more complex? If yes, move nonessential capability behind the Command/Drawer layer.
5. Is the member being asked to select a combination that BIZAITO can safely orchestrate? If yes, review the flow.

Customer 365 UI is the first application: internal **Customer 365**, member-facing **내 고객**, with result-oriented actions for today’s contacts, new inquiries, active consultations, and follow-up. The same principle applies to future factories, education, marketplace, sales, external data, and agents without increasing first-screen complexity.

## Member language and internal architecture

Internal product names remain valid for architecture, development, administration, and advanced workflows. Examples include Customer 365, CRM, DATA Agent, Marketing Agent, Funnel, AEO, Site Factory, Content Factory, and Commerce Core.

They are not the default vocabulary for a member’s first entry point. UX copy must describe the member’s intended outcome, explain the immediate next step in plain language, and reveal product names only when useful as secondary context.

Internal modules, permission models, and source-of-truth domains remain separate from UX recommendations. A role-based recommendation never grants a role or permission; it only changes what the interface suggests.

## Primary purposes

The representative member purposes are:

- 고객을 찾고 싶어요
- 고객을 관리하고 싶어요
- 홍보하고 싶어요
- 홈페이지를 만들고 싶어요
- 콘텐츠를 만들고 싶어요
- 상품을 팔고 싶어요
- 강의·교육을 하고 싶어요
- 사업을 분석하고 싶어요
- 사업을 키우고 싶어요

Examples of natural-language entry include a monthly new-customer target, a real-estate business website request, short-form promotion for a product, finding customers to contact today, and opening a class to recruit learners.

## Intent routing

An internal Purpose/Intent Router may map a member’s goal to capabilities, context, and next steps. It must not make the member select an internal engine first.

For example, “홈페이지를 만들고 싶어요” may internally combine Site Factory, content, brand, lead capture, CRM, Customer 365, and analytics. The member starts with business type and website goal, not the module map.

Intent routing must preserve authorization, data ownership, consent, and source-of-truth rules. It is a UX orchestration layer, not a permission bypass or automatic data-linking mechanism.

## Purpose flows

### Customer management

Internal name: Customer 365.
Member language: **내 고객**.

Member-facing explanation:

> 누가 관심을 보였는지, 어떤 상담을 했는지, 언제 다시 연락해야 하는지 한눈에 확인하세요.

Suggested actions include 오늘 연락할 고객, 신규 문의, 상담 중, 후속 연락, 재구매 고객, 추천 고객, and 고객 찾기. The technical Customer 365 name may appear as secondary branding where helpful.

### Promotion

“홍보하고 싶어요” first asks where, what, and to whom the member wants to promote. BIZAITO may then coordinate marketing, content, funnel, SEO/AEO, and analytics capabilities internally.

### Website

“홈페이지를 만들고 싶어요” asks what business the member runs and the site’s goal: consultation leads, product sales, company introduction, reservations, education recruitment, or portfolio. AI may propose a site architecture; it does not invent business facts.

### Content

“콘텐츠를 만들고 싶어요” can begin with a member outcome and content format such as short-form, blog, social, image, presentation, music, or another format. The internal generation engine choice remains BIZAITO’s responsibility.

### Sales

“상품을 팔고 싶어요” guides the member through product registration, sales page, promotion, lead, consultation, payment, and follow-up in a relevant sequence. It does not authorize payment or commerce execution by itself.

### Education

“강의하고 싶어요” can guide instructor registration, profile, portfolio, course creation, learner recruitment, and education-opportunity workflows. Existing role, policy, and application boundaries remain authoritative.

### Data and agents

Members ask outcome questions such as “어디서 고객이 왔나요?”, “무엇에 관심이 있나요?”, “오늘 누구에게 연락해야 하나요?”, and “어떤 홍보가 효과가 좋았나요?”. They are not required to understand Event Store, attribution, derived data, RLS, or an agent organization chart.

An instruction such as “이번 주 마케팅을 준비해줘” may coordinate internal agents. AI output must keep FACT, DERIVED, INFERRED, and RECOMMENDED provenance separate and never turn a recommendation into an authoritative fact.

## Progressive disclosure

Expose only what is necessary for the member’s present purpose:

`Basic → Advanced → Expert`

Advanced users may reach CRM, analytics, funnel, automation, agents, and API capabilities when appropriate. The first screen must not be a feature dump or a list of dozens of tools.

## Home experience

The intended home structure is:

`BIZAITO → 무엇을 하고 싶으세요? → natural-language input → recommended purpose cards → recent work / 오늘 할 일 / 내 고객 / 추천 행동`

Role and relationship context may personalize these recommendations:

- Instructor: courses, learners, education opportunities
- Creator: creation requests, portfolio, products
- Marketer: customers, funnel, content
- Business owner: customers, promotion, sales, analysis

This is personalization, not role assignment. A person may hold multiple relationships, and the UI must not collapse identity into one fixed role.

## AI Command Search and Command Drawer

Status: **UX PATTERN APPROVED**
Global navigation standard: **YES**

The signed-in home is an AI Command Search-centered starting point, not a feature-list dashboard. Its primary prompt is:

> 오늘 무엇을 하고 싶으세요?

The input placeholder is “하고 싶은 일을 입력하세요.” It should resemble familiar search while acting as a BIZAITO-wide business command interface. The default home keeps only the command search, 오늘 할 일, 최근 작업, and important notifications visible; it must not enumerate dozens of features.

### Focus and drawer behavior

Click, focus, or tap on AI Command Search opens a Command Drawer while keeping the input active:

- Desktop: an expanding panel below the search field.
- Mobile: evaluate a keyboard-safe bottom sheet/drawer first.
- Natural-language input takes priority over tab browsing and can immediately route to the appropriate workflow.

The drawer uses purpose tabs, never internal architecture names as primary navigation:

`추천 → 만들기 → 고객·영업 → 홍보 → 판매 → 교육 → 분석 → 더보기`

### Purpose tabs

- **추천:** customer acquisition, today’s contacts, promotion, website creation, content creation, sales, education, and business analysis. When evidence is insufficient, use non-personal generic recommendations; do not invent personalization.
- **만들기:** website, landing page, sales/detail page, blog, social content, short-form, image, presentation, and music. Site/Content/Shorts/Music Factory names remain internal implementation context.
- **고객·영업:** 내 고객, 신규 문의, 오늘 연락할 고객, 상담 중, 후속 연락, Lead, quote, and sales opportunity. Customer 365, CRM, Sales, and Follow-up remain internal domain names.
- **홍보:** promotion start, marketing plan, advertising, SNS, blog, SEO/AEO, campaign, funnel, and email.
- **판매:** product registration, sales page, Marketplace, Affiliate, orders, payment, and settlement. A domain that is not applied must be accurately labelled Coming Soon/준비 중 and must not appear as an active capability.
- **교육:** course creation, instructor registration, education opportunities, learner recruitment, instructor search, and education management, limited to actually applied capability.
- **분석:** customer, promotion, acquisition, funnel, and revenue questions expressed in member language, such as “어디서 고객이 왔나요?”
- **더보기:** NEWS, Community, Q&A, Help, Center, Organization, Creator, and settings, while preserving information architecture instead of becoming a feature dump.

### Natural-language routing and result shape

Natural language overrides drawer navigation. For example, a request to create a real-estate website starts an intent-detected website workflow rather than requiring navigation through every menu.

Command results should not end as chat-only answers when an actionable flow exists. They should transition to a recommended workflow, required information, and an explicit next action, for example “사업정보 확인” followed by “AI 사이트 만들기”.

A command may coordinate multiple internal modules, but orchestration never changes permission, RLS, consent, or source-of-truth rules. A recommendation does not make an unavailable feature available.

### Three interaction modes and personalized order

One interface supports:

`초보: purpose-menu click → 중급: search → 고급: natural-language command`

Future ordering may use legitimate role/relationship context, recent use, and current work context. It may prioritize Instructor, Marketer, Business Owner, or Creator workflows, but it remains a recommendation layer and does not change role or permission.

### Recent work and today action

Recent work displays only persisted work; fake recent items are prohibited. Today Action may show Customer 365/CRM facts such as new inquiries or follow-ups when those facts exist. It must distinguish `FACT` from explicit `RECOMMENDED` actions.

### Mobile, accessibility, and performance

The mobile drawer must remain usable at 320 px and 390 px with the keyboard open; important actions cannot be hidden behind the keyboard.

Implementation must provide keyboard navigation, Escape close, arrow navigation where applicable, focus management/trap for a modal drawer, and suitable ARIA tabs/dialog/listbox semantics.

Opening the search must not eagerly load the full application dataset. The drawer shell should appear quickly; tab data and recommendations may be lazy-loaded.

## Next Best Action

Members should not hunt through menus to find urgent work. BIZAITO may surface “오늘 할 일”, for example new inquiries, follow-ups, website inquiries, review requests, or a content recommendation.

Next Best Action is always `RECOMMENDED`. It must be based on legitimate owning-domain facts and never be presented as a factual customer state. Customer/CRM facts, relationship permissions, and privacy boundaries remain the source of truth.

## Prohibited patterns

- Listing 30–100 features on a first screen.
- Requiring a member to select an AI agent before stating their goal.
- Requiring internal technical terminology before work can begin.
- Using personalization to bypass authorization, consent, tenancy, or ownership boundaries.
- Automatically creating a Customer from a visitor or intent interaction alone.

## Success criteria

The Home implementation follows `BIZAITO_VALUE_BEFORE_ACCOUNT_HOME_STANDARD.md`: first screen is the question, natural language may bypass the question tree, and purpose tabs are secondary behind “전체 기능 보기”.

A new member should understand what they can accomplish within 30 seconds and begin a first action within 60 seconds. Validation should test clarity before feature density, alongside accessibility, responsive behavior, authorization boundaries, and truthful business-language claims.

## Current delivery order

The main delivery order remains unchanged:

`DATA ENGINE P2 → Customer 365 Read Model → Customer 365 UI → Customer Journey → Funnel Analytics → Growth Dashboard → Data Agent`

Customer 365 UI is the first implementation target for this standard, using **내 고객** and the purpose-led actions above. This document authorizes no Remote DB migration, schema, RLS, RPC, Auth, role/permission, AI provider, analytics collection, or Production change.
