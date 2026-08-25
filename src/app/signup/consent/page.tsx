import type { Metadata } from "next";

import { AuthPageShell } from "@/components/auth/auth-page-shell";
import { SocialConsentGate } from "@/components/auth/social-consent-gate";
import { isSocialSignupProvider } from "@/lib/auth/consent-flow";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "소셜 회원가입 필수동의",
  description: "BIZAITO 소셜 회원가입 필수동의 확인",
};

type SocialConsentPageProps = {
  searchParams: Promise<{ provider?: string }>;
};

export default async function SocialConsentPage({ searchParams }: SocialConsentPageProps) {
  const { provider: requestedProvider } = await searchParams;
  let provider = isSocialSignupProvider(requestedProvider) ? requestedProvider : undefined;

  if (provider) {
    try {
      const supabase = await createClient();
      const { data, error } = await supabase.auth.getUser();
      const hasRequestedIdentity = data.user?.identities?.some(
        (identity) => identity.provider === provider,
      );

      if (error || !hasRequestedIdentity) {
        provider = undefined;
      }
    } catch {
      provider = undefined;
    }
  }

  return (
    <AuthPageShell
      description="필수 항목만 확인하면 바로 BIZAITO를 시작할 수 있습니다."
      eyebrow="CONSENT GATE"
      title="BIZAITO 시작하기"
    >
      <SocialConsentGate provider={provider} />
    </AuthPageShell>
  );
}
