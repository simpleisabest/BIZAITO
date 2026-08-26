# BIZAITO Development Safety & Checkpoints

## Golden Baseline

Baseline name: `BIZAITO-CURRENT-STABLE-BASELINE`

Recorded: 2026-08-26 (Asia/Seoul)

- Branch: `master`
- Commit: `0dc3ddc`
- Working tree: pre-existing extensive uncommitted changes; these are preserved and are not treated as this checkpoint's changes.
- Local Supabase: health endpoint verified at `http://127.0.0.1:54321/auth/v1/health` (HTTP 200).
- Web app: existing local Next server verified at `http://localhost:3000` (HTTP 200).
- Environment: variable names/configuration are not recorded with values; secrets and tokens are never written here.
- Database: no remote/production connection or mutation is permitted by this checkpoint.
- Quality baseline: run `npm run check` before and after high-risk work.

## Commands

- `npm run check`: TypeScript, ESLint, production build, and `git diff --check` in sequence.
- `npm run check:type`: TypeScript only.
- `npm run check:lint`: ESLint only.
- `npm run check:build`: production build only.
- `npm run check:diff`: whitespace check only.

## Risk levels

- LOW: isolated copy or single-page presentation changes.
- MEDIUM: shared components, layout, header, navigation, theme.
- HIGH: Auth, DB/migrations, API, payments, referrals, permissions.

HIGH changes require a pre-work and post-work checkpoint. A regression stops feature work until recovery is complete.

## Recovery

1. Stop the active feature work.
2. Record the failing command and affected files as a pre-existing or introduced issue.
3. Restore only the introduced changes using the team's approved version-control workflow; do not reset or delete unrelated user work.
4. Re-run `npm run check` and the affected manual E2E checklist.
5. Report the checkpoint used for recovery before continuing.

## Regression checklist

Google/Kakao/Email Auth, callback/session, consent, profile/photo/update, MY BIZAITO, referral/share, settings/theme, calendar/CRM/notifications, logout/account deletion, header/search/navigation, and mobile widths 360/375/390/430/768/1024/1440.

External provider actions remain manual; no fake PASS is recorded.
