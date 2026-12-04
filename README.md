# BIZAITO

**AI 전문 채널이자 SaaS 마켓.** AI 뉴스로 유입을 만들고, 전문가가 SaaS를 등록하면 AI가 상세페이지를
만들어 판매로 이어집니다.

- 일반 회원: AI 뉴스·SaaS 비교 → 회원가입 → 구매·의뢰 (`/signup`, `/market`)
- 전문가·셀러: SaaS 등록 → AI 상세페이지 초안 → 검토·공개 → 판매·정산 (`/seller`)

## 서비스 맵

| 경로 | 역할 |
|---|---|
| `/` | 2-트랙 진입(회원·셀러), 스토어·뉴스·교육 미리보기 |
| `/market` | SaaS 마켓 카탈로그 |
| `/seller` | SaaS 입점 안내·사전 신청 |
| `/news` | 전 세계 AI 뉴스 + SaaS 소개·비교 (레이더 파이프라인) |
| `/tools` | AI 도구 디렉터리 (공식 URL·가격 유형·제공 기업) |
| `/academy` | 클라우드템 · AI 바이브 코딩 중심 교육 |
| `/pro` | AI 전문가 등록·검증·매칭 |
| `/projects` | 프로젝트 의뢰 |
| `/contact` | 상담 채널·사업자 정보 |
| `/legal` | 사업자 정보와 약관·정책 초안 |

## 개발

```bash
pnpm install
pnpm dev          # http://localhost:3000
pnpm check:type   # tsc --noEmit
pnpm check:lint   # eslint
pnpm check:build  # next build
pnpm check        # 위 세 가지 + git diff --check
```

- 프레임워크: Next.js App Router · React 19 · TypeScript · Tailwind CSS 4
- 백엔드: Supabase (Auth · PostgreSQL · RLS · Storage)
- 배포: Vercel

## 문서

- `PROJECT_PLAN.md` — 기능 범위와 데이터·권한 설계의 기준
- `docs/project-reference/MASTER_PRODUCT_VISION.md` — 장기 Product Vision
- `docs/project-reference/PLATFORM_POSITIONING_2026.md` — 2026-12-05 포지셔닝과 구현 현황·로드맵
- `docs/project-reference/PAYMENT_TRANSACTION_ARCHITECTURE.md` — 결제·정산 아키텍처
- `docs/legal/` — 약관·개인정보 처리 초안 (법률 검토 전)

## 사업자 정보

- 상호 비자이토(BIZAITO) · 대표 유광호
- 사업자등록번호 496-11-03655 · 통신판매업 신고 제2026-서울강서-3402호
- 사업장 주소 서울특별시 강서구 금낭화로23길 25, 604-403
- 상담 010-8040-7997 · simpleisabest@gmail.com · http://pf.kakao.com/_TxhpeX
- 값은 `src/config/company.ts`에서 한 번만 관리합니다.
