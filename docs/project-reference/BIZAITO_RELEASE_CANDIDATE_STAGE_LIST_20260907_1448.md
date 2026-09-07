# BIZAITO Release Candidate Stage List — 20260907_1448 KST

No Git add, commit, push, reset, clean, restore, checkout, rebase, or merge was executed.

## Critical configuration audit

- `next.config.ts`: RELEASE_REQUIRED. Its entire working-tree delta is the security-header/CSP and apex-to-www redirect foundation; no unrelated config hunks were found in this review.
- `.nvmrc` and `.node-version`: RELEASE_REQUIRED exact Node 24.19.0 pins.
- `package.json`: MIXED CHANGE. `engines.node = 24.x` is release-related, but the same file also contains a large pre-existing test-script expansion. Do not stage the whole file in this gate.
- No package lockfile, tsconfig, ESLint config, PostCSS/Tailwind config, Dockerfile, Vercel manifest, or runtime `.env` file is changed.

## Exact candidate list

STAGE_REQUIRED:

- `next.config.ts`
- `.nvmrc`
- `.node-version`
- `src/config/seo-indexability.ts`
- `src/lib/i18n/seo.ts`
- `src/app/layout.tsx`
- `src/app/robots.ts`
- `src/app/sitemap.ts`
- `src/app/news/[slug]/page.tsx`
- `src/app/[locale]/news/[slug]/page.tsx`
- `src/components/my/profile-share-card.tsx`
- `src/app/p/[username]/page.tsx`
- `src/app/globals.css`
- `src/app/login/page.tsx`
- `src/components/auth/email-login-form.tsx`
- `src/components/auth/signup-form.tsx`
- `src/components/auth/consent-section.tsx`
- `src/components/admin/admin-shell.tsx`
- `src/components/business-os/production-foundation-page.tsx`
- `src/components/business-os/business-os-control-center.tsx`
- `src/app/admin-preview/business-os/page.tsx`
- `src/app/brain/page.tsx`
- `src/app/professional/live-consulting/page.tsx`
- `src/app/deals/page.tsx`
- `src/app/deals/[id]/page.tsx`

STAGE_DEPENDENCY:

- `src/lib/business-os/adapters/local.ts`
- `src/lib/business-os/adapters/money-loop.ts`
- `src/lib/business-os/adapters/types.ts`
- `src/lib/business-os/attribution.ts`
- `src/lib/business-os/brain.ts`
- `src/lib/business-os/consulting.ts`
- `src/lib/business-os/contracts.ts`
- `src/lib/business-os/contracts/step4-contracts.ts`
- `src/lib/business-os/credit.ts`
- `src/lib/business-os/deal-room.ts`
- `src/lib/business-os/device-continuity.ts`
- `src/lib/business-os/entitlements.ts`
- `src/lib/business-os/errors/action-error.ts`
- `src/lib/business-os/evidence.ts`
- `src/lib/business-os/fixtures/step4-fixtures.ts`
- `src/lib/business-os/index.ts`
- `src/lib/business-os/professional.ts`
- `src/lib/business-os/report.ts`
- `src/lib/business-os/service-catalog.ts`
- `src/lib/business-os/value-ledger.ts`
- `scripts/test-premium-business-os-step4.mjs`
- `scripts/test-premium-business-os-foundation.mjs`
- `scripts/test-admin-preview.mjs`

STAGE_DOCUMENTATION:

- `docs/reports/BIZAITO_PRE_RELEASE_LOCAL_CLEANUP_20260907_1445.md`
- `docs/project-reference/BIZAITO_DEPLOYMENT_MANIFEST_20260907_1437.md`
- `docs/reports/BIZAITO_DEPLOYMENT_BLOCKER_RESOLUTION_20260907_1437.md`
- `docs/project-reference/BIZAITO_RELEASE_CANDIDATE_FILESET_20260907_1445.md`

DO_NOT_STAGE:

- `.project-memory/**` — local continuity material.
- `portable-demo/**` — portable demo artifact, not deployed application runtime.
- `docs/reports/GLOBAL_CLICK_AUDIT*.md` and JSON matrices — generated audit output; retain locally unless governance explicitly versions them.

REQUIRES_MANUAL_REVIEW:

- `package.json` — MIXED CHANGE; stage no whole-file add. Inspect `git diff -- package.json` and split only under explicit approval.
- `supabase/migrations/**`, `supabase/proposals/**`, recovery tooling — remote/operational scope and migration attribution are approval-gated.
- Every remaining D/F inventory path in the attached review report — preserved but out of focused commit scope.

## Proposed commands — DO NOT EXECUTE

No `git add` command is proposed because `package.json` is a required MIXED CHANGE. Once an owner approves either excluding package engines or an approved partial-index procedure, generate a new exact command list from the approved subset.

## Commit proposal

`feat: prepare bizaito pre-release foundation`

## Pre-commit plan

1. `git diff --cached --check`
2. `git diff --cached --name-status`
3. `git diff --cached --stat`
4. staged secret scan (no values printed)
5. `pnpm.cmd run check:type`
6. `pnpm.cmd run check:lint`
7. `pnpm.cmd run check:build`
8. `pnpm.cmd run test:business-os-step4`
9. `node --experimental-strip-types --test scripts/test-premium-business-os-foundation.mjs`
10. `pnpm.cmd run test:admin-preview`
11. `node scripts/audit-premium-frontend.mjs` and verify BROKEN 0 / MISSING 0.

## Immutable revision plan

After explicit approval and a focused commit, record commit SHA, parent SHA, branch, KST timestamp, staged file count, build/test outcome, snapshot path, and manifest SHA. A remote push remains a separate approval.
