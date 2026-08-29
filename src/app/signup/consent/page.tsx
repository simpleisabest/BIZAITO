import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { AuthPageShell } from "@/components/auth/auth-page-shell";
import { SocialConsentGate } from "@/components/auth/social-consent-gate";
import { isSignupProvider } from "@/lib/auth/consent-flow";
import {
  getPublishedOptionalConsentDocuments,
  getStoredConsentState,
  type OptionalConsentDocuments,
  verifyProviderIdentity,
} from "@/lib/auth/consent-store";
import { getSafeNextPath } from "@/lib/auth/safe-redirect";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "소셜 회원가입 필수동의",
  description: "BIZAITO 소셜 회원가입 필수동의 확인",
};

type SocialConsentPageProps = {
  searchParams: Promise<{
    next?: string;
    provider?: string;
    requiredAccepted?: string;
    emailAdvertising?: string;
    smsAdvertising?: string;
  }>;
};

export default async function SocialConsentPage({ searchParams }: SocialConsentPageProps) {
  const params = await searchParams;
  const requestedProvider = params.provider;
  const nextPath = getSafeNextPath(params.next);
  let provider = isSignupProvider(requestedProvider) ? requestedProvider : undefined;
  let configurationReady = false;
  let optionalDocuments: OptionalConsentDocuments = {};

  if (provider) {
    try {
      const supabase = await createClient();
      const { data, error } = await supabase.auth.getUser();

      if (error || !data.user || !verifyProviderIdentity(data.user, provider)) {
        provider = undefined;
      } else {
        const consentState = await getStoredConsentState(supabase);
        optionalDocuments = await getPublishedOptionalConsentDocuments(supabase);
        configurationReady = consentState.data?.configurationReady ?? false;

        if (
          consentState.data?.accountStatus === "active" &&
          consentState.data.requiredConsentCurrent &&
          !consentState.data.reconsentRequired
        ) {
          redirect(nextPath);
        }
      }
    } catch (error) {
      if (isNextRedirectError(error)) {
        throw error;
      }

      provider = undefined;
    }
  }

  return (
    <AuthPageShell
      description="필수 항목만 확인하면 BIZAITO를 시작할 수 있습니다."
      eyebrow="CONSENT GATE"
      title="BIZAITO 시작하기"
    >
      <SocialConsentGate
        configurationReady={configurationReady}
        initialSelections={{
          requiredAccepted: params.requiredAccepted === "1",
          emailAdvertisingAccepted: params.emailAdvertising === "1",
          smsAdvertisingAccepted: params.smsAdvertising === "1",
        }}
        nextPath={nextPath}
        optionalDocuments={optionalDocuments}
        provider={provider}
      />
    </AuthPageShell>
  );
}

function isNextRedirectError(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "digest" in error &&
    typeof error.digest === "string" &&
    error.digest.startsWith("NEXT_REDIRECT")
  );
}
