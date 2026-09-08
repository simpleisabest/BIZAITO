export const sensitiveAuthActions = [
  "password_change",
  "primary_email_change",
  "core_account_change",
  "super_admin_role_change",
  "payment",
  "settlement",
  "revenue_distribution",
  "security_settings_change",
] as const;

export type SensitiveAuthAction = (typeof sensitiveAuthActions)[number];

export const recentAuthenticationWindowMs = 15 * 60 * 1000;

export function hasRecentAuthentication(lastSignInAt: string | undefined, now = Date.now()) {
  if (!lastSignInAt) return false;
  const lastSignInTime = new Date(lastSignInAt).getTime();
  return Number.isFinite(lastSignInTime)
    && now >= lastSignInTime
    && now - lastSignInTime <= recentAuthenticationWindowMs;
}

export function requiresRiskBasedReauthentication(action: string): action is SensitiveAuthAction {
  return sensitiveAuthActions.includes(action as SensitiveAuthAction);
}
