"use server";

import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";

export type DeleteAccountState = Readonly<{ message: string }>;

export async function deleteOwnAccount(
  _previousState: DeleteAccountState,
  formData: FormData,
): Promise<DeleteAccountState> {
  if (formData.get("confirmation") !== "DELETE_MY_ACCOUNT") {
    return { message: "최종 탈퇴 확인이 필요합니다." };
  }

  const supabase = await createClient();
  const { data, error: userError } = await supabase.auth.getUser();

  if (userError || !data.user) {
    return { message: "인증 세션이 만료되었습니다. 다시 로그인해 주세요." };
  }

  const { error: deleteError } = await supabase.rpc("delete_own_account_local");

  if (deleteError) {
    const needsRecentLogin = deleteError.message.includes("RECENT_AUTH_REQUIRED");
    return {
      message: needsRecentLogin
        ? "안전을 위해 다시 로그인한 후 15분 이내에 회원탈퇴를 진행해 주세요."
        : "회원탈퇴를 완료하지 못했습니다. 계정 데이터는 성공 상태로 표시하지 않습니다.",
    };
  }

  await supabase.auth.signOut({ scope: "local" });
  redirect("/?account=deleted");
}
