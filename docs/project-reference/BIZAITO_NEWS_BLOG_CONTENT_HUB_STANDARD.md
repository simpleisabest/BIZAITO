# BIZAITO NEWS + BLOG Content Hub Standard

## 1. Decision

- Member-facing top-level label remains **뉴스**. No new top-level menu is added.
- The domain expands from NEWS consumption to one Content Hub: NEWS + BLOG + EDITORIAL + SEO/AEO content.
- NEWS and BLOG do not become separate databases. `public.news_articles` is the current content source of truth and is extended conservatively.
- Remote DB and Production remain unchanged in this phase.

## 2. Verified current inventory

Remote TEST migration history is verified through `20260901173000`. The following NEWS migrations are in that applied history despite stale local header comments saying “NOT APPLIED”: `20260830120000`, `20260830130000`, and `20260831143000`. Those comments are documentation drift; migration files must remain immutable.

| Area | Actual object/code | State | Decision |
|---|---|---|---|
| Content row | `public.news_articles` | Applied TEST | REUSE + EXTEND |
| Author identity | `author_profile_id`, `reporter_id`, `public.reporters` | Applied TEST | REUSE profile; EXTEND non-reporter author grant |
| Tenant context | nullable `center_id` | Applied TEST | REUSE for Center; organization/business references deferred |
| Slug | unique validated `slug` | Applied TEST | REUSE |
| Category / Tag | `category text`, `tags text[]` | Applied TEST | REUSE for MVP; controlled taxonomy MISSING |
| Publication | `content_status`, `workflow_status`, timestamps | Applied TEST | REUSE; Blog uses the same reviewed workflow |
| Sources/review | `article_sources`, `article_reviews` | Applied TEST | REUSE |
| Corrections/version | `article_version`, `source_version`, corrections | Applied TEST | REUSE |
| Disclosure/attestation | NEWS disclosure + Clean Reporter | Applied TEST | REUSE for NEWS; Blog-specific declaration EXTEND |
| Translation | `article_translations` | Applied TEST | REUSE |
| Audit | `news_audit_events` | Applied TEST | REUSE for all Content Hub mutations |
| Metrics | `article_metrics` | Applied TEST | REUSE; views are not CRM facts |
| Editor UI | `/ko/news/write`, `/admin/news` | C/L and DB-connected | REUSE for NEWS; Blog author UI MISSING |
| Public UI | `/news`, `/[locale]/news`, detail routes | C/L; mixed DEMO/remote | EXTEND Content Hub filters/cards |
| SEO code | metadata, canonical, sitemap, NewsArticle JSON-LD | C/L | REUSE + EXTEND BlogPosting schema |
| SEO DB | no SEO title/meta/canonical/OG columns | Missing | EXTEND |
| Personal/Center/Business Blog | no canonical route or permission contract | Missing | DEFER route until grant/read contract exists |
| Content → Lead | contextual CTA exists; no article-view mutation | Partial | EXTEND only on explicit consented CTA |

## 3. Content types

Canonical internal types: `NEWS`, `BLOG`, `COLUMN`, `GUIDE`, `CASE_STUDY`, `INTERVIEW`, `REVIEW`, `INSIGHT`.

Member labels use plain language: 뉴스, 블로그, 칼럼, 가이드, 고객사례, 인터뷰, 리뷰, 인사이트. Content type and category are separate. Tags remain many-to-one discovery labels and never grant authority.

MVP enables `NEWS` and `BLOG` only. Other types are registered but remain disabled until their workflow and disclosure rules are approved.

### Global Category V1 — APPROVED

The fixed first-level discovery taxonomy is exactly: 비즈니스, AI, 마케팅, 교육, 부동산, 자동차, 창업, 재테크, 여행, 라이프, 지역, 기타. 여행 is an official Global Category. 국내여행, 해외여행, 맛집, 숙박, 관광지, 여행후기, 가족여행, 출장 and 체험 remain Personal Category or Tag candidates rather than new global categories.

Classification has three independent layers: `GLOBAL CATEGORY → PERSONAL CATEGORY → TAGS`. Global Category supports consistent discovery; Personal Category is author-owned organization; Tags are flexible labels. None grants authority or asserts a fact. Future AI classification is recommendation-only and always user-editable.

## 4. Author and permission boundary

- Identity source: `public.profiles.id`. `public.reporters.id` remains a separate reporter-domain UUID.
- NEWS submission continues to require canonical reporter verification: `reporters.verification_status = 'verified'`.
- BLOG does not infer permission from member, Creator, Instructor, Center, Organization, Business or Admin display labels.
- BLOG draft permission comes only from an active, explicit content-author grant scoped to profile, content type and optional context.
- MVP authors may draft and submit. Editor/Admin with `content.moderate` reviews, approves and publishes.
- Self-publish is disabled in the MVP proposal. A future grant may enable it only after audit, correction, legal and tenant-isolation gates.
- Center context can reuse applied `center_id`. Organization and Business references remain opaque proposal fields until their source tables and tenant rules are remotely approved.

## 5. Workflow

NEWS keeps the current Reporter → Source/Fact/Search → Editor → Approved → Published workflow and Clean Reporter version binding.

BLOG MVP:

`DRAFT → SUBMITTED → EDITOR_REVIEW → APPROVED → PUBLISHED → ARCHIVED`

- Draft owner may edit only before submission.
- Material edits increment the article version and stale prior approval evidence.
- Publish requires an Editor reason and writes an append-only audit event.
- Archive never deletes content; restoration/publication is a separate reviewed action.
- AI draft is always a draft. It cannot assert facts, approve, publish or fabricate sources.

## 6. SEO, AEO and GEO

Required publish fields: stable slug, SEO title, meta description, canonical URL, author, published/updated timestamps, content type and locale. Optional OG image must be HTTPS.

- NEWS emits `NewsArticle`; BLOG emits `BlogPosting`; guides/cases require later schema review.
- Canonical defaults to the BIZAITO locale route. Cross-published Site Factory copies point back to the canonical BIZAITO content unless an approved ownership rule says otherwise.
- AEO structure supports summary, explicit definitions, comparison/how-to sections, FAQ, sources, author and updated date. UI structure must not claim verification that the editorial records do not prove.
- Sitemap contains only published, indexable canonical pages. Draft/private/archived/Preview routes are excluded.

## 6A. Editor, media and zero-cost architecture

- V1 Editor surface: title, body, image, approved external video URL, link, divider, Global Category, Personal Category, tags, preview, draft and publish request. Reservation publishing is deferred.
- Video follows **EXTERNAL STREAMING ONLY**. BIZAITO stores no source video, performs no transcoding and accepts no arbitrary iframe/HTML. V1 provider allowlist is YouTube and Vimeo over HTTPS; URL validation and server-rendered safe embed are mandatory before activation.
- Image upload remains MISSING until a private/scoped bucket, MIME/signature validation, byte/dimension limits, compression, WebP/AVIF policy, duplicate strategy, quotas and orphan cleanup are approved. Unlimited originals are forbidden.
- Text uses the existing DB; images use constrained storage; video uses external streaming; AI runs only on explicit request; pages use cache where correctness permits; search remains DB-based until measured scale proves a dedicated engine necessary.

## 7. Content Hub UI

`/news` remains the entry. Mobile-first filters: 뉴스, 블로그, 인사이트, 지역, 산업, AI, 비즈니스. Filters are content discovery, not separate information architecture.

Approved Blog workspace hierarchy inside NEWS:

```text
블로그
├ 글쓰기
├ 내 글
├ 관심 글
├ 구독
└ 검색
```

The local route is `/{locale}/news/blog`; the five states use explicit view parameters until applied storage and permission contracts justify separate routes.

- 320/390: horizontal chips, one-column cards, visible search, one permission-aware writing action, bottom-sheet filters only if keyboard/focus management is verified.
- Desktop: featured content, latest feed, local/industry blocks and contextual next actions.
- Writing labels: 글 쓰기, 블로그 쓰기, 내 글, 홍보 글 만들기. Internal terms such as CMS and repository are hidden.

## 8. CTA, CRM and Customer 365

- Content view alone never creates a Lead, CRM Actor, Customer or Customer 365 fact.
- Only an explicit, consented action such as 상담 요청, 자료 신청, 교육 신청 or product inquiry may call the approved Lead mutation boundary.
- Attribution records content ID/type/campaign and consent-safe session evidence. It does not make Content Hub the commerce source of truth.
- Product, course, expert and service links are deep links. Product/order/payment truth remains in Marketplace/Revenue domains.

Social interactions are staged: 공감, 댓글, 구독, 공유 and 관심 글 require their own consent/purpose, ownership, moderation, abuse and deletion contracts. An interaction is a FACT interaction only; it is never purchase intent. Current Blog UI placeholders do not mean these stores exist.

Initial search covers title, body, author, Global Category, Personal Category and tags using database capabilities. Draft/private/tenant content must never leak into public search. Dedicated search infrastructure is forbidden until scale and relevance evidence justify it.

## 9. Site Factory and repurpose

One canonical content record may produce reviewed channel variants for Site Factory, SNS, Shorts, newsletter, card news and video scripts. Variants store origin content ID/version, channel, locale, review status and canonical relationship. External auto-publish remains disabled until provider/API/policy approval.

## 10. Local and global content

Region is discovery metadata, not a tenant permission. Center content must bind to an accessible Center context. Country/language/currency display does not authorize cross-tenant reads. Translation publication must match the current source version.

## 11. Source-of-truth order

1. Applied DB schema/RLS/RPC and audit records.
2. Actual Git implementation and tests.
3. Approved Content Hub standard.
4. Local SQL proposals.
5. UI Preview and fixtures.

A proposal never means Remote Applied. A visible UI action never means permission granted.

## 12. MVP proposal

Local-only proposal: `supabase/proposals/20260902100000_expand_news_content_hub_blog_mvp.sql`.

It adds content type/author context/SEO metadata, explicit author grants and reviewed BLOG workflow foundations. It does not apply remotely, seed authors, grant self-publish, create Customer/Lead rows, or change Production.

## 13. Production gates

- Exact TEST project confirmation, backup and guarded migration approval.
- Existing NEWS row compatibility and reporter regression.
- RLS matrix: anon, member, granted Blog author A/B, Reporter, Center A/B, Content Moderator and Super Admin.
- SECURITY DEFINER search path, privilege, audit and function-signature review.
- Browser QA at Desktop/Tablet/390/320; metadata/schema/sitemap validation.
- Legal review for copyright, sponsored content, reviews, affiliate links and takedown/correction.

## 14. Official status

- NEWS EXPANSION: APPROVED
- BLOG: APPROVED
- GLOBAL CATEGORY V1: APPROVED (12)
- TRAVEL CATEGORY: INCLUDED
- VIDEO: EXTERNAL STREAMING ONLY
- ZERO-COST ARCHITECTURE: REQUIRED
- MOBILE FIRST: REQUIRED (Desktop, Tablet, 390 px, 320 px)
- REMOTE DB: UNCHANGED
- PRODUCTION: UNTOUCHED
