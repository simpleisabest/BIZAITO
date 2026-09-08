# BIZAITO NFT / Digital Ownership Standard

## 위치

`BIZAITO → WEB3 BUSINESS → NFT / DIGITAL OWNERSHIP`

NFT를 Top-Level Navigation으로 만들지 않는다. Question, AI Command, Search와 사용자가 명시적으로 펼친 Smart Launcher 전체 기능에서 발견한다.

## 기존 Capability 재사용

- NEWS → `news`
- BLOG → `blog`
- Creator → `expert`
- Education → `academy`
- Marketing → `marketing`
- DATA → `data`
- Website → `site_preview`
- Project Work → `projects`
- Marketplace Discovery → `market`

별도 News, Blog, Creator Identity, LMS, DATA Engine, Site Factory, Project 또는 Market Source of Truth를 만들지 않는다.

## Information / Business scope

프로젝트·Collection 공개 정보, Creator Profile, News, Blog, Research, Education, Analytics, Community, Marketing과 Marketplace Discovery를 저위험 시작점으로 제공한다. 실제 Collection·시장 DATA가 연결되기 전에는 Sample이나 성과처럼 표시하지 않는다.

DATA Provenance는 `FACT / DERIVED / INFERRED / RECOMMENDED`를 유지한다. Wallet identity, CRM Customer와 Member identity를 자동 동일시하지 않는다.

## Secure Web3 gate

Wallet Connection, Mint, Smart Contract Deployment, Buy/Sell, On-chain Transaction, Asset/Token Transfer는 `ISOLATED / DEFERRED`다. Security, Legal/Regulatory, Chain, Wallet, Smart Contract Review, Transaction Authorization, Audit와 명시적 승인 전에는 실행하지 않는다.

`NO CUSTODY BY DEFAULT`: 별도 고위험 Architecture Review 없이 BIZAITO가 Private Key를 보관하지 않는다.

## Revenue boundary

`CONTENT_REVENUE_V1`을 유지한다. 분배 대상은 `CONTENT_SALE`, `EDUCATION_FEE`, `MARKETPLACE_TRANSACTION` 세 종류이며 NFT라는 이유로 새 Revenue Split을 만들지 않는다. Subscription은 분배 대상이 아니다.

## 현재 구현

Local Frontend Preview와 Capability routing만 구현했다. Wallet, Mint, Contract, Transaction, Transfer, Remote DB와 Production은 변경하지 않았다.
