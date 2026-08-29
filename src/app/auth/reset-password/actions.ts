"use server";

import { cookies } from "next/headers";

import {
  passwordRecoveryCookieName,
  verifyPasswordRecoveryMarker,
} from "@/lib/auth/password-recovery";
import { createClient } from "@/lib/supabase/server";

export type ResetPasswordState = Readonly<{ message: string; success: boolean }>;

export async function updateRecoveredPassword(
  _previousState: ResetPasswordState,
  formData: FormData,
): Promise<ResetPasswordState> {
  const password = formData.get("password");
  const confirmation = formData.get("passwordConfirmation");

  if (typeof password !== "string" || password.length < 8) {
    return { message: "새 비밀번호를 8자 이상 입력해 주세요.", success: false };
  }
  if (password !== confirmation) {
    return { message: "새 비밀번호가 서로 일치하지 않습니다.", success: false };
  }

  const cookieStore = await cookies();
  const recoveryMarker = cookieStore.get(passwordRecoveryCookieName)?.value;
  if (!recoveryMarker) {
    return { message: "비밀번호 재설정 링크가 만료되었거나 유효하지 않습니다.", success: false };
  }

  try {
    const supabase = await createClient();
    const { data, error: userError } = await supabase.auth.getUser();
    if (
      userError ||
      !data.user ||
      !verifyPasswordRecoveryMarker(recoveryMarker, data.user.id)
    ) {
      return { message: "비밀번호 재설정 세션이 만료되었거나 유효하지 않습니다.", success: false };
    }

    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      if (error.status === 429) {
        return { message: "요청이 많습니다. 잠시 후 다시 시도해 주세요.", success: false };
      }
      if (error.code === "weak_password") {
        return { message: "비밀번호가 보안 요구사항을 충족하지 않습니다.", success: false };
      }
      return { message: "비밀번호를 변경하지 못했습니다. 재설정 링크를 다시 요청해 주세요.", success: false };
    }

    cookieStore.delete(passwordRecoveryCookieName);
    await supabase.auth.signOut({ scope: "local" });
    return { message: "비밀번호가 변경되었습니다.", success: true };
  } catch {
    return { message: "네트워크 상태를 확인하고 잠시 후 다시 시도해 주세요.", success: false };
  }
}
