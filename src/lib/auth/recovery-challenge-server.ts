import "server-only";

import { randomUUID } from "node:crypto";

import {
  createRecoveryCode,
  hashRecoveryValue,
  recoveryChallengeLifetimeMinutes,
  sendRecoveryVerificationEmail,
} from "@/lib/auth/recovery-contact";
import { createAdminClient } from "@/lib/supabase/admin";

export type RecoveryChallengePurpose = "find_login_email" | "register_recovery_email";

export async function issueRecoveryChallenge({
  contactId = null,
  destination,
  purpose,
  userId = null,
}: {
  contactId?: string | null;
  destination: string;
  purpose: RecoveryChallengePurpose;
  userId?: string | null;
}) {
  const admin = createAdminClient();
  const destinationHash = hashRecoveryValue(destination, "destination");
  const hourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const minuteAgo = new Date(Date.now() - 60 * 1000).toISOString();
  const { data: recent, error: rateError } = await admin
    .from("account_recovery_challenges")
    .select("created_at")
    .eq("destination_hash", destinationHash)
    .eq("purpose", purpose)
    .gte("created_at", hourAgo)
    .order("created_at", { ascending: false })
    .limit(5);

  if (rateError) return { status: "failed" as const };
  if ((recent?.length ?? 0) >= 5 || (recent?.[0]?.created_at ?? "") >= minuteAgo) {
    return { status: "rate_limited" as const };
  }

  const challengeId = randomUUID();
  const code = createRecoveryCode();
  const expiresAt = new Date(
    Date.now() + recoveryChallengeLifetimeMinutes * 60 * 1000,
  ).toISOString();
  const { error: insertError } = await admin.from("account_recovery_challenges").insert({
    contact_id: contactId,
    destination_hash: destinationHash,
    destination_value: purpose === "register_recovery_email" ? destination : null,
    expires_at: expiresAt,
    id: challengeId,
    purpose,
    token_hash: hashRecoveryValue(`${challengeId}:${code}`, "token"),
    user_id: userId,
  });
  if (insertError) return { status: "failed" as const };

  try {
    await sendRecoveryVerificationEmail({ code, destination, purpose });
    return { challengeId, status: "sent" as const };
  } catch {
    await admin
      .from("account_recovery_challenges")
      .update({ consumed_at: new Date().toISOString() })
      .eq("id", challengeId);
    return { status: "failed" as const };
  }
}

export function hashSubmittedRecoveryCode(challengeId: string, code: string) {
  return hashRecoveryValue(`${challengeId}:${code}`, "token");
}
