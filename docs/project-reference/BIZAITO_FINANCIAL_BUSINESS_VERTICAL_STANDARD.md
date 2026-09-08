# BIZAITO Financial Business Vertical V1

Status: `APPROVED — FRONTEND PHASE 1`

## Mission and boundary

사업자의 금융 Needs를 발견하고 검증된 금융정보를 탐색·비교하며 상담과 적법한 Partner 연결 준비 및 최소 진행상태 관리를 지원한다. 금융은 매출·정산과 다른 독립 Business Vertical이다.

Current implementation is `D/C/L PREVIEW` only. It is not a financial product, eligibility decision, application, brokerage, insurance solicitation, transaction, contract, commission or distribution system.

## Purpose-first flow

`NEED → PURPOSE → MINIMUM CONDITIONS → VERIFIED PRODUCT DISCOVERY → COMPARISON → CONSULTATION → AUTHORIZED PARTNER → MINIMUM PROGRESS STATUS`

No verified product source currently exists. Product names, providers, rates, fees, limits, eligibility and approval probability remain empty rather than synthetic facts.

## Reuse and separation

- Reuse CRM Actor/Lead for allowed minimum consultation workflow; never create a duplicate financial CRM.
- Customer 365 may later show the existence and minimal state of an authorized consultation, never raw documents, credit data or financial transaction content.
- Reuse DATA, Opportunity, Smart Launcher and AI Command only through explicit purpose and access boundaries.
- Financial partner revenue is separate from `CONTENT_REVENUE_V1`.
- `CONTENT_REVENUE_V1` remains limited to `CONTENT_SALE`, `EDUCATION_FEE`, `MARKETPLACE_TRANSACTION`.
- No center, consultant or referrer financial rate exists until a separate `FINANCIAL_DISTRIBUTION_POLICY` is approved.

## Secure and regulatory gate

Accounts, credit information, transaction history, authentication, financial documents, contracts and electronic signatures require a separately isolated Financial Secure Zone. Before real launch, qualified review must establish product type, BIZAITO/center/consultant role, license/registration, advertising, partner contract, compensation, privacy, security and audit requirements.

## Exit-ready evidence

Track Partner contract, regulatory dependency, product-data provenance, revenue/cost/KPI ledger, data boundary, external provider and transferability separately from general BIZAITO assets.

Remote DB, Auth, RLS, Production, real product connection, transaction and commission remain unchanged.

## Center manager + insurance advisor multi-role preview

`ONE PERSON · ONE IDENTITY · MULTIPLE ROLES · ONE WORKSPACE` does not merge permission sources. `CENTER_MANAGER` and `INSURANCE_ADVISOR` remain distinct capabilities. The local UI contract recognizes `VERIFIED`, `UNVERIFIED`, `EXPIRED`, and `SUSPENDED`, but these are provisional frontend vocabulary until backend and regulatory inventory confirms the canonical values.

The preview metadata contract is `professional_type`, `verification_status`, `provider_or_agency`, `valid_from`, `valid_until`, and `status`. It intentionally has `authoritySource: NONE`; badges and preview state never establish authority. Only the verified preview reveals advisor-oriented shortcuts, while every other state is limited to needs discovery, consultation intake, and qualified-advisor connection. Even the verified view cannot perform solicitation, sale, contract, renewal, or collect real insurance data.

Insurance health, account, credit, transaction and document data must not be copied into the general CRM or Customer 365 timeline. Renewal states (`갱신 예정`, `진행`, `완료`) are UI vocabulary only until consent, contract, partner provenance and a permission-backed isolated data model exist.

The next implementation gate is `FINANCIAL QUALIFICATION BACKEND INVENTORY → REGULATORY CONTRACT → PARTNER MODEL → PERMISSION-BACKED INTEGRATION`. It must not extend `CONTENT_REVENUE_V1`; any financial commission requires separately governed `FINANCIAL_DISTRIBUTION_POLICY`.
