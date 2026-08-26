"use server";

import { redirect } from "next/navigation";

import { isSignupProvider } from "@/lib/auth/consent-flow";
import { completeSignup, verifyProviderIdentity } from "@/lib/auth/consent-store";
import { getSafeNextPath } from "@/lib/auth/safe-redirect";
import { createClient } from "@/lib/supabase/server";
import { recordMemberActivity } from "@/lib/member/activity";

export type ConsentActionState = Readonly<{ message: string }>;

export async function acceptRequiredSocialConsents(
  _previousState: ConsentActionState,
  formData: FormData,
): Promise<ConsentActionState> {
  const providerValue = formData.get("provider");
  const provider = typeof providerValue === "string" ? providerValue : undefined;
  const acceptedTerms = formData.get("requiredTerms") === "on";
  const acceptedPrivacy = formData.get("requiredPrivacy") === "on";
  const acceptedEmailAdvertising = formData.get("emailAdvertising") === "on";
  const acceptedSmsAdvertising = formData.get("smsAdvertising") === "on";
  const nextValue = formData.get("next");
  const nextPath = getSafeNextPath(typeof nextValue === "string" ? nextValue : undefined);

  if (!isSignupProvider(provider)) {
    return { message: "소셜 인증 정보를 확인할 수 없습니다. 다시 로그인해 주세요." };
  }

  if (!acceptedTerms || !acceptedPrivacy) {
    return { message: "두 필수 항목에 모두 동의해야 가입을 완료할 수 있습니다." };
  }

  const supabase = await createClient();
  const { data, error: userError } = await supabase.auth.getUser();

  if (userError || !data.user || !verifyProviderIdentity(data.user, provider)) {
    return { message: "인증 세션이 만료되었거나 Provider가 일치하지 않습니다." };
  }

  const { error } = await completeSignup(
    supabase,
    provider,
    acceptedEmailAdvertising,
    acceptedSmsAdvertising,
  );

  if (error) {
    return {
      message:
        "가입 완료에 필요한 공식 약관 Version 또는 동의 저장소를 확인할 수 없습니다. 잠시 후 다시 시도해 주세요.",
    };
  }

  await recordMemberActivity(supabase, "consent_changed", `consent:${provider}:${data.user.id}:${Date.now()}`, "consent", { provider });
  await recordMemberActivity(supabase, "signup_completed", `signup:${provider}:${data.user.id}`, "consent", { provider });

  redirect(nextPath);
}
