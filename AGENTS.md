<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# BIZAITO Operating Rules

## Founder Philosophy product gate

- Treat `docs/project-reference/FOUNDER_PHILOSOPHY.md` as the highest product principle and use `PRODUCT_REVIEW_TEMPLATE.md` before widening product scope.
- Start from a real human problem, connect information to a clear next action, preserve HELP access and user choice, and prefer verified evidence over AI certainty.
- Reject fake revenue, reviews, urgency, hidden costs, dark patterns, forced lock-in, and high-risk AI decisions without human verification.
- Score new features against customer problem, Activation/return, useful DATA, outcome/revenue, and Seller OS connection. Safety, honesty, privacy purpose, and user autonomy are hard blockers regardless of score.

## Start every task safely

- Before acting, inspect the current branch, `HEAD`, and `git status --short --branch`.
- Preserve unrelated worktree changes. Do not overwrite, delete, reset, clean, restore, rebase, or force-update work the user did not explicitly target.
- Interpret short requests such as “다음 작업 진행”, “검증”, “백업”, and “MVP 다음 게이트” using this file, the current Git state, and the relevant files under `docs/project-reference/`.
- Complete safe, in-scope work in one pass: analyze → implement → test → audit → concise report. Stop only at a meaningful approval boundary or a real blocker.
- On Windows, use `pnpm.cmd` for project scripts. Do not invent scripts or commands; inspect `package.json` first.

## Default quality gates

For code changes, run the applicable real scripts before proposing a commit:

```powershell
pnpm.cmd run check:type
pnpm.cmd run check:lint
pnpm.cmd run check:build
git diff --check
```

- Run the relevant regression tests in `scripts/test-*.mjs` for the changed domain. NEWS/reporter changes must include the applicable NEWS, Clean Reporter, and reporter-authority tests.
- For UI changes, verify Desktop, Tablet, 390 px, and 320 px layouts using rendered evidence. Audit the user flow, visual design, accessibility/overflow, and the relevant business-model claims; do not claim a viewport was checked without evidence.
- Report PASS/FAIL and only material blockers concisely. Mention pre-existing warnings separately from new failures.

## Autonomous delivery loop

- Treat an in-scope request as authorization to complete the smallest safe unit end to end: **analyze → implement → test → security audit → regression validation → next safe task**.
- After a safe unit passes, continue with the next directly dependent safe task without asking for routine confirmation. Make small reversible choices from the repository conventions, roadmap, and available evidence; record material assumptions in the final report.
- Choose the next task from the current MVP gate, not from speculative product expansion. Prefer work that reduces a concrete release blocker, has an objective completion condition, and does not widen data, permission, financial, or external-service scope.
- If implementation is not currently safe, continue with the adjacent safe work instead: static analysis, compatibility audit, tests, security review, regression coverage, or credential-free documentation. Do not use “blocked” as a reason to stop while such work remains.
- Before ending a task, check whether a directly dependent safe action remains. Stop only at an approval gate, after a genuine external dependency is exhausted, or when the requested scope is complete.

### Approval gates — stop only here

Kris's explicit approval is required before any of the following:

- Remote DB write, migration apply, migration repair, RLS/ACL/RPC alteration, Auth mutation, or a backup/restore operation that changes external state.
- Any Production BIZAITO change.
- Deletion, reset, `clean`, restore, force operation, retention cleanup, or other destructive/irreversible action.
- GitHub push, PR creation/update, merge, or any other remote Git change.
- Real payment, refund, settlement, payout, invoice, or financial execution.
- Core permission/role elevation or reduction, including administrator bootstrap and access-control changes.
- Creating, rotating, entering, exporting, or changing a secret, key, token, password, credential, or provider configuration.
- Any other action that is materially irreversible, externally chargeable, or changes data/authority outside the local worktree.

At an approval gate, stop and report exactly:

```text
APPROVAL REQUIRED:
REASON:
NEXT ACTION:
RISK:
ROLLBACK:
```

Do not request approval for read-only investigation, code analysis, local code or documentation changes, local preview, TypeScript/lint/build/tests, static security audit, or other reversible local work.

## Git and delivery

- Work on a focused feature branch based on the requested or current approved base. Keep one concern per branch and use a PR for integration.
- Never push directly to `master`. Never force-push. Do not merge, rebase, reset, clean, or restore unless the user explicitly authorizes that exact operation.
- Stage files explicitly; never use `git add .` or `git add -A`.
- Review staged files and `git diff --cached --check` before a local commit. Push, PR creation, merge, and any remote Git change require explicit user approval.
- Do not expose, create, stage, commit, or print secret values, service-role keys, passwords, tokens, private keys, or credential-bearing URLs. `.env.example` may contain empty placeholders only.

## Supabase, data, and backup safety

- Remote DB writes, `supabase db push`, `supabase migration up`, RLS/ACL changes, RPC changes, Auth changes, and migration application are forbidden without explicit approval for the exact target project and migration.
- Production BIZAITO requires separate, explicit approval. Confirm the linked project ref immediately before every remote command; do not infer the target from a name.
- For migration work, first run local/static security review: migration history/schema compatibility where authorized, destructive SQL scan, RLS/privilege/function-signature review, and relevant regression tests. Do not apply a migration merely because static checks pass.
- Use the existing guarded workflow only when explicitly approved: `pnpm.cmd run db:preflight`, verified backup commands, and `pnpm.cmd run db:safe-apply` with its required approval token. Never bypass it with raw apply commands.
- Treat “백업” as a request to inspect `pnpm.cmd run recovery:status` or `pnpm.cmd run db:backup-status` first. Creating a backup, retention cleanup, restore, or scheduled-task change needs explicit approval.
- Never weaken RLS. Never automatically execute real payout, settlement, permission elevation, deletion, retention cleanup, rollback, or restore.
- Put transient audit/dump files only in `%TEMP%`; keep approved database backup evidence under the configured backup root, never in the repository.

## NEWS / Clean Reporter invariants

- Canonical reporter verification is `verification_status = 'verified'`. Never use article `APPROVED` as reporter verification.
- Article editorial states (`APPROVED`, `PUBLISHED`, and workflow states) and reporter verification states are separate domains and must never be conflated.
- `public.reporters.id` is a reporter UUID; `auth.uid()` and `public.profiles.id` are profile/user UUIDs. Verify profile ownership first, then compare reporter-owned records with a validated `reporter_row.id` or `article_row.reporter_id`.
- Preserve the meaning of Clean Reporter disclosure and attestation policy. Bind attestations to the article version and policy version; do not weaken required confirmations.
- Preserve Editor/Admin approve/publish authority boundaries. Review every related RLS policy, RPC signature, `SECURITY DEFINER` search path, and grant/revoke change for least privilege.

## MVP gate behavior

- For “MVP 다음 게이트”, read the relevant current roadmap/checkpoint under `docs/project-reference/` and inspect the implementation state before choosing work.
- Prefer the smallest unblocked, testable scope. Do not silently expand into payments, real integrations, production data, external spend, permissions, or irreversible operations.
- Perform safe local implementation and validation together; stop for approval before any external, production, financial, Auth, DB, or destructive boundary.
