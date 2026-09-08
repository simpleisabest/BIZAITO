# Global Click Audit — 20260908_2222 KST

> Static AST evidence plus expanded declarative navigation. Runtime provider execution was not attempted.

## Totals

- Actions: **488**
- CONNECTED: **332**
- MOCK: **46**
- COMING: **110**
- BROKEN: **0**
- MISSING: **0**
- UNKNOWN: **0**

## Matrix

| Page | Element | Label | Action | Target | Handler | API/Contract | Current | Expected | Risk | Recommended fix |
|---|---|---|---|---|---|---|---|---|---|---|
| `/[locale]/community/[slug]` | PAGE/LINK/CTA | dynamic label | LINK/CTA | ``/${locale}/community`` | ``/${locale}/community`` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/[locale]/community/[slug]` | PAGE/LINK/CTA | dynamic label | LINK/CTA | ``/${locale}/help/${item.relatedHelp}`` | ``/${locale}/help/${item.relatedHelp}`` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/[locale]/community/[slug]` | PAGE/LINK/CTA | dynamic label | LINK/CTA | ``/${locale}/qna/${item.relatedQna}`` | ``/${locale}/qna/${item.relatedQna}`` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/[locale]/community/[slug]` | PAGE/LINK/CTA | dynamic label | LINK/CTA | ``/${locale}/news/${item.relatedNews}`` | ``/${locale}/news/${item.relatedNews}`` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/[locale]/community/[slug]` | PAGE/LINK/CTA | dynamic label | LINK/CTA | `/#seller-os` | `/#seller-os` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/[locale]/community/ask` | PAGE/LINK/CTA | dynamic label | LINK/CTA | ``/${locale}/community`` | ``/${locale}/community`` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/[locale]/help/[slug]` | PAGE/LINK/CTA | dynamic label | LINK/CTA | ``/${locale}/help`` | ``/${locale}/help`` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/[locale]/help/[slug]` | PAGE/LINK/CTA | dynamic label | LINK/CTA | ``/${locale}/help`` | ``/${locale}/help`` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/[locale]/help/[slug]` | PAGE/LINK/CTA | dynamic label | LINK/CTA | `/legal` | `/legal` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/[locale]/help/[slug]` | PAGE/LINK/CTA | dynamic label | LINK/CTA | `safeReturn` | `safeReturn` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/[locale]/help` | PAGE/LINK/CTA | dynamic label | LINK/CTA | ``/${locale}/help`` | ``/${locale}/help`` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/[locale]/help` | PAGE/LINK/CTA | dynamic label | LINK/CTA | ``/${locale}/qna`` | ``/${locale}/qna`` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/[locale]/news/[slug]` | PAGE/LINK/CTA | dynamic label | LINK/CTA | ``/${locale}/news`` | ``/${locale}/news`` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/[locale]/news/[slug]` | PAGE/LINK/CTA | dynamic label | LINK/CTA | ``/${locale}/news`` | ``/${locale}/news`` | UNMAPPED/LOCAL | MOCK | MOCK | MEDIUM | No immediate static fix |
| `/[locale]/organizations/[slug]` | PAGE/LINK/CTA | dynamic label | LINK/CTA | `/join/ORG-DEMO0001` | `/join/ORG-DEMO0001` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `/[locale]/qna/[slug]` | PAGE/LINK/CTA | dynamic label | LINK/CTA | ``/${locale}/qna`` | ``/${locale}/qna`` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/[locale]/qna/[slug]` | PAGE/LINK/CTA | dynamic label | LINK/CTA | ``/${locale}/help/${item.relatedHelp}`` | ``/${locale}/help/${item.relatedHelp}`` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/[locale]/qna/ask` | PAGE/LINK/CTA | dynamic label | LINK/CTA | ``/${locale}/qna`` | ``/${locale}/qna`` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/[locale]/qna` | PAGE/LINK/CTA | dynamic label | LINK/CTA | ``/${locale}/qna/ask`` | ``/${locale}/qna/ask`` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/admin-login-preview` | PAGE/BUTTON | setMessage("Passkey/WebAuthn 연결 전 Preview입니다.")} className="flex min-h-12 w-full items-center justif | BUTTON | `() => setMessage("Passkey/WebAuthn 연결 전 Preview입니다.")` | `() => setMessage("Passkey/WebAuthn 연결 전 Preview입니다.")` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `/admin-login-preview` | PAGE/ACTION | } className="space-y-4" > | ACTION | `—` | `NONE` | UNMAPPED/LOCAL | MOCK | MOCK | MEDIUM | No immediate static fix |
| `/admin-login-preview` | PAGE/BUTTON | setShowPassword((value) => !value)} aria-label= className="absolute inset-y-0 right-0 min-w-14 px-3  | BUTTON | `() => setShowPassword((value) => !value)` | `() => setShowPassword((value) => !value)` | UNMAPPED/LOCAL | MOCK | MOCK | MEDIUM | No immediate static fix |
| `/admin-login-preview` | FORM/FORM SUBMIT | dynamic label | FORM SUBMIT | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/admin-preview/blog-distribution` | PAGE/BUTTON | dynamic label | BUTTON | `—` | `NONE` | UNMAPPED/LOCAL | MOCK | MOCK | MEDIUM | No immediate static fix |
| `/admin-preview/blog-distribution` | PAGE/BUTTON | dynamic label | BUTTON | `—` | `NONE` | UNMAPPED/LOCAL | MOCK | MOCK | MEDIUM | No immediate static fix |
| `/admin-preview/centers` | PAGE/BUTTON | dynamic label | BUTTON | `—` | `NONE` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `/admin-preview/centers` | PAGE/BUTTON | dynamic label | BUTTON | `—` | `NONE` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `/admin-preview/centers` | PAGE/BUTTON | dynamic label | BUTTON | `—` | `NONE` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `/admin-preview/due-diligence` | PAGE/LINK/CTA | dynamic label | LINK/CTA | `/admin-preview` | `/admin-preview` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `/admin-preview/marketplace-revenue` | PAGE/BUTTON | dynamic label | BUTTON | `—` | `NONE` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `/admin-preview` | PAGE/LINK/CTA | dynamic label | LINK/CTA | `/admin-preview/business-os` | `/admin-preview/business-os` | UNMAPPED/LOCAL | MOCK | MOCK | MEDIUM | No immediate static fix |
| `/admin-preview/reporter-ai-writing` | PAGE/BUTTON | setSuggestion(generateMockSuggestion(input,a.key))} className="min-h-11 rounded-xl border border-whi | BUTTON | `()=>setSuggestion(generateMockSuggestion(input,a.key))` | `()=>setSuggestion(generateMockSuggestion(input,a.key))` | UNMAPPED/LOCAL | MOCK | MOCK | MEDIUM | No immediate static fix |
| `/admin-preview/reporter-ai-writing` | PAGE/BUTTON | dynamic label | BUTTON | `—` | `NONE` | UNMAPPED/LOCAL | MOCK | MOCK | MEDIUM | No immediate static fix |
| `/admin-preview/reporter-ai-writing` | PAGE/BUTTON | dynamic label | BUTTON | `—` | `NONE` | UNMAPPED/LOCAL | MOCK | MOCK | MEDIUM | No immediate static fix |
| `/admin-preview/revenue-calculator` | PAGE/LINK/CTA | dynamic label | LINK/CTA | `/admin-preview` | `/admin-preview` | UNMAPPED/LOCAL | MOCK | MOCK | MEDIUM | No immediate static fix |
| `/admin-preview/unified-workspace` | PAGE/LINK/CTA | dynamic label | LINK/CTA | `/center-preview/admin` | `/center-preview/admin` | UNMAPPED/LOCAL | MOCK | MOCK | MEDIUM | No immediate static fix |
| `/admin-preview/unified-workspace` | PAGE/LINK/CTA | dynamic label | LINK/CTA | `/login?next=/my` | `/login?next=/my` | UNMAPPED/LOCAL | MOCK | MOCK | MEDIUM | No immediate static fix |
| `/admin/campaigns` | PAGE/BUTTON | dynamic label | BUTTON | `—` | `NONE` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `/admin/campaigns` | PAGE/BUTTON | dynamic label | BUTTON | `—` | `NONE` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `/admin/campaigns` | PAGE/BUTTON | dynamic label | BUTTON | `—` | `NONE` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `/admin/campaigns` | PAGE/BUTTON | dynamic label | BUTTON | `—` | `NONE` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `/auth/error` | PAGE/LINK/CTA | dynamic label | LINK/CTA | `/login` | `/login` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/auth/error` | PAGE/LINK/CTA | dynamic label | LINK/CTA | `/ko/help/login-troubleshooting?from=/auth/error` | `/ko/help/login-troubleshooting?from=/auth/error` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/auth/error` | PAGE/LINK/CTA | dynamic label | LINK/CTA | `/` | `/` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/auth/find-id` | PAGE/LINK/CTA | dynamic label | LINK/CTA | `/login` | `/login` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/auth/find-id` | PAGE/LINK/CTA | dynamic label | LINK/CTA | `/auth/forgot-password` | `/auth/forgot-password` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/auth/reset-password` | PAGE/LINK/CTA | dynamic label | LINK/CTA | `/auth/forgot-password` | `/auth/forgot-password` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/auth/reset-password` | PAGE/LINK/CTA | dynamic label | LINK/CTA | `/login` | `/login` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/business` | PAGE/LINK/CTA | dynamic label | LINK/CTA | `step.href` | `step.href` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/business` | PAGE/LINK/CTA | dynamic label | LINK/CTA | `/help` | `/help` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/center-preview` | PAGE/BUTTON | dynamic label | BUTTON | `—` | `NONE` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `/center-preview` | PAGE/LINK/CTA | BIZAITO 센터 홈 | LINK/CTA | `/center-preview` | `/center-preview` | UNMAPPED/LOCAL | MOCK | MOCK | MEDIUM | No immediate static fix |
| `/center-preview` | PAGE/BUTTON | 알림센터 | BUTTON | `—` | `NONE` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `/center-preview` | PAGE/BUTTON | dynamic label | BUTTON | `—` | `NONE` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `/center-preview` | PAGE/BUTTON | dynamic label | BUTTON | `—` | `NONE` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `/center-preview` | PAGE/BUTTON | dynamic label | BUTTON | `—` | `NONE` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `/center-preview` | PAGE/BUTTON | dynamic label | BUTTON | `—` | `NONE` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `/challenge-preview/[type]` | PAGE/LINK/CTA | dynamic label | LINK/CTA | `/` | `/` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `/challenge-preview/[type]` | PAGE/LINK/CTA | dynamic label | LINK/CTA | `/` | `/` | UNMAPPED/LOCAL | MOCK | MOCK | MEDIUM | No immediate static fix |
| `/data/[slug]` | PAGE/LINK/CTA | dynamic label | LINK/CTA | `/data` | `/data` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/data` | FORM/FORM SUBMIT | dynamic label | FORM SUBMIT | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/legal` | PAGE/LINK/CTA | dynamic label | LINK/CTA | ``#${section.id}`` | ``#${section.id}`` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/login` | PAGE/LINK/CTA | dynamic label | LINK/CTA | `nextPath === "/" ? "/signup" : `/signup?next=${encodeURIComponent(nextPath)}`` | `nextPath === "/" ? "/signup" : `/signup?next=${encodeURIComponent(nextPath)}`` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/market` | PAGE/LINK/CTA | dynamic label | LINK/CTA | `role.href` | `role.href` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/market` | PAGE/BUTTON | dynamic label | BUTTON | `—` | `NONE` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `/market` | PAGE/LINK/CTA | dynamic label | LINK/CTA | ``/help?query=${encodeURIComponent(label)}`` | ``/help?query=${encodeURIComponent(label)}`` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/market` | PAGE/LINK/CTA | dynamic label | LINK/CTA | `/help` | `/help` | UNMAPPED/LOCAL | MOCK | MOCK | MEDIUM | No immediate static fix |
| `/market` | PAGE/LINK/CTA | dynamic label | LINK/CTA | `/ko/qna` | `/ko/qna` | UNMAPPED/LOCAL | MOCK | MOCK | MEDIUM | No immediate static fix |
| `/my/calendar/events/[activityId]` | PAGE/LINK/CTA | dynamic label | LINK/CTA | `mapping.html_link` | `mapping.html_link` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/my/calendar/events/[activityId]` | PAGE/ACTION | dynamic label | ACTION | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/my/calendar/events/[activityId]` | FORM/FORM SUBMIT | dynamic label | FORM SUBMIT | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/my/calendar/events/[activityId]` | PAGE/LINK/CTA | dynamic label | LINK/CTA | ``/my/customers/${activity.customer_id}`` | ``/my/customers/${activity.customer_id}`` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/my/calendar/events/[activityId]` | PAGE/ACTION | dynamic label | ACTION | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/my/calendar/events/[activityId]` | FORM/FORM SUBMIT | dynamic label | FORM SUBMIT | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/my/communication` | PAGE/ACTION | dynamic label | ACTION | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/my/communication` | FORM/FORM SUBMIT | dynamic label | FORM SUBMIT | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/my/communication` | PAGE/ACTION | dynamic label | ACTION | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/my/communication` | PAGE/ACTION | dynamic label | ACTION | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/my/communication` | PAGE/ACTION | dynamic label | ACTION | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/my/communication` | FORM/FORM SUBMIT | dynamic label | FORM SUBMIT | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/my/communication` | PAGE/ACTION | dynamic label | ACTION | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/my/communication` | PAGE/ACTION | dynamic label | ACTION | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/my/communication` | PAGE/ACTION | dynamic label | ACTION | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/my/communication` | PAGE/ACTION | dynamic label | ACTION | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/my/communication` | PAGE/ACTION | dynamic label | ACTION | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/my/communication` | PAGE/ACTION | dynamic label | ACTION | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/my/communication` | FORM/FORM SUBMIT | dynamic label | FORM SUBMIT | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/my/consents` | FORM/FORM SUBMIT | dynamic label | FORM SUBMIT | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/my/customers` | PAGE/LINK/CTA | dynamic label | LINK/CTA | `key ? `/my/customers?filter=${key}` : "/my/customers"` | `key ? `/my/customers?filter=${key}` : "/my/customers"` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/my/customers` | PAGE/LINK/CTA | dynamic label | LINK/CTA | `/my/customers/new` | `/my/customers/new` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/my/customers` | PAGE/LINK/CTA | dynamic label | LINK/CTA | `/my` | `/my` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/my/customers` | PAGE/LINK/CTA | dynamic label | LINK/CTA | ``/my/customers/${customer.customer_id}`` | ``/my/customers/${customer.customer_id}`` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/my/customers` | PAGE/LINK/CTA | dynamic label | LINK/CTA | `/my/customers/new` | `/my/customers/new` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/my/distribution` | PAGE/LINK/CTA | dynamic label | LINK/CTA | `/my/content` | `/my/content` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `/my/distribution` | PAGE/LINK/CTA | dynamic label | LINK/CTA | `/my/marketing` | `/my/marketing` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `/my/distribution` | PAGE/LINK/CTA | dynamic label | LINK/CTA | `/help` | `/help` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `/my/distribution` | PAGE/BUTTON | dynamic label | BUTTON | `—` | `NONE` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `/my` | PAGE/BUTTON | dynamic label | BUTTON | `reset` | `reset` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/my/marketing` | PAGE/LINK/CTA | dynamic label | LINK/CTA | `/my/customers` | `/my/customers` | UNMAPPED/LOCAL | MOCK | MOCK | MEDIUM | No immediate static fix |
| `/my/notifications` | PAGE/LINK/CTA | dynamic label | LINK/CTA | `item.deep_link` | `item.deep_link` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/my/profile` | FORM/FORM SUBMIT | dynamic label | FORM SUBMIT | `—` | `NONE` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `/my/profile` | FORM/FORM SUBMIT | dynamic label | FORM SUBMIT | `—` | `NONE` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `/my/profile` | FORM/FORM SUBMIT | dynamic label | FORM SUBMIT | `—` | `NONE` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `/my/settings` | PAGE/LINK/CTA | dynamic label | LINK/CTA | `/my/profile` | `/my/profile` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/my/settings` | PAGE/LINK/CTA | dynamic label | LINK/CTA | `/my/consents` | `/my/consents` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/news/[slug]` | PAGE/LINK/CTA | dynamic label | LINK/CTA | `/news` | `/news` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/news/[slug]` | PAGE/LINK/CTA | dynamic label | LINK/CTA | `/news` | `/news` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/p/[username]` | PAGE/LINK/CTA | dynamic label | LINK/CTA | `https://www.bizaito.com` | `https://www.bizaito.com` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/search` | PAGE/LINK/CTA | dynamic label | LINK/CTA | `item.url` | `item.url` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/search` | PAGE/LINK/CTA | dynamic label | LINK/CTA | `searchUrl(query)` | `searchUrl(query)` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/search` | PAGE/LINK/CTA | dynamic label | LINK/CTA | `searchUrl(query, category)` | `searchUrl(query, category)` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/search` | PAGE/LINK/CTA | dynamic label | LINK/CTA | `/tools` | `/tools` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/search` | PAGE/LINK/CTA | dynamic label | LINK/CTA | `/pro` | `/pro` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `/signup` | PAGE/LINK/CTA | dynamic label | LINK/CTA | `nextPath === "/" ? "/login" : `/login?next=${encodeURIComponent(nextPath)}`` | `nextPath === "/" ? "/login" : `/login?next=${encodeURIComponent(nextPath)}`` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | dynamic label | BUTTON | `—` | `NONE` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `/admin/campaigns` | `/admin/campaigns` | UNMAPPED/LOCAL | MOCK | MOCK | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | dynamic label | BUTTON | `—` | `NONE` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | dynamic label | BUTTON | `—` | `NONE` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | dynamic label | BUTTON | `—` | `NONE` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | dynamic label | BUTTON | `—` | `NONE` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | HEADER/DRAWER | 관리자 메뉴 열기 | DRAWER | `onOpenMobile` | `onOpenMobile` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | HEADER/BUTTON | setPaletteOpen(true)} className="hidden min-h-11 w-56 items-center gap-2 rounded-xl border border-ne | BUTTON | `() => setPaletteOpen(true)` | `() => setPaletteOpen(true)` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | HEADER/BUTTON | dynamic label | BUTTON | `—` | `NONE` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | HEADER/BUTTON | 알림 기능 연결 안 됨 | BUTTON | `—` | `NONE` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | HEADER/BUTTON | setPaletteOpen(false)} className="text-xs text-slate-500"> | BUTTON | `() => setPaletteOpen(false)` | `() => setPaletteOpen(false)` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | HEADER/LINK/CTA | setPaletteOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-30 | LINK/CTA | `routeBase === "/admin" ? item.href : item.href.replace(/^\/admin/, routeBase)` | `routeBase === "/admin" ? item.href : item.href.replace(/^\/admin/, routeBase)` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | dynamic label | BUTTON | `—` | `NONE` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | dynamic label | BUTTON | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | dynamic label | BUTTON | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | dynamic label | BUTTON | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `#admin-main` | `#admin-main` | UNMAPPED/LOCAL | MOCK | MOCK | MEDIUM | No immediate static fix |
| `SHARED` | SIDEBAR/DRAWER | 관리자 메뉴 닫기 | DRAWER | `onCloseMobile` | `onCloseMobile` | UNMAPPED/LOCAL | MOCK | MOCK | MEDIUM | No immediate static fix |
| `SHARED` | SIDEBAR/DRAWER | 관리자 메뉴 닫기 | DRAWER | `onCloseMobile` | `onCloseMobile` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | SIDEBAR/LINK/CTA | dynamic label | LINK/CTA | `href` | `href` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | SIDEBAR/FORM SUBMIT | 로그아웃 | FORM SUBMIT | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | SIDEBAR/BUTTON | dynamic label | BUTTON | `onToggleCollapsed` | `onToggleCollapsed` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `activeAd.targetUrl` | `activeAd.targetUrl` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | activeAd.title | LINK/CTA | `activeAd.targetUrl` | `activeAd.targetUrl` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `/legal#privacy-policy` | `/legal#privacy-policy` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `href` | `href` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | FORM/ACTION | dynamic label | ACTION | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | FORM/FORM SUBMIT | dynamic label | FORM SUBMIT | `—` | `NONE` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | FORM/LINK/CTA | dynamic label | LINK/CTA | `/auth/find-id` | `/auth/find-id` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | FORM/LINK/CTA | dynamic label | LINK/CTA | `/auth/forgot-password` | `/auth/forgot-password` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | FORM/LINK/CTA | dynamic label | LINK/CTA | `/login` | `/login` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | FORM/FORM SUBMIT | dynamic label | FORM SUBMIT | `—` | `NONE` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | FORM/FORM SUBMIT | dynamic label | FORM SUBMIT | `—` | `NONE` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | FORM/ACTION | dynamic label | ACTION | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | FORM/FORM SUBMIT | dynamic label | FORM SUBMIT | `—` | `NONE` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | FORM/LINK/CTA | dynamic label | LINK/CTA | `/login` | `/login` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/ACTION | setIsPending(true)}> | ACTION | `/auth/logout` | `/auth/logout` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | FORM/FORM SUBMIT | dynamic label | FORM SUBMIT | `—` | `NONE` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | FORM/LINK/CTA | dynamic label | LINK/CTA | `/login` | `/login` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | FORM/FORM SUBMIT | dynamic label | FORM SUBMIT | `—` | `NONE` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | ``/login?reason=session_expired&next=${encodeURIComponent(next)}`` | ``/login?reason=session_expired&next=${encodeURIComponent(next)}`` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | FORM/ACTION | dynamic label | ACTION | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | FORM/BUTTON | setShowPassword((current) => !current)} className="min-h-11 min-w-11 rounded-[var(--radius-button)]  | BUTTON | `() => setShowPassword((current) => !current)` | `() => setShowPassword((current) => !current)` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | FORM/FORM SUBMIT | dynamic label | FORM SUBMIT | `—` | `NONE` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | FORM/LINK/CTA | dynamic label | LINK/CTA | `/login` | `/login` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | handleProvider(provider.id)} className= `} > | BUTTON | `() => handleProvider(provider.id)` | `() => handleProvider(provider.id)` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | COMPONENT/ACTION | dynamic label | ACTION | `formAction` | `formAction` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | FORM/FORM SUBMIT | dynamic label | FORM SUBMIT | `—` | `NONE` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `href` | `href` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `item.route` | `item.route` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | dynamic label | BUTTON | `runDemo` | `runDemo` | UNMAPPED/LOCAL | MOCK | MOCK | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `nextAction.href` | `nextAction.href` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `/help` | `/help` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/ACTION | dynamic label | ACTION | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `item.route` | `item.route` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `/help` | `/help` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `item.route` | `item.route` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | setOpen(true)} type="button"> | BUTTON | `()=>setOpen(true)` | `()=>setOpen(true)` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | 연결 관리 닫기 | BUTTON | `()=>setOpen(false)` | `()=>setOpen(false)` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | setDisconnectOpen(true)} type="button"> | BUTTON | `()=>setDisconnectOpen(true)` | `()=>setDisconnectOpen(true)` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `/api/calendar/google/connect` | `/api/calendar/google/connect` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | FORM/FORM SUBMIT | dynamic label | FORM SUBMIT | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/ACTION | dynamic label | ACTION | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | FORM/FORM SUBMIT | dynamic label | FORM SUBMIT | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | setDisconnectOpen(false)} type="button"> | BUTTON | `()=>setDisconnectOpen(false)` | `()=>setDisconnectOpen(false)` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | FORM/FORM SUBMIT | dynamic label | FORM SUBMIT | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | ``/${locale}/center/admin/members`` | ``/${locale}/center/admin/members`` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | ``/${locale}/center/admin/${path}`` | ``/${locale}/center/admin/${path}`` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `previewMode && previewPath ? previewPath : `/${locale}/center/admin${path ? `/${path}` : ""}`` | `previewMode && previewPath ? previewPath : `/${locale}/center/admin${path ? `/${path}` : ""}`` | UNMAPPED/LOCAL | MOCK | MOCK | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | ``/${locale}/center/admin`` | ``/${locale}/center/admin`` | UNMAPPED/LOCAL | MOCK | MOCK | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/DRAWER | 센터 메뉴 열기 | DRAWER | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | dynamic label | BUTTON | `—` | `NONE` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `actionHref` | `actionHref` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | dynamic label | BUTTON | `—` | `NONE` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | dynamic label | BUTTON | `—` | `NONE` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | dynamic label | BUTTON | `—` | `NONE` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | dynamic label | BUTTON | `—` | `NONE` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | dynamic label | BUTTON | `—` | `NONE` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | ``/${locale}/center/admin`` | ``/${locale}/center/admin`` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | dynamic label | BUTTON | `—` | `NONE` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | dynamic label | BUTTON | `—` | `NONE` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `/admin-preview/unified-workspace` | `/admin-preview/unified-workspace` | UNMAPPED/LOCAL | MOCK | MOCK | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `/center-preview/admin` | `/center-preview/admin` | UNMAPPED/LOCAL | MOCK | MOCK | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | AI 챗봇 닫기 | BUTTON | `onClose` | `onClose` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | BIZAITO AI 챗봇 열기 | BUTTON | `handleOpen` | `handleOpen` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | 회원전용 안내 닫기 | BUTTON | `onClose` | `onClose` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dispatchProductEvent("signup_click", )} > | LINK/CTA | ``/signup${returnQuery}`` | ``/signup${returnQuery}`` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | ``/login${returnQuery}`` | ``/login${returnQuery}`` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | FORM/BUTTON | setOpen(true)} type="button"> | BUTTON | `() => setOpen(true)` | `() => setOpen(true)` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | FORM/BUTTON | 작성창 닫기 | BUTTON | `() => setOpen(false)` | `() => setOpen(false)` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | FORM/ACTION | setAudience(event.target.value)} value= > | ACTION | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | FORM/ACTION | dynamic label | ACTION | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | FORM/ACTION | dynamic label | ACTION | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | FORM/FORM SUBMIT | dynamic label | FORM SUBMIT | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | FORM/FORM SUBMIT | dynamic label | FORM SUBMIT | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | FORM/ACTION | dynamic label | ACTION | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | TAB/TAB | } className= `}> | TAB | `() => { setFilter(item); persist(item); }` | `() => { setFilter(item); persist(item); }` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | persist()} className="group mt-2 block"> | LINK/CTA | `item.href` | `item.href` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | action(item, name)} className= `}> | BUTTON | `() => action(item, name)` | `() => action(item, name)` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/ACTION | );}} className="mx-auto mt-8 flex max-w-3xl gap-2 rounded-2xl border border-slate-300 bg-white p-2 s | ACTION | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | dynamic label | BUTTON | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `/ko/community/ask` | `/ko/community/ask` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `/ko/qna` | `/ko/qna` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | ``/ko/community/${item.slug}`` | ``/ko/community/${item.slug}`` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | FORM/ACTION | dynamic label | ACTION | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | FORM/BUTTON | dynamic label | BUTTON | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | FORM/LINK/CTA | dynamic label | LINK/CTA | `/ko/help/getting-started` | `/ko/help/getting-started` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | FORM/LINK/CTA | dynamic label | LINK/CTA | `/ko/qna` | `/ko/qna` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | FORM/LINK/CTA | dynamic label | LINK/CTA | `/#seller-os` | `/#seller-os` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | ); showFoundationNotice(action.label); }} > | BUTTON | `() => {                 trackMeasurement(action.eventName, { content_id: contentId });                 showFoundationNotice(action.label);               }` | `() => {                 trackMeasurement(action.eventName, { content_id: contentId });                 showFoundationNotice(action.label);               }` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | showFoundationNotice("댓글")} > | BUTTON | `() => showFoundationNotice("댓글")` | `() => showFoundationNotice("댓글")` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | showFoundationNotice("신고")} > | BUTTON | `() => showFoundationNotice("신고")` | `() => showFoundationNotice("신고")` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | ; dispatchProductEvent("cta_click", detail); if (target.pathname === "/signup") dispatchProductEvent | LINK/CTA | ``${target.pathname}${target.search}${target.hash}`` | ``${target.pathname}${target.search}${target.hash}`` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | 시작 안내 닫기 | BUTTON | `() => { sessionStorage.setItem(storageKey, "1"); setDismissed(true); }` | `() => { sessionStorage.setItem(storageKey, "1"); setDismissed(true); }` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | FORM/FORM SUBMIT | dynamic label | FORM SUBMIT | `—` | `NONE` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | dynamic label | BUTTON | `more` | `more` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | dynamic label | BUTTON | `more` | `more` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | setStep((value)=>value-1)} className="min-h-[48px] rounded-xl border border-slate-300 px-5 text-sm f | BUTTON | `()=>setStep((value)=>value-1)` | `()=>setStep((value)=>value-1)` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | dynamic label | BUTTON | `continueFlow` | `continueFlow` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `href` | `href` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `/signup?intent=customer-maker-save` | `/signup?intent=customer-maker-save` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `/pro` | `/pro` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `dataUrl(query)` | `dataUrl(query)` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `dataUrl(query, category.id)` | `dataUrl(query, category.id)` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `/signup?next=%2Fdata` | `/signup?next=%2Fdata` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `/login?next=%2Fdata` | `/login?next=%2Fdata` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | ``/data/${dataset.slug}`` | ``/data/${dataset.slug}`` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/ACTION | dynamic label | ACTION | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | FORM/FORM SUBMIT | dynamic label | FORM SUBMIT | `—` | `NONE` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | dynamic label | BUTTON | `—` | `NONE` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `item.route` | `item.route` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | TAB/TAB | } className= `}> | TAB | `()=>{setPurpose(item);setQuery("")}` | `()=>{setPurpose(item);setQuery("")}` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `item.route` | `item.route` | UNMAPPED/LOCAL | MOCK | MOCK | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | setQuery(suggestion)} className="min-h-11 rounded-full border border-slate-300 bg-white px-4 text-sm | BUTTON | `()=>setQuery(suggestion)` | `()=>setQuery(suggestion)` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `/help` | `/help` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | setSelectedGroup(null)} className="min-h-11 text-sm font-semibold text-neutral-600"> | BUTTON | `() => setSelectedGroup(null)` | `() => setSelectedGroup(null)` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `capability.route` | `capability.route` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | setSelectedGroup(item.id)} className="min-h-14 rounded-xl border border-neutral-200 bg-white px-5 py | BUTTON | `() => setSelectedGroup(item.id)` | `() => setSelectedGroup(item.id)` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | } className="min-h-11 rounded-full px-4 text-sm font-black text-slate-600 hover:bg-white focus-visib | BUTTON | `() => { setShowAll((value) => !value); setQuestionOpen(false); setSelectedGroup(null); setQuery(""); }` | `() => { setShowAll((value) => !value); setQuestionOpen(false); setSelectedGroup(null); setQuery(""); }` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | TAB/TAB | setPurpose(item)} className= `}> | TAB | `() => setPurpose(item)` | `() => setPurpose(item)` | UNMAPPED/LOCAL | MOCK | MOCK | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `/login` | `/login` | UNMAPPED/LOCAL | MOCK | MOCK | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `/signup` | `/signup` | UNMAPPED/LOCAL | MOCK | MOCK | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `item.route` | `item.route` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `/help` | `/help` | UNMAPPED/LOCAL | MOCK | MOCK | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/ACTION | setChannel(event.target.value as ExternalChannel)} className="min-h-12 rounded-xl border border-viol | ACTION | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | dynamic label | BUTTON | `share` | `share` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | trackMeasurement("related_help_click", )} className="inline-flex min-h-12 items-center justify-cente | LINK/CTA | ``/${locale}/help/getting-started`` | ``/${locale}/help/getting-started`` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/ACTION | }> | ACTION | `—` | `NONE` | UNMAPPED/LOCAL | MOCK | MOCK | MEDIUM | No immediate static fix |
| `SHARED` | FORM/FORM SUBMIT | dynamic label | FORM SUBMIT | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | setSelectedNeed(need)} className="min-h-14 rounded-2xl border border-slate-200 bg-white p-4 text-lef | BUTTON | `()=>setSelectedNeed(need)` | `()=>setSelectedNeed(need)` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | setAdvisorStatus(status)} aria-pressed= className= `}> | BUTTON | `()=>setAdvisorStatus(status)` | `()=>setAdvisorStatus(status)` | UNMAPPED/LOCAL | MOCK | MOCK | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | setSelectedNeed(`$ · 실제 Workflow 연결 전입니다.`)} className="min-h-[48px] rounded-2xl border border-slate | BUTTON | `()=>setSelectedNeed(`${action} · 실제 Workflow 연결 전입니다.`)` | `()=>setSelectedNeed(`${action} · 실제 Workflow 연결 전입니다.`)` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | setSelectedNeed(advisorWorkflow?"검증 표시만 확인되었습니다. 실제 자격 확인과 상담 Workflow는 연결 전입니다.":"적격 상담사 연결 Preview | BUTTON | `()=>setSelectedNeed(advisorWorkflow?"검증 표시만 확인되었습니다. 실제 자격 확인과 상담 Workflow는 연결 전입니다.":"적격 상담사 연결 Preview입니다. 직접 모집·판매는 차단됩니다.")` | `()=>setSelectedNeed(advisorWorkflow?"검증 표시만 확인되었습니다. 실제 자격 확인과 상담 Workflow는 연결 전입니다.":"적격 상담사 연결 Preview입니다. 직접 모집·판매는 차단됩니다.")` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | );setResult(options[label as keyof typeof options]);trackMeasurement("lead_magnet_complete", );}} cl | BUTTON | `()=>{trackMeasurement("lead_magnet_start",{category:label});setResult(options[label as keyof typeof options]);trackMeasurement("lead_magnet_complete",{category:label});}` | `()=>{trackMeasurement("lead_magnet_start",{category:label});setResult(options[label as keyof typeof options]);trackMeasurement("lead_magnet_complete",{category:label});}` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | setStep((value) => value - 1)} className="min-h-12 rounded-xl border border-neutral-300 px-5 text-sm | BUTTON | `() => setStep((value) => value - 1)` | `() => setStep((value) => value - 1)` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | setStep((value) => value + 1)} className="min-h-12 flex-1 rounded-xl bg-neutral-950 px-5 text-sm fon | BUTTON | `() => setStep((value) => value + 1)` | `() => setStep((value) => value + 1)` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `href` | `href` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/ACTION | dynamic label | ACTION | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `level.href` | `level.href` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `/pricing` | `/pricing` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | 도움말 | LINK/CTA | `contextHelpHref(pathname)` | `contextHelpHref(pathname)` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | ); window.dispatchEvent(new CustomEvent("bizaito:open-chatbot", })); }} className= `}> | BUTTON | `() => { dispatchProductEvent("help_escalation", { route: pathname, help_category: category }); window.dispatchEvent(new CustomEvent("bizaito:open-chatbot", { detail: { route: pathname, helpCategory: category } })); }` | `() => { dispatchProductEvent("help_escalation", { route: pathname, help_category: category }); window.dispatchEvent(new CustomEvent("bizaito:open-chatbot", { detail: { route: pathname, helpCategory: category } })); }` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | );}} className="min-h-11 min-w-16 rounded-xl border border-emerald-300 bg-white px-4 font-black text | BUTTON | `()=>{setAnswer("yes");dispatchProductEvent("help_feedback_yes",{slug});}` | `()=>{setAnswer("yes");dispatchProductEvent("help_feedback_yes",{slug});}` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | );}} className="min-h-11 min-w-16 rounded-xl border border-slate-300 bg-white px-4 font-black text-s | BUTTON | `()=>{setAnswer("no");dispatchProductEvent("help_feedback_no",{slug});}` | `()=>{setAnswer("no");dispatchProductEvent("help_feedback_no",{slug});}` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/ACTION | );}}> | ACTION | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | FORM/FORM SUBMIT | dynamic label | FORM SUBMIT | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | setCategory(current=>current===item?"":item)} className= `}> | BUTTON | `()=>setCategory(current=>current===item?"":item)` | `()=>setCategory(current=>current===item?"":item)` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | ``/${locale}/help/${article.slug}`` | ``/${locale}/help/${article.slug}`` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | window.dispatchEvent(new Event("bizaito:open-chatbot"))} className="mt-4 min-h-11 rounded-xl bg-viol | BUTTON | `()=>window.dispatchEvent(new Event("bizaito:open-chatbot"))` | `()=>window.dispatchEvent(new Event("bizaito:open-chatbot"))` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | setOpen(value=>!value)} className="ml-2 grid size-11 place-items-center rounded-full text-blue-700 h | BUTTON | `()=>setOpen(value=>!value)` | `()=>setOpen(value=>!value)` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | ``/ko/help/${slug}`` | ``/ko/help/${slug}`` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `contextHelpHref(pathname)` | `contextHelpHref(pathname)` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | window.dispatchEvent(new Event("bizaito:open-chatbot"))} className="min-h-11 rounded-xl bg-violet-70 | BUTTON | `()=>window.dispatchEvent(new Event("bizaito:open-chatbot"))` | `()=>window.dispatchEvent(new Event("bizaito:open-chatbot"))` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `contextQnaHref(pathname)` | `contextQnaHref(pathname)` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | ``/${locale}/community`` | ``/${locale}/community`` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `/ko/community` | `/ko/community` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | ``/ko/community/${item.slug}`` | ``/ko/community/${item.slug}`` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `href` | `href` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | TAB/TAB | setActive(key)} className= `}> | TAB | `() => setActive(key)` | `() => setActive(key)` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `/ko/help/getting-started` | `/ko/help/getting-started` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `href` | `href` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `href` | `href` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `item.href` | `item.href` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `item.href` | `item.href` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | HEADER/LINK/CTA | dynamic label | LINK/CTA | `/login` | `/login` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | HEADER/LINK/CTA | dynamic label | LINK/CTA | `/signup` | `/signup` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/ACTION | 국가와 언어 선택 | ACTION | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | } className= `}> | BUTTON | `() => { setCountryCode(item.countryCode); setQuery(""); }` | `() => { setCountryCode(item.countryCode); setQuery(""); }` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | setOpen(false)} className= `}> | LINK/CTA | `localizedPath(pathname, locale)` | `localizedPath(pathname, locale)` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | BIZAITO 홈 | LINK/CTA | `/` | `/` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | MOBILE NAVIGATION/DRAWER | setIsOpen((current) => !current)} className= `} > | DRAWER | `() => setIsOpen((current) => !current)` | `() => setIsOpen((current) => !current)` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | MOBILE NAVIGATION/LINK/CTA | dynamic label | LINK/CTA | `href` | `href` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | setRate(strategy.rate)} className= `}> | BUTTON | `() => setRate(strategy.rate)` | `() => setRate(strategy.rate)` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/ACTION | event.preventDefault()}> | ACTION | `—` | `NONE` | UNMAPPED/LOCAL | MOCK | MOCK | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/ACTION | setProductType(event.target.value as ProductType)}> | ACTION | `—` | `NONE` | UNMAPPED/LOCAL | MOCK | MOCK | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/DRAWER | 회원 메뉴 열기 | DRAWER | `() => setOpen((value) => !value)` | `() => setOpen((value) => !value)` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/DRAWER | 회원 메뉴 닫기 | DRAWER | `() => setOpen(false)` | `() => setOpen(false)` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | setOpen(false)} className="flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold hover:bg | LINK/CTA | `href` | `href` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | FORM/FORM SUBMIT | dynamic label | FORM SUBMIT | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | 내 BIZAITO Smart Launcher 열기 | BUTTON | `() => setOpen(true)` | `() => setOpen(true)` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | Smart Launcher 닫기 | BUTTON | `() => { setOpen(false); triggerRef.current?.focus(); }` | `() => { setOpen(false); triggerRef.current?.focus(); }` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | Smart Launcher 닫기 | BUTTON | `() => { setOpen(false); triggerRef.current?.focus(); }` | `() => { setOpen(false); triggerRef.current?.focus(); }` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | setShowAll((value) => !value)} className="min-h-11 w-full rounded-xl border border-border px-4 text- | BUTTON | `() => setShowAll((value) => !value)` | `() => setShowAll((value) => !value)` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | onToggle(app.id)} aria-label= $ `} aria-pressed= className="absolute right-1 top-1 grid size-8 place | BUTTON | `() => onToggle(app.id)` | `() => onToggle(app.id)` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `app.route` | `app.route` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | onMove(index, -1)} aria-label= 앞으로 이동`} className="size-8 disabled:opacity-25"> | BUTTON | `() => onMove(index, -1)` | `() => onMove(index, -1)` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | onMove(index, 1)} aria-label= 뒤로 이동`} className="size-8 disabled:opacity-25"> | BUTTON | `() => onMove(index, 1)` | `() => onMove(index, 1)` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | setShowFinalStep(true)} type="button" > | BUTTON | `() => setShowFinalStep(true)` | `() => setShowFinalStep(true)` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | FORM/FORM SUBMIT | dynamic label | FORM SUBMIT | `—` | `NONE` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | } type="button" > | BUTTON | `() => {             setConfirmed(false);             setShowFinalStep(false);           }` | `() => {             setConfirmed(false);             setShowFinalStep(false);           }` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `/my/settings` | `/my/settings` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/ACTION | dynamic label | ACTION | `formAction` | `formAction` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | FORM/FORM SUBMIT | dynamic label | FORM SUBMIT | `—` | `NONE` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | COMPONENT/ACTION | dynamic label | ACTION | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | dynamic label | BUTTON | `onCopy` | `onCopy` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | dynamic label | BUTTON | `onRegenerate` | `onRegenerate` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | dynamic label | BUTTON | `onNew` | `onNew` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `actionHref` | `actionHref` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | MOBILE NAVIGATION/LINK/CTA | label | LINK/CTA | `href` | `href` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `href` | `href` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `/signup?next=%2Fmy` | `/signup?next=%2Fmy` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `/login?next=%2Fmy` | `/login?next=%2Fmy` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `/my/data` | `/my/data` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `/my/settings` | `/my/settings` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `asset.href` | `asset.href` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `action.href` | `action.href` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `/my/customers` | `/my/customers` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `/my/referrals` | `/my/referrals` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `/my/credits` | `/my/credits` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `/my/settings` | `/my/settings` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `href` | `href` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `helpHref` | `helpHref` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `/my` | `/my` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | );}} className= `}> | LINK/CTA | `href` | `href` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | BIZAITO 홈 | LINK/CTA | `/` | `/` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/DRAWER | 메뉴 열기 | DRAWER | `() => setMobileOpen((value) => !value)` | `() => setMobileOpen((value) => !value)` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/DRAWER | 메뉴 닫기 | DRAWER | `() => setMobileOpen(false)` | `() => setMobileOpen(false)` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `href` | `href` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | label | LINK/CTA | `href` | `href` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `href` | `href` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | copy(profileUrl)} className="min-h-11 rounded-xl border border-border px-4 font-bold"> | BUTTON | `() => copy(profileUrl)` | `() => copy(profileUrl)` | UNMAPPED/LOCAL | MOCK | MOCK | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | setPreviewType("PROFILE_SHARE")} className="min-h-11 rounded-xl bg-primary px-4 font-bold text-white | BUTTON | `() => setPreviewType("PROFILE_SHARE")` | `() => setPreviewType("PROFILE_SHARE")` | UNMAPPED/LOCAL | MOCK | MOCK | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | setPreviewType("REFERRAL_SHARE")} className="mt-3 min-h-11 rounded-xl border border-primary px-4 fon | BUTTON | `() => setPreviewType("REFERRAL_SHARE")` | `() => setPreviewType("REFERRAL_SHARE")` | UNMAPPED/LOCAL | MOCK | MOCK | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | previewType && share(previewType)} className="min-h-11 rounded-xl bg-primary px-4 font-bold text-whi | BUTTON | `() => previewType && share(previewType)` | `() => previewType && share(previewType)` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | previewData && copy(previewData.url)} className="min-h-11 rounded-xl border border-border px-4 font- | BUTTON | `() => previewData && copy(previewData.url)` | `() => previewData && copy(previewData.url)` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | setMessage("QR 코드는 준비 중입니다.")} className="min-h-11 rounded-xl border border-border px-4 font-bold"> | BUTTON | `() => setMessage("QR 코드는 준비 중입니다.")` | `() => setMessage("QR 코드는 준비 중입니다.")` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `action.href` | `action.href` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | setDismissed(false)} type="button" variant="secondary"> | BUTTON | `() => setDismissed(false)` | `() => setDismissed(false)` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | setEditing(true)} type="button" variant="secondary"> | BUTTON | `() => setEditing(true)` | `() => setEditing(true)` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | FORM/FORM SUBMIT | dynamic label | FORM SUBMIT | `—` | `NONE` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | FORM/FORM SUBMIT | dynamic label | FORM SUBMIT | `—` | `NONE` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | setDismissed(true)} type="button" variant="secondary"> | BUTTON | `() => setDismissed(true)` | `() => setDismissed(true)` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | dynamic label | BUTTON | `copy` | `copy` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | setS( )} key= type="button"> | BUTTON | `() => setS({ ...s, theme: v })` | `() => setS({ ...s, theme: v })` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | setS( )} key= type="button"> | BUTTON | `() => setS({ ...s, scale: v })` | `() => setS({ ...s, scale: v })` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | setS( )} key= type="button"> | BUTTON | `() => setS({ ...s, density: v })` | `() => setS({ ...s, density: v })` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | setS(defaults)} className="min-h-11 rounded-xl border px-4 text-sm font-bold"> | BUTTON | `() => setS(defaults)` | `() => setS(defaults)` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/ACTION | dynamic label | ACTION | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `/ko/center/admin` | `/ko/center/admin` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `/my/customers` | `/my/customers` | UNMAPPED/LOCAL | MOCK | MOCK | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `href` | `href` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | ``/${locale}/news`` | ``/${locale}/news`` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | ``/${locale}/news/blog`` | ``/${locale}/news/blog`` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | ``/${locale}/news`` | ``/${locale}/news`` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | ``/${locale}/news/blog?view=${item.id}`` | ``/${locale}/news/blog?view=${item.id}`` | UNMAPPED/LOCAL | MOCK | MOCK | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `/my/content` | `/my/content` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | dynamic label | BUTTON | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | setAccepted(true)} className="mt-3 min-h-11 rounded-xl bg-slate-900 px-4 text-xs font-bold text-whit | BUTTON | `()=>setAccepted(true)` | `()=>setAccepted(true)` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `href` | `href` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `href` | `href` | UNMAPPED/LOCAL | MOCK | MOCK | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `href` | `href` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `/ko/news/write` | `/ko/news/write` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | FORM/FORM SUBMIT | dynamic label | FORM SUBMIT | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | ``/news?category=${encodeURIComponent(c)}`` | ``/news?category=${encodeURIComponent(c)}`` | UNMAPPED/LOCAL | MOCK | MOCK | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | ``/ko/news/${demos[0].slug}`` | ``/ko/news/${demos[0].slug}`` | UNMAPPED/LOCAL | MOCK | MOCK | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | ``/ko/news/${d.slug}`` | ``/ko/news/${d.slug}`` | UNMAPPED/LOCAL | MOCK | MOCK | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | ``/ko/news/${d.slug}`` | ``/ko/news/${d.slug}`` | UNMAPPED/LOCAL | MOCK | MOCK | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | ``/ko/news/${d.slug}`` | ``/ko/news/${d.slug}`` | UNMAPPED/LOCAL | MOCK | MOCK | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | setResult(generateMockSuggestion(input,"DRAFT").body)} className="min-h-11 rounded-xl bg-slate-900 p | BUTTON | `()=>setResult(generateMockSuggestion(input,"DRAFT").body)` | `()=>setResult(generateMockSuggestion(input,"DRAFT").body)` | UNMAPPED/LOCAL | MOCK | MOCK | MEDIUM | No immediate static fix |
| `SHARED` | FORM/FORM SUBMIT | dynamic label | FORM SUBMIT | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | FORM/ACTION | dynamic label | ACTION | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | FORM/FORM SUBMIT | dynamic label | FORM SUBMIT | `—` | `NONE` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `content.actionHref(code)` | `content.actionHref(code)` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `model.publicHref` | `model.publicHref` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | FORM/LINK/CTA | dynamic label | LINK/CTA | `organizationSignupPath(locale)` | `organizationSignupPath(locale)` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | FORM/ACTION | event.preventDefault()}> | ACTION | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | FORM/ACTION | dynamic label | ACTION | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | FORM/ACTION | dynamic label | ACTION | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | FORM/FORM SUBMIT | dynamic label | FORM SUBMIT | `—` | `NONE` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `#organization-application` | `#organization-application` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `#organization-features` | `#organization-features` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `/business` | `/business` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `href` | `href` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/ACTION | event.preventDefault()} className="mx-auto flex max-w-3xl gap-2 rounded-2xl border border-slate-300  | ACTION | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | dynamic label | BUTTON | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | setCategory(value=>value===item?"":item)} className= `}> | BUTTON | `()=>setCategory(value=>value===item?"":item)` | `()=>setCategory(value=>value===item?"":item)` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | ``/ko/qna/${item.slug}`` | ``/ko/qna/${item.slug}`` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | FORM/ACTION | dynamic label | ACTION | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | FORM/BUTTON | dynamic label | BUTTON | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | FORM/ACTION | dynamic label | ACTION | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | FORM/ACTION | dynamic label | ACTION | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | FORM/FORM SUBMIT | dynamic label | FORM SUBMIT | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | MODAL/DRAWER/BUTTON | setOpen(true)} type="button"> | BUTTON | `()=>setOpen(true)` | `()=>setOpen(true)` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | MODAL/DRAWER/BUTTON | 캘린더 닫기 | BUTTON | `()=>setOpen(false)` | `()=>setOpen(false)` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | MODAL/DRAWER/BUTTON | setView(item)} type="button"> | BUTTON | `()=>setView(item)` | `()=>setView(item)` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | MODAL/DRAWER/BUTTON | setAnchor(move(anchor,view,-1))} type="button"> | BUTTON | `()=>setAnchor(move(anchor,view,-1))` | `()=>setAnchor(move(anchor,view,-1))` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | MODAL/DRAWER/BUTTON | setAnchor(new Date())} type="button"> | BUTTON | `()=>setAnchor(new Date())` | `()=>setAnchor(new Date())` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | MODAL/DRAWER/BUTTON | setAnchor(move(anchor,view,1))} type="button"> | BUTTON | `()=>setAnchor(move(anchor,view,1))` | `()=>setAnchor(move(anchor,view,1))` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | MODAL/DRAWER/ACTION | dynamic label | ACTION | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | MODAL/DRAWER/LINK/CTA | dynamic label | LINK/CTA | ``/my/customers/${item.customerId}`` | ``/my/customers/${item.customerId}`` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | MODAL/DRAWER/LINK/CTA | dynamic label | LINK/CTA | `item.relatedHref` | `item.relatedHref` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | MODAL/DRAWER/ACTION | dynamic label | ACTION | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | MODAL/DRAWER/FORM SUBMIT | dynamic label | FORM SUBMIT | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | MODAL/DRAWER/ACTION | dynamic label | ACTION | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | MODAL/DRAWER/FORM SUBMIT | dynamic label | FORM SUBMIT | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | MODAL/DRAWER/ACTION | dynamic label | ACTION | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/ACTION | dynamic label | ACTION | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | FORM/FORM SUBMIT | dynamic label | FORM SUBMIT | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | window.dispatchEvent(new Event("bizaito:open-chatbot"))} type="button" > | BUTTON | `() => window.dispatchEvent(new Event("bizaito:open-chatbot"))` | `() => window.dispatchEvent(new Event("bizaito:open-chatbot"))` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | onAction(action)} role="option" type="button" > | BUTTON | `() => onAction(action)` | `() => onAction(action)` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | onAction(action)} role="option" > | LINK/CTA | `action.url` | `action.url` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | onAction(action)} role="option" > | LINK/CTA | `action.url` | `action.url` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | onAction(action)} role="option" > | LINK/CTA | `action.url` | `action.url` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | onResultClick(item)} > | LINK/CTA | `item.url` | `item.url` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `action.href` | `action.href` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `helpHref` | `helpHref` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `/` | `/` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | dynamic label | BUTTON | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | MODAL/DRAWER/ACTION | } onClick= } ref= > | ACTION | `(event) => {         if (event.target === event.currentTarget) onRequestClose();       }` | `(event) => {         if (event.target === event.currentTarget) onRequestClose();       }` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | dynamic label | BUTTON | `reset` | `reset` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `/` | `/` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/LINK/CTA | dynamic label | LINK/CTA | `/help` | `/help` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | TAB/TAB | dynamic label | TAB | `—` | `NONE` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | COMPONENT/BUTTON | listening ? recognitionRef.current?.abort() : startListening()} className="absolute right-2 top-1/2  | BUTTON | `() => listening ? recognitionRef.current?.abort() : startListening()` | `() => listening ? recognitionRef.current?.abort() : startListening()` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | NAVIGATION/NAVIGATION | 경영 현황 | NAVIGATION | `/admin/corporate` | `/admin/corporate` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | NAVIGATION/NAVIGATION | 투자자 리포트 | NAVIGATION | `/admin/investor-reports` | `/admin/investor-reports` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | NAVIGATION/NAVIGATION | M&A 실사 | NAVIGATION | `/admin/due-diligence` | `/admin/due-diligence` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | NAVIGATION/NAVIGATION | 데이터 룸 | NAVIGATION | `/admin/data-room` | `/admin/data-room` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | NAVIGATION/NAVIGATION | 감사 로그 | NAVIGATION | `/admin/audit` | `/admin/audit` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | NAVIGATION/NAVIGATION | 대시보드 | NAVIGATION | `/admin` | `/admin` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | NAVIGATION/NAVIGATION | 회원 관리 | NAVIGATION | `/admin/members` | `/admin/members` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | NAVIGATION/NAVIGATION | 센터 관리 | NAVIGATION | `/admin/centers` | `/admin/centers` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | NAVIGATION/NAVIGATION | 데이터 분석 | NAVIGATION | `/admin/data` | `/admin/data` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | NAVIGATION/NAVIGATION | AI 캠페인 스튜디오 | NAVIGATION | `/admin/campaigns` | `/admin/campaigns` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | NAVIGATION/NAVIGATION | NEWS 심사 | NAVIGATION | `/admin/news` | `/admin/news` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | NAVIGATION/NAVIGATION | 광고 관리 | NAVIGATION | `/admin/ads` | `/admin/ads` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | NAVIGATION/NAVIGATION | 본사 AI 에이전트 | NAVIGATION | `/admin/ai-operations` | `/admin/ai-operations` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | NAVIGATION/NAVIGATION | 센터 AI 에이전트 | NAVIGATION | `/admin/ai-operations/centers` | `/admin/ai-operations/centers` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | NAVIGATION/NAVIGATION | AI 업무 관리 | NAVIGATION | `/admin/ai-operations/tasks` | `/admin/ai-operations/tasks` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | NAVIGATION/NAVIGATION | 자동화 규칙 | NAVIGATION | `/admin/ai-operations/automation` | `/admin/ai-operations/automation` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | NAVIGATION/NAVIGATION | AI 리포트 | NAVIGATION | `/admin/ai-operations/reports` | `/admin/ai-operations/reports` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | NAVIGATION/NAVIGATION | 성장 리그 | NAVIGATION | `/admin/growth` | `/admin/growth` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | NAVIGATION/NAVIGATION | 센터장 후보 | NAVIGATION | `/admin/growth/candidates` | `/admin/growth/candidates` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | NAVIGATION/NAVIGATION | 성공 사례 | NAVIGATION | `/admin/growth/stories` | `/admin/growth/stories` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | NAVIGATION/NAVIGATION | 계약 관리 | NAVIGATION | `/admin/contracts` | `/admin/contracts` | UNMAPPED/LOCAL | COMING | COMING | HIGH | No immediate static fix |
| `SHARED` | NAVIGATION/NAVIGATION | 결제 관리 | NAVIGATION | `/admin/payments` | `/admin/payments` | UNMAPPED/LOCAL | COMING | COMING | HIGH | No immediate static fix |
| `SHARED` | NAVIGATION/NAVIGATION | 정산 관리 | NAVIGATION | `/admin/settlements` | `/admin/settlements` | UNMAPPED/LOCAL | COMING | COMING | HIGH | No immediate static fix |
| `SHARED` | NAVIGATION/NAVIGATION | 법률 · 동의 관리 | NAVIGATION | `/admin/legal` | `/admin/legal` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | NAVIGATION/NAVIGATION | 보안 관리 | NAVIGATION | `/admin/security` | `/admin/security` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | NAVIGATION/NAVIGATION | 시스템 설정 | NAVIGATION | `/admin/settings` | `/admin/settings` | UNMAPPED/LOCAL | COMING | COMING | LOW | No immediate static fix |
| `SHARED` | NAVIGATION/NAVIGATION | HOME | NAVIGATION | `/` | `/` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | NAVIGATION/NAVIGATION | DATA | NAVIGATION | `/data` | `/data` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | NAVIGATION/NAVIGATION | PRO | NAVIGATION | `/pro` | `/pro` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | NAVIGATION/NAVIGATION | TOOLS | NAVIGATION | `/tools` | `/tools` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | NAVIGATION/NAVIGATION | NEWS | NAVIGATION | `/news` | `/news` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | NAVIGATION/NAVIGATION | ACADEMY | NAVIGATION | `/academy` | `/academy` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | NAVIGATION/NAVIGATION | PROJECTS | NAVIGATION | `/projects` | `/projects` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | NAVIGATION/NAVIGATION | MARKET | NAVIGATION | `/market` | `/market` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | NAVIGATION/NAVIGATION | AI SALES | NAVIGATION | `/ai-sales` | `/ai-sales` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | NAVIGATION/NAVIGATION | PHYSICAL AI | NAVIGATION | `/physical-ai` | `/physical-ai` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | NAVIGATION/NAVIGATION | 협회 · 단체 · 모임 | NAVIGATION | `/organizations` | `/organizations` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | NAVIGATION/NAVIGATION | 비즈니스 광장 | NAVIGATION | `/community` | `/community` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | NAVIGATION/NAVIGATION | 이용약관 | NAVIGATION | `/legal#terms` | `/legal#terms` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
| `SHARED` | NAVIGATION/NAVIGATION | 개인정보처리방침 | NAVIGATION | `/legal#privacy-policy` | `/legal#privacy-policy` | UNMAPPED/LOCAL | CONNECTED | CONNECTED | MEDIUM | No immediate static fix |
