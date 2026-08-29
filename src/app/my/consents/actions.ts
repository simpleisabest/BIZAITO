"use server";

import { revalidatePath } from "next/cache";

import { getCurrentMemberAccess } from "@/lib/auth/member-access";
import { createClient } from "@/lib/supabase/server";

export async function setOptionalConsentAction(formData: FormData) {
  const consentType = formData.get("consentType");
  const agreed = formData.get("agreed") === "true";
  if (consentType !== "email_advertising" && consentType !== "sms_advertising") {
    throw new Error("INVALID_OPTIONAL_CONSENT_TYPE");
  }

  const access = await getCurrentMemberAccess();
  if (access.status !== "active" || !access.provider) throw new Error("ACTIVE_MEMBER_REQUIRED");

  const supabase = await createClient();
  const { error } = await supabase.rpc("set_optional_consent", {
    agreed_value: agreed,
    consent_type_value: consentType,
    signup_provider_value: access.provider,
  });
  if (error) throw new Error(error.message);
  revalidatePath("/my/consents");
}
