# P1 synthetic event cleanup security review

Target is Clean TEST ref `gzmaxvukpgxkarenrdjy` only. The migration hard-codes the approved event primary key and permits its deletion only when the row also retains its P1 test route, event name, anonymous session, no user/entity link, and no attribution relation.

The append-only function is temporarily replaced within the same transaction, guarded by a transaction-local setting and the same exact primary key and fixture constraints. It is restored to its original unconditional `APPEND_ONLY_DATA` behavior before commit. No policy, grant, RPC, generic maintenance function, or persistent bypass is introduced. If any precondition, delete count, or statement fails, the transaction rolls back and the original protection remains in effect.

The rollback restores only the unconditional append-only function. It never recreates the removed synthetic event or its sensitive test payload.
