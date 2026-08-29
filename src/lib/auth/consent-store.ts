import type { SupabaseClient, User } from "@supabase/supabase-js";

import type { SignupProvider } from "@/lib/auth/consent-flow";
import {
  evaluateMemberConsentState,
  type MemberConsentDecision,
} from "@/lib/auth/consent-decision";
import { hasProviderIdentity } from "@/lib/auth/social/providers";

export type StoredConsentState = Readonly<{
  accountStatus: string | null;
  configurationReady: boolean;
  requiredConsentCurrent: boolean;
  reconsentRequired: boolean;
}>;

export type OptionalConsentDocuments = Readonly<{
  emailAdvertisingPath?: string;
  smsAdvertisingPath?: string;
}>;

type ConsentStateRow = {
  account_status: string | null;
  configuration_ready: boolean;
  required_consent_current: boolean;
  reconsent_required: boolean;
};

export function verifyProviderIdentity(user: User, provider: SignupProvider) {
  if (provider === "email") {
    return (
      user.identities?.some((identity) => identity.provider === "email") ??
      user.app_metadata.provider === "email"
    );
  }

  return hasProviderIdentity(user.identities, provider);
}

export async function beginSignup(
  supabase: SupabaseClient,
  provider: SignupProvider,
) {
  return supabase.rpc("begin_signup", { signup_provider_value: provider });
}

export async function prepareAuthenticatedMember(
  supabase: SupabaseClient,
  provider: SignupProvider,
): Promise<MemberConsentDecision> {
  const { error: beginError } = await beginSignup(supabase, provider);
  if (beginError) return { status: "configuration_error" };

  return getMemberConsentDecision(supabase);
}

export async function getMemberConsentDecision(
  supabase: SupabaseClient,
): Promise<MemberConsentDecision> {
  const consentState = await getStoredConsentState(supabase);
  if (consentState.error || !consentState.data?.configurationReady) {
    return { status: "configuration_error" };
  }

  return evaluateMemberConsentState(consentState.data);
}

export async function getStoredConsentState(
  supabase: SupabaseClient,
): Promise<{ data?: StoredConsentState; error?: unknown }> {
  const { data, error } = await supabase.rpc("get_required_consent_state");
  const row = (Array.isArray(data) ? data[0] : data) as ConsentStateRow | null;

  if (error || !row) {
    return { error: error ?? new Error("Consent state is unavailable.") };
  }

  return {
    data: {
      accountStatus: row.account_status,
      configurationReady: row.configuration_ready,
      requiredConsentCurrent: row.required_consent_current,
      reconsentRequired: row.reconsent_required,
    },
  };
}

export async function completeSignup(
  supabase: SupabaseClient,
  provider: SignupProvider,
  emailAdvertisingAccepted: boolean,
  smsAdvertisingAccepted: boolean,
) {
  return supabase.rpc("complete_signup", {
    email_advertising_accepted: emailAdvertisingAccepted,
    signup_provider_value: provider,
    sms_advertising_accepted: smsAdvertisingAccepted,
  });
}

export async function getPublishedOptionalConsentDocuments(
  supabase: SupabaseClient,
): Promise<OptionalConsentDocuments> {
  const { data, error } = await supabase
    .from("legal_documents")
    .select("document_type, public_path")
    .in("document_type", ["email_advertising", "sms_advertising"])
    .eq("status", "published")
    .lte("effective_date", new Date().toISOString());

  if (error) {
    return {};
  }

  return {
    emailAdvertisingPath: data.find(
      (document) => document.document_type === "email_advertising",
    )?.public_path,
    smsAdvertisingPath: data.find(
      (document) => document.document_type === "sms_advertising",
    )?.public_path,
  };
}
