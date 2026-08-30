# CENTER-00 Cross-Tenant Security Review

> Local/static review only. Remote enforcement and deployed ACLs were not tested.

| Attack vector | Local result | Evidence / limitation |
| --- | --- | --- |
| Center UUID changed in URL | PASS | Requested UUID must match the server-returned context row. |
| Hidden `center_id` changed | PASS | The value is a locator; DB membership and permission are re-derived. |
| Browser request modified | PASS | No client role or center scope is accepted as authority. |
| Guessed center UUID | PASS | `has_center_permission` requires global SUPER_ADMIN or exact active membership. |
| Another center slug | PASS | Slug is never used as an authorization predicate. |
| Membership self-insert | PASS | No authenticated INSERT grant or INSERT policy exists. |
| Membership role/status alteration | PASS | No authenticated UPDATE grant or UPDATE policy exists. |
| Inactive membership reuse | PASS | Context and RLS require `membership.status = 'active'`. |
| Suspended/pending-deletion account | PASS | All context paths require `profiles.account_status = 'active'`. |
| Direct center RPC call | PASS | Read and mutation RPCs derive `auth.uid()`, require an Active profile, and re-check exact-center permissions. |
| Direct Supabase table query | NOT TESTABLE LOCALLY | Static ACL/RLS is restrictive; actual Remote ACL was not queried. |
| Membership UUID guessing | PASS | The status RPC loads the membership but authorizes against its server-derived `center_id`; a UUID is not authority. |
| Approval reference forgery | NOT TESTABLE LOCALLY | Syntax and audit capture are enforced, but no approved-workflow record exists yet to authenticate the reference. |
| Server Action/API direct invocation | PASS | No CENTER-00 action or API route exists; direct RPC use still passes database authorization. Future endpoints require separate tests. |
| SECURITY DEFINER ownership/bypass | NOT TESTABLE LOCALLY | Fixed search paths and grants pass static checks; Remote owners/ACLs are unverified. |
| Concurrent final-manager removal | PASS | RPC paths take a center-wide transaction advisory lock before mutation; the table trigger also enforces the invariant for every update/delete path. |

No scenario was marked PASS solely from an assumed Remote state. PASS entries
refer to implemented code/static controls. Remote ACL, drift, migration history,
and recovery readiness remain deployment gates.
