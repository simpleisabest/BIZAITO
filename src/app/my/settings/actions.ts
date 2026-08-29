"use server";

import { redirect } from "next/navigation";

import { createAdminClient } from "@/lib/supabase/admin";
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

  if (!wasRecentlyAuthenticated(data.user.last_sign_in_at)) {
    return { message: "안전을 위해 다시 로그인한 후 15분 이내에 회원탈퇴를 진행해 주세요." };
  }

  if (isLocalSupabase()) {
    const { error: deleteError } = await supabase.rpc("delete_own_account_local");

    if (deleteError) {
      logAccountDeletionError("local_rpc", deleteError);
      const needsRecentLogin = deleteError.message.includes("RECENT_AUTH_REQUIRED");
      return {
        message: needsRecentLogin
          ? "안전을 위해 다시 로그인한 후 15분 이내에 회원탈퇴를 진행해 주세요."
          : "회원탈퇴를 완료하지 못했습니다. 계정 데이터는 성공 상태로 표시하지 않습니다.",
      };
    }
  } else {
    try {
      const admin = createAdminClient();
      const { error: deleteError } = await admin.auth.admin.deleteUser(data.user.id);

      if (deleteError) {
        logAccountDeletionError("admin_delete", deleteError);
        return {
          message: "회원탈퇴를 완료하지 못했습니다. 계정 데이터는 성공 상태로 표시하지 않습니다.",
        };
      }
    } catch (error) {
      logAccountDeletionError("admin_configuration", error);
      return {
        message: "회원탈퇴를 완료하지 못했습니다. 계정 데이터는 성공 상태로 표시하지 않습니다.",
      };
    }
  }

  await supabase.auth.signOut({ scope: "local" });
  redirect("/?account=deleted");
}

function isLocalSupabase() {
  const configuredUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!configuredUrl) return false;

  try {
    const hostname = new URL(configuredUrl).hostname;
    return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "[::1]";
  } catch {
    return false;
  }
}

function wasRecentlyAuthenticated(lastSignInAt: string | undefined) {
  if (!lastSignInAt) return false;
  const lastSignInTime = new Date(lastSignInAt).getTime();
  return Number.isFinite(lastSignInTime) && Date.now() - lastSignInTime <= 15 * 60 * 1000;
}

function logAccountDeletionError(stage: string, error: unknown) {
  const details = toSafeErrorDetails(error);
  console.error(`[account-deletion] ${stage} ${JSON.stringify(details)}`);
}

function toSafeErrorDetails(error: unknown) {
  if (typeof error !== "object" || error === null) {
    return { code: null, message: "Unknown account deletion error.", status: null };
  }

  const candidate = error as { code?: unknown; message?: unknown; status?: unknown };
  return {
    code: typeof candidate.code === "string" ? candidate.code : null,
    message:
      typeof candidate.message === "string"
        ? candidate.message.slice(0, 500)
        : "Unknown account deletion error.",
    status: typeof candidate.status === "number" ? candidate.status : null,
  };
}
