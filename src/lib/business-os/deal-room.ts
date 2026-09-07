export type DealRoomState = "DRAFT" | "REVIEW" | "NEGOTIATION" | "AGREED" | "ORDER_PENDING" | "CLOSED" | "CANCELLED";

export type DealRoom = Readonly<{
  dealRoomId: string;
  organizationId: string;
  consultationId: string | null;
  analysisIds: readonly string[];
  proposalIds: readonly string[];
  quoteIds: readonly string[];
  agreementIds: readonly string[];
  fileReferences: readonly string[];
  professionalIds: readonly string[];
  projectId: string | null;
  paymentStatus: "NOT_STARTED" | "CONTRACT_ONLY" | "APPROVAL_REQUIRED" | "PAID" | "REFUNDED";
  settlementStatus: "NOT_STARTED" | "CONTRACT_ONLY" | "REVIEW_REQUIRED" | "SETTLED";
  outcomeEvidenceIds: readonly string[];
  state: DealRoomState;
}>;

export function canCloseDealRoom(value: DealRoom) {
  return value.state === "AGREED" && value.paymentStatus === "PAID" && value.outcomeEvidenceIds.length > 0;
}
