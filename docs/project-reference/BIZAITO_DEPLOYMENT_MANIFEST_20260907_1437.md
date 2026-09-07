# BIZAITO Deployment Manifest — 20260907_1437 KST

Status: `LOCAL RELEASE CANDIDATE MANIFEST — NO DEPLOYMENT AUTHORIZATION`

## Deployment target and domain

| Field | Decision / evidence |
|---|---|
| Primary Domain | `https://www.bizaito.com` |
| Apex policy | `https://bizaito.com/:path*` → permanent redirect to `https://www.bizaito.com/:path*` |
| Provider | `UNKNOWN`; no provider manifest, project ID, CI deploy workflow, container definition, or authoritative deployment record exists |
| Proposal | Vercel, project name `bizaito-web`; proposal only, no project created |
| Preview strategy | immutable deployment per approved Git commit/PR, isolated Preview ENV, provider URL only until DNS/Auth callbacks are approved |
| Production strategy | promote the exact Preview-verified commit; `www.bizaito.com` primary, apex redirect |
| Environment separation | Local / Preview / Production credentials and callback allowlists must be distinct; never copy service-role values into public variables |
| Rollback | provider immutable deployment rollback to last verified release; database rollback is separate and approval-gated |

The Vercel proposal follows the repository's Next.js 16.3.2 App Router shape and README guidance, but it is not evidence that a provider or project has already been chosen.

## Release candidate file set

Baseline: branch `fix/news-reporter-identity`, HEAD `c42e3d2d164888ec27ddbd211fa72e7b1b26abe2`, dirty tree preserved. At evidence time: 79 tracked modifications and 275 untracked paths. The historical HEAD alone is not the candidate.

This manifest fixes the deployment-blocker delta below. The wider existing BIZAITO product tree remains a separate include/exclude review queue; user-authored and product changes cannot be reliably attributed from Git state alone and were not rewritten or discarded.

| Candidate path | SHA-256 |
|---|---|
| `next.config.ts` | `332E3B361173487D6E3AF5B191C0C09D48D0899B0B7EBE709F86B043993923C5` |
| `package.json` | `4B161DE36721552899857BC6550004706500029CFB1C5CFBE9D4F0A7F39F8BD8` |
| `.nvmrc` | `7E8A2FA94951112B894A3DBE3D05EFEF5E9263741FA49125F0A70F40FEDAB4CC` |
| `.node-version` | `7E8A2FA94951112B894A3DBE3D05EFEF5E9263741FA49125F0A70F40FEDAB4CC` |
| `src/config/seo-indexability.ts` | `94D74424A09B0BF28E7388E761622D1A235C3422D8FA8841312369527071C312` |
| `src/lib/i18n/seo.ts` | `34A72EFD4B87645748CB78F2B1950C25E401A1059F1DC8C4A99F5BE4CA0DCBD8` |
| `src/app/layout.tsx` | `DCE50CB366548A4ADD42F1470E2290094EEF97E1877E44C6316E9CE16399FC08` |
| `src/app/news/[slug]/page.tsx` | `BB94E989F2FC69664AB7C0063FB61A45E28C8551277966F39C2F1E6B845B4105` |
| `src/components/my/profile-share-card.tsx` | `4BED656AC26F549175E997EB66E9E906249A28808E136CAAA39C962D97EBFF7B` |
| `src/app/p/[username]/page.tsx` | `67D717018652F088CFE1E345A4F6B177E1F4B7B38E85B2EBFCA9DAB376E7A24A` |
| `src/components/business-os/production-foundation-page.tsx` | `67E1D7FA1AF34A54AED481FFE56A9711EAB6D4F2F421ED382C9EA4C15BBFD29C` |
| `src/app/brain/page.tsx` | `42A4622E9BA1FDD085086794630685EA9084B6AF8A5F27CD4F3E52D51B293998` |
| `src/app/professional/live-consulting/page.tsx` | `8317F01E88FF78503B74274B9F7BBE9A656F0E63DA95FD7631DFB2ED2EA7E639` |
| `src/app/deals/page.tsx` | `014DBB7A041DA258C6ECDFEDAA304F2EDA13BDB0887D6EC70998AF1262EA8BC5` |
| `src/app/deals/[id]/page.tsx` | `C102AAB3B46FBC346B6795F3BAB731BF289287E3E2CFDFB19BD179735A0C05E1` |

Include candidate: the complete reviewed product source required by the 124-path successful build, after explicit staged-file review. Exclude candidate: `.project-memory/`, local/backup artifacts, `portable-demo/` unless separately approved, generated historical reports not needed by release, Supabase proposals/migrations not explicitly approved for deployment, and any credential-bearing local files. No commit was created.

## Environment matrix

Values were not printed. “Local present” does not prove Preview/Production configuration.

| Name | Scope | Preview | Production | Secret | Source | Current status |
|---|---|---|---|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | public canonical/callback origin | REQUIRED | REQUIRED | no | hosting ENV | local example/fallback only; remote unverified |
| `NEXT_PUBLIC_SUPABASE_URL` | public Auth/data endpoint | REQUIRED | REQUIRED | no | Supabase project | locally configured; remote unverified |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | public browser key | REQUIRED | REQUIRED | no | Supabase project | locally configured; remote unverified |
| `SUPABASE_SERVICE_ROLE_KEY` | server-only admin/recovery | FEATURE REQUIRED | FEATURE REQUIRED | yes | Supabase project | locally configured; remote unverified |
| `GOOGLE_CALENDAR_CLIENT_ID` | server-only optional calendar | DEFERRED | DEFERRED | no | Google console | locally absent |
| `GOOGLE_CALENDAR_CLIENT_SECRET` | server-only optional calendar | DEFERRED | DEFERRED | yes | Google console | locally absent |
| `CALENDAR_TOKEN_ENCRYPTION_KEY` | server-only token vault | DEFERRED | DEFERRED | yes | approved secret generator | locally absent |
| `RESEND_API_KEY` | server-only email | DEFERRED | DEFERRED | yes | Resend | locally absent |
| `RECOVERY_EMAIL_FROM` | server-only sender | DEFERRED | DEFERRED | no | verified email domain | locally absent |
| `ACCOUNT_RECOVERY_HMAC_KEY` | server-only recovery | DEFERRED | DEFERRED | yes | approved secret generator | locally absent |
| `OPENAI_API_KEY` | server-only AI provider | DEFERRED | DEFERRED | yes | OpenAI project | locally absent |
| `OPENAI_MODEL` | server-only model config | DEFERRED | DEFERRED | no | application config | locally absent |
| `BIZAITO_ADSENSE_PUBLISHER_ID` + slot variables | server-only optional ads | DEFERRED | DEFERRED | no | AdSense | absent/undocumented; ads remain disabled |
| `BIZAITO_*_ROOT` recovery paths | local tooling only | NOT USED | NOT USED | no | local filesystem | provider ENV excluded |

OAuth/Supabase Auth redirect proposal: Preview gets only its approved HTTPS provider URL; Production allowlist gets `https://www.bizaito.com/auth/callback` and provider-specific callback paths after review. Email callbacks use the same canonical origin. No remote Auth/OAuth/DNS change was made.

## Runtime and security headers

- Node: observed and tested `v24.19.0`; exact local pins in `.nvmrc` and `.node-version`, provider-compatible range `24.x` in `package.json#engines`.
- CSP: same-origin default; Supabase HTTPS/WSS only for connect, Supabase images only, objects/frames denied, same-origin forms/base. Development alone permits `unsafe-eval`; Production adds `upgrade-insecure-requests`.
- Headers: HSTS 2 years with subdomains/preload, `nosniff`, strict-origin referrer policy, restrictive Permissions Policy, `frame-ancestors 'none'`, and legacy `X-Frame-Options: DENY` defense in depth.
- Local HTTP evidence returned CSP, Referrer-Policy, X-Content-Type-Options, X-Frame-Options, and Permissions-Policy. HSTS is configured but Next.js intentionally omits it on local HTTP response behavior; verify over Preview HTTPS.

## Responsive evidence

Browser-rendered matrix attempted: 12 routes × widths 1440, 1280, 1024, 768, 390, 320 = 72 combinations. Routes: `/`, `/login`, `/signup`, `/my`, `/business`, `/pro`, `/market`, `/admin-preview/business-os`, `/brain`, `/professional/live-consulting`, `/deals`, `/deals/demo`.

- Successful measurements: 69/72; browser navigation timed out for three isolated combinations (`/admin-preview/business-os` at 1280, `/signup` at 1024, `/` at 768). Each timed-out route rendered successfully at the other five widths.
- Page-level horizontal overflow: 0/69 successful measurements. This is strong coverage, not a claim about the three timed-out combinations.
- Navigation and primary content landmarks: present in all observed public pages; `/my` rendered its current unauthenticated shell state and did not expose an H1.
- Business OS table: contained horizontal scroll at 1024 and below; no document overflow.
- CTA layout and new DEMO cards: visible without document overflow down to 320.
- Touch-target audit: FAIL. Login showed 7, Signup 16, and common route shells 2–7 visible controls below 44×44 in sampled states. Exact semantic importance needs follow-up, but readiness cannot be claimed.
- Modal-specific evidence: no modal was opened; no critical modal is part of the tested default states.

## Production-facing routes and truthful state

| Route | State |
|---|---|
| `/brain` | DEMO foundation; no agent/tool/customer data execution |
| `/professional/live-consulting` | DEMO foundation; no booking/video/expert assignment/contact/payment |
| `/deals` | DEMO foundation; no proposal/contract/file/payment/settlement persistence |
| `/deals/[id]` | SYNTHETIC detail; URL ID is explicitly not a real record |

Known Mock/Coming behavior remains mandatory. No fake LIVE, revenue, contract, payment, settlement, or external communication is represented.

## Verification and smoke plan

- TypeScript: PASS.
- ESLint: PASS.
- Production build: PASS, 124 paths.
- Business OS STEP 4: PASS, 26/26.
- `git diff --check`: PASS; only line-ending warnings.
- Click Audit: 488 actions; CONNECTED 327, MOCK 52, COMING 109, BROKEN 0, MISSING 0.

Preview smoke after approval: record immutable commit/deployment/runtime and ENV name presence; check HTTPS headers, canonical/robots/sitemap/apex redirect, 200/redirect/403/404 semantics, console/network failures, Auth and tenant denial with approved synthetic accounts, all six widths, touch targets and table scrolling. Never execute real payment, settlement, email, external agent, remote DB or permission change.

## Final judgment

| Gate | Result |
|---|---|
| HOSTING TARGET | UNKNOWN |
| RELEASE REVISION | APPROVAL REQUIRED |
| ENV | PARTIAL |
| RESPONSIVE | NOT READY |
| SECURITY HEADERS | READY locally; HTTPS verification pending |
| NODE RUNTIME | READY locally |
| ROUTES | READY as truthful DEMO foundations |
| DOMAIN | NOT READY; primary policy is fixed, but one dense localized NEWS source still contains apex absolute URLs and remote DNS/Auth is pending |
| PREVIEW READY | NO |
| PRODUCTION READY | NO |

Rollback point: `C:\BIZAITO_BACKUP\readable\2026-09-07\1400`. Git reset/clean/restore is prohibited. Approval queue: choose provider/project, approve an explicitly reviewed local commit, configure Preview ENV and callbacks, repair/retest touch targets, then separately approve Preview deployment. Production requires a later independent approval.
