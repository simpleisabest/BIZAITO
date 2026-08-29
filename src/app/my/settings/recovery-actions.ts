"use server";

import { revalidatePath } from "next/cache";

import {
  hashSubmittedRecoveryCode,
  issueRecoveryChallenge,
} from "@/lib/auth/recovery-challenge-server";
import { isValidRecoveryEmail, normalizeRecoveryEmail } from "@/lib/auth/recovery-contact";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export type RecoveryEmailState = Readonly<{
  challengeId?: string;
  message: string;
  status: "error" | "idle" | "sent" | "verified";
}>;

export async function requestRecoveryEmail(
  _previousState: RecoveryEmailState,
  formData: FormData,
): Promise<RecoveryEmailState> {
  const input = formData.get("recoveryEmail");
  const recoveryEmail = typeof input === "string" ? normalizeRecoveryEmail(input) : "";
  if (!isValidRecoveryEmail(recoveryEmail)) return errorState("올바른 이메일 주소를 입력해 주세요.");

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) return errorState("로그인 세션을 다시 확인해 주세요.");
    if (normalizeRecoveryEmail(data.user.email ?? "") === recoveryEmail) {
      return errorState("현재 로그인 이메일과 다른 이메일을 입력해 주세요.");
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("account_status")
      .eq("id", data.user.id)
      .maybeSingle();
    if (profile?.account_status !== "active") {
      return errorState("활성화된 회원만 복구 이메일을 등록할 수 있습니다.");
    }

    const issued = await issueRecoveryChallenge({
      destination: recoveryEmail,
      purpose: "register_recovery_email",
      userId: data.user.id,
    });
    if (issued.status === "rate_limited") return errorState("요청이 많습니다. 잠시 후 다시 시도해 주세요.");
    if (issued.status !== "sent") return errorState("인증 메일을 보내지 못했습니다. 잠시 후 다시 시도해 주세요.");
    return {
      challengeId: issued.challengeId,
      message: "입력한 복구 이메일로 10분 동안 유효한 인증코드를 보냈습니다.",
      status: "sent",
    };
  } catch {
    return errorState("네트워크 상태를 확인하고 잠시 후 다시 시도해 주세요.");
  }
}

export async function verifyRecoveryEmail(
  _previousState: RecoveryEmailState,
  formData: FormData,
): Promise<RecoveryEmailState> {
  const challengeId = formData.get("challengeId");
  const code = formData.get("verificationCode");
  if (typeof challengeId !== "string" || typeof code !== "string" || !/^\d{6}$/.test(code)) {
    return errorState("6자리 인증코드를 확인해 주세요.");
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) return errorState("로그인 세션을 다시 확인해 주세요.");

    const admin = createAdminClient();
    const { data: consumed, error: consumeError } = await admin.rpc(
      "consume_account_recovery_challenge",
      {
        challenge_id_value: challengeId,
        expected_user_id_value: data.user.id,
        purpose_value: "register_recovery_email",
        token_hash_value: hashSubmittedRecoveryCode(challengeId, code),
      },
    );
    const result = Array.isArray(consumed) ? consumed[0] : null;
    if (consumeError || result?.recovery_user_id !== data.user.id) {
      return errorState("인증코드가 올바르지 않거나 만료되었습니다.");
    }

    revalidatePath("/my/settings");
    return { message: "복구 이메일 인증이 완료되었습니다.", status: "verified" };
  } catch {
    return errorState("인증을 완료하지 못했습니다. 잠시 후 다시 시도해 주세요.");
  }
}

function errorState(message: string): RecoveryEmailState {
  return { message, status: "error" };
}
