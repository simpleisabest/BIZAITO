# BIZAITO Terminology Standard

## Authority and preservation rule

This file records terminology already evidenced by the BIZAITO MASTER PROJECT. It does not create a new project structure, renumber a MASTER area, or retroactively rewrite historical reports.

Source priority is: actual remote DB evidence → actual Git/working tree → latest verified snapshot → `.project-memory` → historical reports → conversation memory. The MASTER area list is fixed by `.project-memory/01_MASTER_PROJECT.md` and the corroborating 31-area table in `docs/BIZAITO_MASTER_PROJECT_DEVELOPMENT_REPORT_20260902_0714_KST.md`.

## A. Official MASTER PROJECT structure

The official range is **01–31**. A new numbered MASTER area requires explicit user approval; operational work such as backup or a frontend batch belongs to an existing area and does not create MASTER 32 or 33.

| # | Official area | # | Official area |
|---:|---|---:|---|
| 01 | 기획 | 17 | MARKET |
| 02 | 기반 | 18 | NEWS |
| 03 | 회원 | 19 | 광고센터 |
| 04 | 보안 | 20 | ADMIN |
| 05 | DATA | 21 | BI |
| 06 | DATA 확보 | 22 | 첫 매출 |
| 07 | Intelligence | 23 | 운영 |
| 08 | AI SALES | 24 | GLOBAL |
| 09 | 수익 | 25 | 출시 |
| 10 | BC | 26 | REVENUE ENGINE |
| 11 | 거래 | 27 | LOCAL NETWORK |
| 12 | PRO | 28 | AI AGENT |
| 13 | CENTER | 29 | GROWTH ENGINE |
| 14 | ACADEMY | 30 | INVESTOR / M&A |
| 15 | TOOLS | 31 | START KIT |
| 16 | PROJECTS |  |  |

The descriptions and current evidence remain in `.project-memory/01_MASTER_PROJECT.md`; this table does not replace them.

## Evidence state codes

`D/C/L/R/P` is an evidence ladder attached to a MASTER area or implementation claim. It is not a roadmap, priority, or percentage scale.

- `D`: Designed.
- `C`: Coded.
- `L`: Local Verified.
- `R`: Remote DB Applied, specifically verified TEST remote evidence in the current MASTER record.
- `P`: Production Verified.

Absence of `P` means Production is not verified. Priority `P0–P3` must always retain its number or the word `Priority`; it is unrelated to evidence code `P`.

## B. Official terminology map

| Term | Official meaning | Source | Scope | Do not confuse with |
|---|---|---|---|---|
| MASTER PROJECT | BIZAITO 사업·제품·개발 전체 구조 | `.project-memory/01_MASTER_PROJECT.md` | Whole project | A frontend work sequence |
| MASTER area | One official numbered area within 01–31 | MASTER 01–31 table | Portfolio structure | Route, module, task |
| Website Sitemap | Member-facing information architecture and XML indexability contract | `BIZAITO_GLOBAL_INFORMATION_ARCHITECTURE_STANDARD.md`, `src/app/sitemap.ts` | Website IA/SEO | MASTER structure or route inventory |
| Route Inventory | Actual source/build URL list and route-local evidence | `FRONTEND_ROUTE_AUDIT_20260902.md` | Executable URL surface | Website navigation or MASTER areas |
| Phase | A bounded sequence inside a named historical work package or domain roadmap | visual-refactor reports; domain standards | Explicitly named work only | Current BIZAITO-wide development state |
| Stage | A position in a domain workflow such as Seller/Growth progression | growth and Seller OS sources | Domain workflow | MASTER area or evidence code |
| Step | An ordered action inside a flow or roadmap | `MASTER_PRODUCT_VISION.md`, Help flows | Local sequence | MASTER number |
| Module | An implementation grouping | project-reference architecture documents | Code/architecture | MASTER area |
| Domain | A responsibility and authority boundary | architecture/security documents | Product/data authority | URL prefix alone |
| Capability | Registry-defined discoverable ability | `src/config/capabilities.ts` | Discovery layer | Route or granted permission |
| Journey | Member/user flow from intent to next action | journey reports and analytics source | UX/measurement | MASTER roadmap |
| Workstream | Related delivery work within an area | handoff/report usage | Delivery organization | MASTER area |
| Batch | A bounded group of routes or changes verified together | frontend migration reports | Delivery unit | Global project stage |
| Task | One executable work item | handoff and scheduler records | Operations/delivery | MASTER area |
| Gate | A required approval, evidence, safety, or quality boundary | project-reference gate documents | Decision boundary | Status by itself |
| P0–P3 | Priority order; P0 is most urgent | current queues/reports | Work prioritization | Evidence code `P` |
| D | Designed evidence | MASTER development report | Evidence ladder | DATA abbreviation |
| C | Coded evidence | MASTER development report | Evidence ladder | Complete |
| L | Local Verified evidence | MASTER development report | Evidence ladder | Launch |
| R | TEST Remote DB Applied evidence | MASTER development report | Evidence ladder | Revenue |
| P | Production Verified evidence | MASTER development report | Evidence ladder | P0–P3 priority or Proposal |
| PASS | The explicitly named check met its acceptance criteria | test/audit reports | Named check only | Whole-product Complete |
| BLOCKER | A material condition preventing the named completion gate | audit and safety reports | Named gate | Any remaining work |
| COMPLETE | Completion of the explicitly qualified scope | frontend audit reports | Must carry scope, e.g. `COMPLETE UI` | Backend/Remote/Production completion |
| PARTIAL | Some evidence exists but named scope remains incomplete | MASTER/frontend audits | Qualified scope | Failure or absence |
| PREVIEW | Truthful non-authoritative presentation; may use synthetic/local data | preview routes and standards | UI/presentation | Active backend or Production |
| PROPOSAL | Local design/SQL candidate not applied by existence alone | `supabase/proposals`, migration reports | Proposed change | `REMOTE_APPLIED` |
| REMOTE_APPLIED | Exact migration version confirmed in linked read-only remote history | migration ledger | Remote TEST migration evidence | Local migration/proposal file |
| VERIFIED | Evidence passed the named verification; the qualifier is mandatory | recovery and audit reports | Named artifact/check | Production Verified unless explicitly stated |
| Snapshot | Immutable recovery evidence for a point in time | recovery guide/scripts | Recovery | Live repository state |
| Handoff | A factual continuation record for the next session | `.project-memory/03_SESSION_HANDOFF.md` | Continuity | Source of truth above live Git/DB |
| Route | A URL path handled by the app | `src/app` and build output | Runtime navigation | Page source count |
| Page Source | One `src/app/**/page.tsx` source unit | route audit scripts/reports | Source inventory | Build route count |
| Build Route | One route printed by the successful Next.js production build | build output | Built runtime surface | Page source only |
| Component | Reusable `.tsx` implementation under `src/components` for current counts | source inventory | Frontend implementation | Route or Capability |
| Member / 회원 | The authenticated person using BIZAITO; Korean display and English code labels may coexist | member standards/source | Identity/UX | Customer CRM record |
| Center / 센터 | Tenant/operating-center domain with its own membership and permissions | Center standards | Tenant authority | Financial qualification |
| Revenue / 수익 | Economic value/revenue policy within its qualified engine or type | revenue standards | Revenue policy | Settlement or transaction execution |
| Settlement / 정산 | Post-transaction allocation/payment obligation domain | payment/settlement architecture | Financial operations | Revenue calculation |
| Transaction / 거래 | Authoritative order/payment/refund/transaction event domain | payment architecture; MASTER 11 | Transaction system | Preview calculation |
| DATA / Data | `DATA` is the product/MASTER label; `data` remains valid in code identifiers and ordinary prose | MASTER 05–06, source identifiers | Product label vs code style | Evidence code `D` |
| Growth / GROWTH ENGINE | Growth is a general outcome/workflow; MASTER 29 is the specific GROWTH ENGINE area | MASTER 29 and growth standards | Qualified product/domain | Every growth-related task becoming a new MASTER area |

## Historical aliases

The following names remain searchable historical work labels. They must be cited as `Global Visual Refactor — Phase N` or `Frontend visual migration historical alias`, never as the current whole-project state.

| Historical alias | Recorded meaning |
|---|---|
| Phase 1 | Design Token / Shared Component visual work |
| Phase 2 | Common Shell visual work |
| Phase 3 | Critical Journey visual work |
| Phase 4 | Remaining Routes visual migration work |

Other uses of `Phase` in DATA, Customer 365, Growth, Payment, Marketplace, or education documents remain valid only inside their named domain roadmap.

## Status writing rules

1. Always qualify completion and verification: `UI`, `Local`, `TEST Remote DB`, `Production`, `manifest`, or the exact check.
2. A proposal file never proves Remote application.
3. A route, page source, Website Sitemap entry, Capability, and MASTER area are different inventory units.
4. Historical labels are preserved, but current handoff and next-action documents use descriptive work-package names.
5. Member/Center/Revenue terms may be bilingual in display/code contexts; only semantic authority conflicts are defects.
