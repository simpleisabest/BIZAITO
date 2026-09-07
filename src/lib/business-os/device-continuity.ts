export type DeviceClass = "DESKTOP" | "NOTEBOOK" | "TABLET" | "MOBILE" | "CONTROL_TOWER";
export type ContinuityResource = "CUSTOMER" | "BUSINESS" | "CASE" | "TASK" | "CRM" | "OPPORTUNITY" | "DOCUMENT" | "PROJECT" | "AGREEMENT_STATUS" | "PAYMENT_STATUS" | "SETTLEMENT_STATUS" | "AGENT_TASK";

export type DeviceSession = Readonly<{
  deviceId: string;
  identityId: string;
  deviceClass: DeviceClass;
  enrolled: boolean;
  revokedAt: string | null;
  lastSyncCursor: string | null;
  encryptedCache: boolean;
  presentationScope: "FULL" | "CLIENT_SAFE" | "APPROVAL_ONLY";
}>;

export function canResumeOnDevice(session: DeviceSession, resource: ContinuityResource) {
  if (!session.enrolled || session.revokedAt) return false;
  if (session.deviceClass === "MOBILE" && ["SETTLEMENT_STATUS", "PAYMENT_STATUS"].includes(resource)) return session.presentationScope === "APPROVAL_ONLY";
  if (session.presentationScope === "CLIENT_SAFE" && ["PAYMENT_STATUS", "SETTLEMENT_STATUS", "AGENT_TASK"].includes(resource)) return false;
  return session.encryptedCache;
}

export const continuityPrinciple = Object.freeze({ account: "ONE_ACCOUNT", brain: "ONE_BRAIN", devices: "MULTI_DEVICE_CONTINUITY", conflictResolution: "SERVER_VERSION_PLUS_HUMAN_REVIEW", remoteRevokeRequired: true });
