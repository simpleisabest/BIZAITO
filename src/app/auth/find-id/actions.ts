"use server";

import {
  hashSubmittedRecoveryCode,
  issueRecoveryChallenge,
} from "@/lib/auth/recovery-challenge-server";
import { isValidRecoveryEmail, maskEmail, normalizeRecoveryEmail } from "@/lib/auth/recovery-contact";
import { createAdminClient } from "@/lib/supabase/admin";

export type FindIdState = Readonly<{
  challengeId?: string;
  maskedLoginEmail?: string;
  message: string;
  status: "error" | "idle" | "sent" | "verified";
}>;

export async function requestFindIdCode(
  _previousState: FindIdState,
  formData: FormData,
): Promise<FindIdState> {
  const input = formData.get("recoveryEmail");
  const recoveryEmail = typeof input === "string" ? normalizeRecoveryEmail(input) : "";
  if (!isValidRecoveryEmail(recoveryEmail)) return errorState("올바른 이메일 주소를 입력해 주세요.");

  try {
    const admin = createAdminClient();
    const { data: contact } = await admin
      .from("account_recovery_contacts")
      .select("id, user_id")
      .eq("contact_type", "recovery_email")
      .eq("contact_value_normalized", recoveryEmail)
      .eq("is_verified", true)
      .maybeSingle();
    const issued = await issueRecoveryChallenge({
      contactId: contact?.id ?? null,
      destination: recoveryEmail,
      purpose: "find_login_email",
      userId: contact?.user_id ?? null,
    });
    if (issued.status === "rate_limited") return errorState("요청이 많습니다. 잠시 후 다시 시도해 주세요.");
    if (issued.status !== "sent") return errorState("인증 메일을 보내지 못했습니다. 잠시 후 다시 시도해 주세요.");
    return {
      challengeId: issued.challengeId,
      message: "입력한 이메일로 10분 동안 유효한 인증코드를 보냈습니다.",
      status: "sent",
    };
  } catch {
    return errorState("네트워크 상태를 확인하고 잠시 후 다시 시도해 주세요.");
  }
}

export async function verifyFindIdCode(
  _previousState: FindIdState,
  formData: FormData,
): Promise<FindIdState> {
  const challengeId = formData.get("challengeId");
  const code = formData.get("verificationCode");
  if (typeof challengeId !== "string" || typeof code !== "string" || !/^\d{6}$/.test(code)) {
    return errorState("6자리 인증코드를 확인해 주세요.");
  }

  try {
    const admin = createAdminClient();
    const { data: consumed, error } = await admin.rpc("consume_account_recovery_challenge", {
      challenge_id_value: challengeId,
      expected_user_id_value: null,
      purpose_value: "find_login_email",
      token_hash_value: hashSubmittedRecoveryCode(challengeId, code),
    });
    const result = Array.isArray(consumed) ? consumed[0] : null;
    if (error || !result) return errorState("인증코드가 올바르지 않거나 만료되었습니다.");
    if (!result.recovery_user_id) {
      return { message: "인증된 복구 이메일과 연결된 계정을 확인하지 못했습니다.", status: "verified" };
    }

    const { data: authUser, error: userError } = await admin.auth.admin.getUserById(
      result.recovery_user_id,
    );
    if (userError || !authUser.user.email) {
      return { message: "연결된 계정 정보를 확인하지 못했습니다.", status: "verified" };
    }
    return {
      maskedLoginEmail: maskEmail(authUser.user.email),
      message: "복구 이메일 소유 확인이 완료되었습니다.",
      status: "verified",
    };
  } catch {
    return errorState("계정 정보를 확인하지 못했습니다. 잠시 후 다시 시도해 주세요.");
  }
}

function errorState(message: string): FindIdState {
  return { message, status: "error" };
}
