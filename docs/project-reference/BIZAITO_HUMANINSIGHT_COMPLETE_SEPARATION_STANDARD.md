# BIZAITO × HUMANINSIGHT Complete Separation Standard

Status: `APPROVED`

## Canonical boundary

| Boundary | BIZAITO | HUMANINSIGHT |
| --- | --- | --- |
| Product | AI Business Platform | Human OS / Human Intelligence Platform |
| Product relationship | Independent business | Independent business; never a BIZAITO module |
| Repository / deployment / environment / secrets / CI | BIZAITO-owned boundary | Separate boundary required |
| Database | BIZAITO database only | Separate database required; schema-only separation is insufficient by default |
| Identity | BIZAITO account | Separate account; no automatic merge |
| Data | Business/Customer 365 purpose boundary | Human profile, assessment, matching and relationship insight boundary |
| Revenue / cost / KPI / settlement | BIZAITO ledger only | Independent ledger required |
| IP / Data Room / exit asset | BIZAITO-only inventory | Independent inventory and Data Room required |

Default integration: `NONE`.

## Prohibited coupling

- HumanInsight를 BIZAITO Navigation, Capability Registry, Product Track, MVP progress or default membership에 포함하지 않는다.
- HumanInsight profile, matching, assessment or inferred personal traits를 Customer 365, CRM, marketing audience or lead scoring에 자동 수집·결합·enrichment하지 않는다.
- BIZAITO account와 HumanInsight account를 자동 병합하지 않는다.
- HumanInsight code, prompts, models, datasets, content or revenue를 BIZAITO asset/revenue로 표시하지 않는다.
- BIZAITO Data Room과 HumanInsight Data Room을 합치지 않는다.

## Optional future integration gate

Future cross-sell is a user-directed referral, not data sharing. Any API/federation requires: `USER CONSENT → EXPLICIT PURPOSE → MINIMUM DATA → VERSIONED API CONTRACT → ACCESS CONTROL → AUDIT → REVOCATION/DELETION`.

Shared generic infrastructure or public technical libraries require explicit logical owner, tenant/data boundary, access control, billing attribution, dependency/license, exit plan and transferability evidence. Core data and secrets remain separate.

## Progress and exit rule

HumanInsight development, defects, users, revenue and milestones do not increase or reduce BIZAITO Master Project progress. A BIZAITO transaction, investment or exit package excludes HumanInsight IP, code, data and contracts unless a separately executed legal agreement explicitly includes identified assets.

## Safety

This standard documents product architecture; it does not establish legal ownership. External account, repository, database, contract, revenue or Production facts require independent evidence.
