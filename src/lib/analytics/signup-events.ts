import type { SignupProvider } from "@/lib/auth/consent-flow";

export const signupEventNames = [
  "signup_view",
  "signup_method_select",
  "signup_started",
  "consent_view",
  "consent_complete",
  "signup_complete",
  "signup_error",
] as const;

export type SignupEventName = (typeof signupEventNames)[number];

export type SignupEventContext = Readonly<{
  provider: SignupProvider;
  source?: string;
}>;

// Event transport is intentionally not implemented until an approved Analytics
// adapter and privacy/consent policy are available.
