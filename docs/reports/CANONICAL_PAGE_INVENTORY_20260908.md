# Canonical Page Inventory — 2026-09-08

> Canonical Page는 redirect-only alias를 제외한 사용자 화면 source definition이다. Dynamic route는 실제 데이터 인스턴스 수가 아니라 route pattern 1개로 계산한다. Design 판정은 정적 1차 감사이며 rendered 검증 완료를 의미하지 않는다.

## Exact counts

- Page source files: **126**
- Canonical pages: **122**
- Redirect/Alias pages: **4**
- Explicit route handlers: **11**
- Build manifest entries: **142**
- Build generation units: **131 = 126 page sources + 5 framework/metadata routes**

| Classification | Count |
|---|---:|
| PAGE | 55 |
| DYNAMIC_PAGE | 23 |
| AUTH_SYSTEM_PAGE | 8 |
| ADMIN_PAGE | 36 |
| REDIRECT_ALIAS | 4 |

## 119 vs 124

Next build의 124 generation units는 119 page source에 `/_global-error`, `/_not-found`, `/favicon.ico`, `/robots.txt`, `/sitemap.xml` 다섯 항목을 더한 수다. 11 explicit route handlers는 server endpoint이며 이 page-generation 수에 포함되지 않는다.

## Static design audit

- KEEP: **89**
- SIMPLIFY: **30**
- MERGE: **4**
- REMOVE: **0**
- REDESIGN: **3**

## Inventory

| Route | Classification | Dynamic | Design | Source |
|---|---|---:|---|---|
| `/[locale]/center/admin/financial` | ADMIN_PAGE | YES | KEEP | `src/app/[locale]/center/admin/financial/page.tsx` |
| `/[locale]/center/admin/funnels` | ADMIN_PAGE | YES | KEEP | `src/app/[locale]/center/admin/funnels/page.tsx` |
| `/[locale]/center/admin/instructors` | ADMIN_PAGE | YES | KEEP | `src/app/[locale]/center/admin/instructors/page.tsx` |
| `/[locale]/center/admin/members` | ADMIN_PAGE | YES | KEEP | `src/app/[locale]/center/admin/members/page.tsx` |
| `/[locale]/center/admin` | ADMIN_PAGE | YES | KEEP | `src/app/[locale]/center/admin/page.tsx` |
| `/[locale]/center/admin/sales` | ADMIN_PAGE | YES | KEEP | `src/app/[locale]/center/admin/sales/page.tsx` |
| `/[locale]/center/admin/settings` | ADMIN_PAGE | YES | KEEP | `src/app/[locale]/center/admin/settings/page.tsx` |
| `/[locale]/center/admin/settlements` | ADMIN_PAGE | YES | KEEP | `src/app/[locale]/center/admin/settlements/page.tsx` |
| `/[locale]/community/[slug]` | DYNAMIC_PAGE | YES | REDESIGN | `src/app/[locale]/community/[slug]/page.tsx` |
| `/[locale]/community/ask` | DYNAMIC_PAGE | YES | REDESIGN | `src/app/[locale]/community/ask/page.tsx` |
| `/[locale]/community` | DYNAMIC_PAGE | YES | REDESIGN | `src/app/[locale]/community/page.tsx` |
| `/[locale]/help/[slug]` | DYNAMIC_PAGE | YES | KEEP | `src/app/[locale]/help/[slug]/page.tsx` |
| `/[locale]/help` | DYNAMIC_PAGE | YES | KEEP | `src/app/[locale]/help/page.tsx` |
| `/[locale]/news/[slug]` | DYNAMIC_PAGE | YES | SIMPLIFY | `src/app/[locale]/news/[slug]/page.tsx` |
| `/[locale]/news/blog` | DYNAMIC_PAGE | YES | SIMPLIFY | `src/app/[locale]/news/blog/page.tsx` |
| `/[locale]/news` | DYNAMIC_PAGE | YES | SIMPLIFY | `src/app/[locale]/news/page.tsx` |
| `/[locale]/news/write` | DYNAMIC_PAGE | YES | SIMPLIFY | `src/app/[locale]/news/write/page.tsx` |
| `/[locale]/organization/admin` | DYNAMIC_PAGE | YES | KEEP | `src/app/[locale]/organization/admin/page.tsx` |
| `/[locale]/organizations/[slug]` | DYNAMIC_PAGE | YES | KEEP | `src/app/[locale]/organizations/[slug]/page.tsx` |
| `/[locale]/organizations` | DYNAMIC_PAGE | YES | KEEP | `src/app/[locale]/organizations/page.tsx` |
| `/[locale]` | DYNAMIC_PAGE | YES | KEEP | `src/app/[locale]/page.tsx` |
| `/[locale]/qna/[slug]` | DYNAMIC_PAGE | YES | KEEP | `src/app/[locale]/qna/[slug]/page.tsx` |
| `/[locale]/qna/ask` | DYNAMIC_PAGE | YES | KEEP | `src/app/[locale]/qna/ask/page.tsx` |
| `/[locale]/qna` | DYNAMIC_PAGE | YES | KEEP | `src/app/[locale]/qna/page.tsx` |
| `/academy` | PAGE | NO | KEEP | `src/app/academy/page.tsx` |
| `/admin-login-preview` | ADMIN_PAGE | NO | KEEP | `src/app/admin-login-preview/page.tsx` |
| `/admin-preview/ai-workforce` | ADMIN_PAGE | NO | KEEP | `src/app/admin-preview/ai-workforce/page.tsx` |
| `/admin-preview/blog-distribution` | ADMIN_PAGE | NO | KEEP | `src/app/admin-preview/blog-distribution/page.tsx` |
| `/admin-preview/business-os` | ADMIN_PAGE | NO | KEEP | `src/app/admin-preview/business-os/page.tsx` |
| `/admin-preview/campaigns` | ADMIN_PAGE | NO | KEEP | `src/app/admin-preview/campaigns/page.tsx` |
| `/admin-preview/centers` | ADMIN_PAGE | NO | KEEP | `src/app/admin-preview/centers/page.tsx` |
| `/admin-preview/content-distribution` | ADMIN_PAGE | NO | KEEP | `src/app/admin-preview/content-distribution/page.tsx` |
| `/admin-preview/due-diligence` | ADMIN_PAGE | NO | KEEP | `src/app/admin-preview/due-diligence/page.tsx` |
| `/admin-preview/editorial-integrity` | ADMIN_PAGE | NO | KEEP | `src/app/admin-preview/editorial-integrity/page.tsx` |
| `/admin-preview/external-traffic` | ADMIN_PAGE | NO | KEEP | `src/app/admin-preview/external-traffic/page.tsx` |
| `/admin-preview/global-content` | ADMIN_PAGE | NO | KEEP | `src/app/admin-preview/global-content/page.tsx` |
| `/admin-preview/global-distribution` | ADMIN_PAGE | NO | KEEP | `src/app/admin-preview/global-distribution/page.tsx` |
| `/admin-preview/growth-analytics` | ADMIN_PAGE | NO | KEEP | `src/app/admin-preview/growth-analytics/page.tsx` |
| `/admin-preview/growth-benchmarks` | ADMIN_PAGE | NO | KEEP | `src/app/admin-preview/growth-benchmarks/page.tsx` |
| `/admin-preview/growth-funnels` | ADMIN_PAGE | NO | KEEP | `src/app/admin-preview/growth-funnels/page.tsx` |
| `/admin-preview/marketplace-revenue` | ADMIN_PAGE | NO | KEEP | `src/app/admin-preview/marketplace-revenue/page.tsx` |
| `/admin-preview/news-genesis` | ADMIN_PAGE | NO | KEEP | `src/app/admin-preview/news-genesis/page.tsx` |
| `/admin-preview/news-moderation` | ADMIN_PAGE | NO | KEEP | `src/app/admin-preview/news-moderation/page.tsx` |
| `/admin-preview/news-operations` | ADMIN_PAGE | NO | KEEP | `src/app/admin-preview/news-operations/page.tsx` |
| `/admin-preview` | ADMIN_PAGE | NO | KEEP | `src/app/admin-preview/page.tsx` |
| `/admin-preview/reporter-ai-writing` | ADMIN_PAGE | NO | KEEP | `src/app/admin-preview/reporter-ai-writing/page.tsx` |
| `/admin-preview/reporter-rewards` | ADMIN_PAGE | NO | KEEP | `src/app/admin-preview/reporter-rewards/page.tsx` |
| `/admin-preview/revenue-calculator` | ADMIN_PAGE | NO | KEEP | `src/app/admin-preview/revenue-calculator/page.tsx` |
| `/admin-preview/tracking-audience` | ADMIN_PAGE | NO | KEEP | `src/app/admin-preview/tracking-audience/page.tsx` |
| `/admin-preview/unified-workspace` | ADMIN_PAGE | NO | KEEP | `src/app/admin-preview/unified-workspace/page.tsx` |
| `/admin/campaigns` | ADMIN_PAGE | NO | KEEP | `src/app/admin/campaigns/page.tsx` |
| `/admin/news` | ADMIN_PAGE | NO | SIMPLIFY | `src/app/admin/news/page.tsx` |
| `/admin` | ADMIN_PAGE | NO | KEEP | `src/app/admin/page.tsx` |
| `/ai-sales` | PAGE | NO | KEEP | `src/app/ai-sales/page.tsx` |
| `/auth/error` | AUTH_SYSTEM_PAGE | NO | KEEP | `src/app/auth/error/page.tsx` |
| `/auth/find-id` | AUTH_SYSTEM_PAGE | NO | KEEP | `src/app/auth/find-id/page.tsx` |
| `/auth/forgot-password` | AUTH_SYSTEM_PAGE | NO | KEEP | `src/app/auth/forgot-password/page.tsx` |
| `/auth/reset-password` | AUTH_SYSTEM_PAGE | NO | KEEP | `src/app/auth/reset-password/page.tsx` |
| `/brain` | PAGE | NO | KEEP | `src/app/brain/page.tsx` |
| `/business/network` | PAGE | NO | KEEP | `src/app/business/network/page.tsx` |
| `/business` | PAGE | NO | KEEP | `src/app/business/page.tsx` |
| `/business/web3/nft` | PAGE | NO | KEEP | `src/app/business/web3/nft/page.tsx` |
| `/business/web3` | PAGE | NO | KEEP | `src/app/business/web3/page.tsx` |
| `/center-preview/admin/financial` | PAGE | NO | KEEP | `src/app/center-preview/admin/financial/page.tsx` |
| `/center-preview/admin/funnels` | PAGE | NO | KEEP | `src/app/center-preview/admin/funnels/page.tsx` |
| `/center-preview/admin/instructors` | PAGE | NO | KEEP | `src/app/center-preview/admin/instructors/page.tsx` |
| `/center-preview/admin/members` | PAGE | NO | KEEP | `src/app/center-preview/admin/members/page.tsx` |
| `/center-preview/admin` | PAGE | NO | KEEP | `src/app/center-preview/admin/page.tsx` |
| `/center-preview/admin/sales` | PAGE | NO | KEEP | `src/app/center-preview/admin/sales/page.tsx` |
| `/center-preview/admin/settings` | PAGE | NO | KEEP | `src/app/center-preview/admin/settings/page.tsx` |
| `/center-preview/admin/settlements` | PAGE | NO | KEEP | `src/app/center-preview/admin/settlements/page.tsx` |
| `/center-preview/financial` | PAGE | NO | KEEP | `src/app/center-preview/financial/page.tsx` |
| `/center-preview` | PAGE | NO | KEEP | `src/app/center-preview/page.tsx` |
| `/center-preview/representative` | PAGE | NO | KEEP | `src/app/center-preview/representative/page.tsx` |
| `/challenge-preview/[type]` | DYNAMIC_PAGE | YES | KEEP | `src/app/challenge-preview/[type]/page.tsx` |
| `/community` | REDIRECT_ALIAS | NO | MERGE | `src/app/community/page.tsx` |
| `/customer-maker` | PAGE | NO | KEEP | `src/app/customer-maker/page.tsx` |
| `/data/[slug]` | DYNAMIC_PAGE | YES | KEEP | `src/app/data/[slug]/page.tsx` |
| `/data` | PAGE | NO | KEEP | `src/app/data/page.tsx` |
| `/deals/[id]` | DYNAMIC_PAGE | YES | KEEP | `src/app/deals/[id]/page.tsx` |
| `/deals` | PAGE | NO | KEEP | `src/app/deals/page.tsx` |
| `/help` | REDIRECT_ALIAS | NO | MERGE | `src/app/help/page.tsx` |
| `/join/[code]` | AUTH_SYSTEM_PAGE | YES | KEEP | `src/app/join/[code]/page.tsx` |
| `/legal` | PAGE | NO | KEEP | `src/app/legal/page.tsx` |
| `/login` | AUTH_SYSTEM_PAGE | NO | KEEP | `src/app/login/page.tsx` |
| `/market-maker` | PAGE | NO | KEEP | `src/app/market-maker/page.tsx` |
| `/market` | PAGE | NO | SIMPLIFY | `src/app/market/page.tsx` |
| `/member-preview` | PAGE | NO | KEEP | `src/app/member-preview/page.tsx` |
| `/my/account` | PAGE | NO | SIMPLIFY | `src/app/my/account/page.tsx` |
| `/my/automation` | PAGE | NO | SIMPLIFY | `src/app/my/automation/page.tsx` |
| `/my/business` | PAGE | NO | SIMPLIFY | `src/app/my/business/page.tsx` |
| `/my/calendar/events/[activityId]` | DYNAMIC_PAGE | YES | SIMPLIFY | `src/app/my/calendar/events/[activityId]/page.tsx` |
| `/my/communication` | PAGE | NO | SIMPLIFY | `src/app/my/communication/page.tsx` |
| `/my/consents` | PAGE | NO | SIMPLIFY | `src/app/my/consents/page.tsx` |
| `/my/content` | PAGE | NO | SIMPLIFY | `src/app/my/content/page.tsx` |
| `/my/credits` | PAGE | NO | SIMPLIFY | `src/app/my/credits/page.tsx` |
| `/my/customers/[id]` | DYNAMIC_PAGE | YES | SIMPLIFY | `src/app/my/customers/[id]/page.tsx` |
| `/my/customers/new` | PAGE | NO | SIMPLIFY | `src/app/my/customers/new/page.tsx` |
| `/my/customers` | PAGE | NO | SIMPLIFY | `src/app/my/customers/page.tsx` |
| `/my/data` | PAGE | NO | SIMPLIFY | `src/app/my/data/page.tsx` |
| `/my/distribution` | PAGE | NO | SIMPLIFY | `src/app/my/distribution/page.tsx` |
| `/my/marketing` | PAGE | NO | SIMPLIFY | `src/app/my/marketing/page.tsx` |
| `/my/notifications` | PAGE | NO | SIMPLIFY | `src/app/my/notifications/page.tsx` |
| `/my` | PAGE | NO | SIMPLIFY | `src/app/my/page.tsx` |
| `/my/profile` | PAGE | NO | SIMPLIFY | `src/app/my/profile/page.tsx` |
| `/my/referrals` | PAGE | NO | SIMPLIFY | `src/app/my/referrals/page.tsx` |
| `/my/reporter-rewards` | PAGE | NO | SIMPLIFY | `src/app/my/reporter-rewards/page.tsx` |
| `/my/reporter` | PAGE | NO | SIMPLIFY | `src/app/my/reporter/page.tsx` |
| `/my/settings` | PAGE | NO | SIMPLIFY | `src/app/my/settings/page.tsx` |
| `/my/shorts` | PAGE | NO | SIMPLIFY | `src/app/my/shorts/page.tsx` |
| `/news/[slug]` | DYNAMIC_PAGE | YES | SIMPLIFY | `src/app/news/[slug]/page.tsx` |
| `/news` | PAGE | NO | SIMPLIFY | `src/app/news/page.tsx` |
| `/opportunity-maker` | PAGE | NO | KEEP | `src/app/opportunity-maker/page.tsx` |
| `/organizations` | REDIRECT_ALIAS | NO | MERGE | `src/app/organizations/page.tsx` |
| `/p/[username]` | DYNAMIC_PAGE | YES | KEEP | `src/app/p/[username]/page.tsx` |
| `/` | PAGE | NO | KEEP | `src/app/page.tsx` |
| `/physical-ai` | PAGE | NO | KEEP | `src/app/physical-ai/page.tsx` |
| `/pricing` | PAGE | NO | KEEP | `src/app/pricing/page.tsx` |
| `/pro` | PAGE | NO | KEEP | `src/app/pro/page.tsx` |
| `/professional/live-consulting` | PAGE | NO | KEEP | `src/app/professional/live-consulting/page.tsx` |
| `/projects` | PAGE | NO | KEEP | `src/app/projects/page.tsx` |
| `/qna` | REDIRECT_ALIAS | NO | MERGE | `src/app/qna/page.tsx` |
| `/search` | PAGE | NO | KEEP | `src/app/search/page.tsx` |
| `/signup/consent` | AUTH_SYSTEM_PAGE | NO | KEEP | `src/app/signup/consent/page.tsx` |
| `/signup` | AUTH_SYSTEM_PAGE | NO | KEEP | `src/app/signup/page.tsx` |
| `/tools` | PAGE | NO | KEEP | `src/app/tools/page.tsx` |
