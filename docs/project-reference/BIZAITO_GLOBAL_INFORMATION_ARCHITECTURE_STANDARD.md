# BIZAITO Global Information Architecture Standard V1

## Principle

The public IA is organized by stable owner domains rather than every Growth or Automation idea. Member labels use plain language while internal route IDs and permission sources remain stable.

Top-level member labels and owners: 협회·단체·모임 (Organization), 비즈니스 광장 (Community), 고객·데이터 (DATA), AI 만들기 (Tools), 전문가 (PRO), 아카데미 (Academy), 내 프로젝트 (Projects), 마켓 (Marketplace), 뉴스 (NEWS/Content), 고객·영업 (AI Sales/CRM), Physical AI.

NEWS owns Blog and Content Hub. AI 만들기 owns Free Tool and Site Factory discovery. Business/DATA owns Business Score. Academy owns education. Identity/Growth owns Member Referral. New Growth features do not automatically create top-level navigation.

`src/config/capabilities.ts` is the frontend discovery source; `src/config/navigation.ts` remains the active top-level route source. Permission and tenant authority remain in their domain server boundaries, never in the IA registry.

## Mobile

Mobile prioritizes Home, Customer, AI Create, Market and More through purpose/command discovery and existing navigation. Desktop navigation is not simply shrunk. Bottom-sheet or drawer patterns require focus, keyboard, escape, scroll-lock and return-focus verification before global rollout.

## Current status

- Global navigation registry: coded before this standard; labels are partly internal/English and migration to member labels must be incremental.
- Capability discovery registry and AI Command shell: Local coded and verified.
- Remote DB: unchanged.
- Production: untouched.

## Website Sitemap, Route Inventory, and MASTER separation

This document defines the **Website Sitemap / information architecture**. It does not define the numbered MASTER PROJECT structure and it is not an exhaustive Route Inventory.

### Current member-facing website structure

- HOME: `/`
- Public discovery/services: 협회·단체·모임, 비즈니스 광장, DATA, AI 만들기/TOOLS, PRO, ACADEMY, PROJECTS, MARKET, NEWS, AI SALES, PHYSICAL AI.
- Support: Help, Q&A, Legal and Search surfaces. `src/config/navigation.ts` still contains `/notices` and `/ads` support candidates without current page source; they are not claimed as implemented sitemap destinations.
- Member workspace: `/my` and protected member task routes.
- Center/Admin: separate permission-bound operating surfaces; preview routes are not authority sources.
- Auth: login, signup, consent, recovery and callback routes; not public navigation content.

### XML sitemap

`src/app/sitemap.ts` delegates to `src/config/seo-indexability.ts`. The current source contract emits HOME, Korean Help, and published Korean Help articles only. Inclusion is an SEO/indexability decision, not proof of a MASTER area's completion.

### Route Inventory

The actual inventory is measured from `src/app/**/page.tsx` and successful build output. Dynamic, private, callback, API, metadata, preview, and other runtime routes can exist without being member-facing Website Sitemap entries or XML-indexable URLs.
