# BIZAITO Adaptive Question Engine Standard

Status: **PRODUCT CONCEPT APPROVED**
UX extension: **PURPOSE-FIRST**
Implementation: **After Customer 365 UI and AI Command foundations**
Remote DB: **UNCHANGED**
Production: **UNTOUCHED**

## Purpose

The engine evolves the static home prompt into one helpful, context-appropriate question. It does not require personal profiling, nor does it create pressure to act.

`Login → current context → purpose/interest hypothesis → question candidates → safety, repetition, and relevance evaluation → one question → member response → improved next question`

If evidence is weak, unavailable, outside consent, or unsuitable for personalization, the engine falls back to a general question.

## Question levels

| Level | Evidence threshold | Purpose | Example |
| --- | --- | --- | --- |
| 0 — General | insufficient data | universal start | 오늘 무엇을 하고 싶으세요? |
| 1 — Contextual | role, recent persisted work, current workflow | light continuation | 지난번 홈페이지 작업을 계속할까요? |
| 2 — Behavioral | consented, relevant BIZAITO activity | evidence-based context | 최근 신규 문의가 늘었습니다. 먼저 확인해볼까요? |
| 3 — Next Best Question | multiple legitimate facts with clear action | explicit recommendation | 후속 연락이 필요한 고객이 있습니다. 오늘 먼저 확인할까요? |

Level 3 is always labelled or represented as `RECOMMENDED`. It must not be presented as a customer or business fact.

## Allowed input candidates

Potential inputs are recent BIZAITO search topic, recent Command, visited capability, persisted recent work, Customer 365 facts, CRM Lead and Follow-up facts, explicit interest, content-creation history, current role/relationship, time or day context, and an in-progress workflow.

Funnel, commerce, education, and external data are future candidates only after their owning domains, privacy basis, and explicit approval exist.

Search use must minimize retention: use only the needed topic, frequency, and post-search action; do not retain raw queries longer than necessary for a defined purpose. Sensitive searches are excluded from personalization.

## Provenance and confidence

Every question candidate retains its basis:

- `FACT`: verified owning-domain information, for example a Follow-up count.
- `DERIVED`: a calculation from verified facts.
- `INFERRED`: a limited, explainable work-context hypothesis.
- `RECOMMENDED`: a proposed next action.

Personalization confidence is `HIGH`, `MEDIUM`, `LOW`, or `INSUFFICIENT_DATA`.

- HIGH may use concrete, permitted context.
- MEDIUM may use a light contextual prompt.
- LOW and INSUFFICIENT_DATA use Level 0 General prompts.

The engine must never convert inferred or recommended context into a fact.

## User model and ethical boundary

The engine uses work-related observation labels only, such as `PREFERS_SHORT_WORKFLOW`, `FREQUENT_CONTENT_CREATION`, `RECENT_CRM_ACTIVITY`, `WEBSITE_PROJECT_ACTIVE`, and `EDUCATION_INTEREST`.

It must not create personality, vulnerability, financial-pressure, or mental-state labels. It must not use anxiety, false urgency, guilt, fabricated scarcity, loss aversion pressure, addictive repetition, or psychological vulnerability to increase engagement.

Behavioral-science concepts may improve clarity, cognitive load, progress feedback, recency, habit support, and contextual relevance only when the result remains a helpful next action.

## Candidate selection and repetition control

At login, the engine may generate multiple candidates, for example 20. Evaluate each candidate for:

- relevance
- freshness
- actionability
- confidence
- repetition
- data support
- consent and safety eligibility

Select one question only. A future `recent_question_history` capability should limit the same semantic question across recent logins, such as the last seven. Wording variants that mean the same thing count as semantic duplicates. Rotate General, Contextual, Action, Discovery, and Growth prompts so the experience does not repeatedly ask about revenue or one topic.

Initial delivery should favor a curated Question Library plus bounded AI adaptation over unconstrained free-form generation.

## Question library

Maintain reviewed templates in these categories:

`START, CUSTOMER, MARKETING, CONTENT, WEBSITE, SALES, EDUCATION, ANALYSIS, GROWTH, FOLLOW_UP, CREATION, DISCOVERY`

Examples include:

- START: 오늘 어떤 일을 가장 먼저 해결하고 싶으세요?
- CUSTOMER: 오늘 연락해야 할 고객을 확인할까요?
- MARKETING: 이번 주 마케팅 계획을 만들어볼까요?
- CONTENT: 오늘 어떤 콘텐츠를 만들까요?
- WEBSITE: 지난 홈페이지 작업을 계속할까요?
- SALES: 오늘 가장 가능성 높은 고객부터 볼까요?
- EDUCATION: 새 강의를 만들어볼까요?
- ANALYSIS: 어디서 고객이 들어오는지 확인할까요?
- GROWTH: 현재 사업에서 가장 큰 성장기회를 찾아볼까요?

Templates must remain truthful to their available data support. A template cannot imply that a lead, campaign, order, or result exists without a supporting FACT.

## Question-to-action contract

A question is an entry to a workflow, not a chat-only prompt:

`Question → intent → workflow → required input → action`

For example, “오늘 연락해야 할 고객을 볼까요?” can offer 확인하기 and open 내 고객 → Follow-up List. AI Command Search may use the selected question as its dynamic placeholder or hero prompt; a click may prefill an intent and show the recommended workflow.

## Explainability and user control

Where useful, members can ask “왜 이 질문이 보이나요?” and receive a concise source explanation, such as recent customer-management work. The explanation must not reveal excessive internal inference or protected data.

Future controls may include 이런 추천 줄이기, 관심 없음, and 다른 질문 보기. These controls are preference signals; they do not alter authorization or source-of-truth records.

## Learning and measurement

The future learning loop may use question click, ignore, alternate-question selection, workflow start, and workflow completion, subject to P1 privacy and consent rules.

Candidate success metrics are Question CTR, Command Start Rate, Workflow Start Rate, Workflow Completion Rate, and Return Rate. The engine must not optimize for revenue alone or use coercive engagement tactics.

## Permissions, privacy, and data boundaries

Question selection and workflow recommendation never create access. Auth, role, RLS, consent, tenancy, and owning-domain source of truth remain authoritative.

The engine must not expose raw event/session payloads, private message bodies, tokens, cookies, authorization data, unnecessary email/phone fields, or data outside the member’s permitted scope.

## Current application and non-goals

The first intended application is Customer 365 / **내 고객** after the relevant Customer 365 UI and AI Command foundations exist. Example commands include “오늘 연락할 고객 보여줘”, “신규 문의 보여줘”, and “상담 중인 고객 찾아줘”.

This design standard authorizes no question-history table, behavioral profile storage, event collection, AI provider configuration, search retention change, migration, RLS/RPC/Auth change, or Production change.
