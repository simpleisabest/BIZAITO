# BIZAITO SEO Indexing Standard

Status: `APPROVED — LOCAL FOUNDATION`

`PUBLIC → CANONICAL → METADATA → SITEMAP → INTERNAL LINK → SEARCH DISCOVERY`

## Contract

- Sitemap inclusion is allowlist-based through `src/config/seo-indexability.ts`; route existence alone never implies indexability.
- Only real public, canonical, useful and non-preview content is included. Draft, private, auth, admin, preview, synthetic, internal search and parameter URLs are excluded.
- Absolute URLs use `NEXT_PUBLIC_SITE_URL`; `https://bizaito.com` is the established local fallback and must be verified before Production.
- `lastModified` is emitted only from an evidence field such as published content `updatedAt`; request time is never substituted.
- Sitemap exclusion is not access control. Auth, permissions and RLS remain authoritative.
- Capability Registry and Sitemap remain separate sources for separate purposes.

## Current canonical policy

- Plain `/` is the canonical Home.
- Korean Help has canonical `/ko/help` and `/ko/help/{slug}` because its source catalog is Korean.
- Other locale Help renderings remain noindex until translated source content is independently approved.
- Plain/localized NEWS duplicates remain excluded until a canonical content listing contract exposes only real published, non-demo records.
- Public profiles, marketplace items, academy details, businesses and centers require an enumerable public-status source before sitemap admission.

## Scale and failure

Use the framework `sitemap.ts` convention and a single cached sitemap at current scale. Split with Next.js `generateSitemaps` only near operational URL limits. External content failure must degrade by omitting that source rather than failing the public application; database-backed inclusion requires a reviewed cached listing adapter.

Google Search Console, Bing Webmaster Tools, Production deployment and external ownership verification are separately approved operations.
