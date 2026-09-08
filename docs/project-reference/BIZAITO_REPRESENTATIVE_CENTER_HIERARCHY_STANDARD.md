# BIZAITO Representative Center Hierarchy Standard V1

## Inventory result

| Contract | Result | Evidence |
|---|---|---|
| `centers.code` | REUSE | Existing unique lowercase code, 3–40 chars |
| operational `center_type` | REUSE | `physical / digital / partner`; hierarchy meaning으로 변경 금지 |
| Center status/region/name | REUSE | Existing `centers` columns |
| Membership | REUSE | `center_memberships` |
| Roles | EXTEND | Existing `center_manager / center_staff`; Representative Manager missing |
| Permissions | EXTEND | Existing `center.*`; child-summary permission missing |
| Context RPC | REUSE + EXTEND | Existing current/access RPC; representative child summary missing |
| Membership RPC | REUSE; REPRESENTATIVE BOOTSTRAP MISSING | Existing assignment RPC rejects new role |
| Parent relation | MISSING | `parent_center_id` absent |
| Last Manager | REUSE / ACTOR E2E REQUIRED | Existing trigger |

## Proposed model

- `center_type`: operational type, unchanged
- `hierarchy_type`: `representative | center`
- `parent_center_id`: optional direct representative parent
- Code examples follow current validation: `biz-hq-001`, `biz-seo-001`, `biz-icn-001`

`CENTER CODE ≠ PERMISSION`. Authorization remains Identity → Membership → Role → Permission → Server/RLS.

## Scope

Representative Manager may read its representative center and explicitly authorized direct-child summaries. It does not automatically receive child customer, member, sales, revenue, settlement or settings access. General Center Manager never inherits Representative or Super Admin authority.

## Bootstrap gate

Center create/activation and Representative Manager bootstrap are not applied. Before real bootstrap, exact target project, initial representative center identity, approval reference, first/last manager invariants, audit event and rollback must receive explicit approval.

## Revenue

Representative hierarchy creates no Revenue Split. `CONTENT_REVENUE_V1` remains exactly `CONTENT_SALE`, `EDUCATION_FEE`, `MARKETPLACE_TRANSACTION` and exactly-once distribution.
