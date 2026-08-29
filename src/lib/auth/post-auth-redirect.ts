import type { SignupProvider } from "@/lib/auth/consent-flow";

export function getConsentGatePath(
  provider: SignupProvider,
  nextPath: string,
  selections?: Readonly<{
    requiredAccepted?: boolean;
    emailAdvertisingAccepted?: boolean;
    smsAdvertisingAccepted?: boolean;
  }>,
) {
  const params = new URLSearchParams({ provider, next: nextPath });
  if (selections?.requiredAccepted) params.set("requiredAccepted", "1");
  if (selections?.emailAdvertisingAccepted) params.set("emailAdvertising", "1");
  if (selections?.smsAdvertisingAccepted) params.set("smsAdvertising", "1");
  return `/signup/consent?${params.toString()}`;
}
