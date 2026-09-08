import { featureGate } from "./data-graph.ts";

export type ProductReviewInput = Readonly<{
  solvesProblem:boolean;
  improvesGrowth:boolean;
  createsUsefulData:boolean;
  connectsOutcome:boolean;
  connectsSellerOs:boolean;
  hasNextAction:boolean;
  naturalLanguageEntry:boolean;
  helpConnected:boolean;
  preservesUserChoice:boolean;
  honestClaims:boolean;
  dataPurposeDefined:boolean;
  highRiskAi:boolean;
  humanVerification:boolean;
}>;

export function reviewProductCandidate(input:ProductReviewInput){
  const blockers:string[]=[];
  if(!input.solvesProblem)blockers.push("NO_REAL_CUSTOMER_PROBLEM");
  if(!input.hasNextAction)blockers.push("NO_NEXT_ACTION");
  if(!input.preservesUserChoice)blockers.push("USER_AUTONOMY_VIOLATION");
  if(!input.honestClaims)blockers.push("MISLEADING_OR_DARK_PATTERN");
  if(!input.dataPurposeDefined)blockers.push("DATA_PURPOSE_UNDEFINED");
  if(input.highRiskAi&&!input.humanVerification)blockers.push("HIGH_RISK_AI_WITHOUT_HUMAN_VERIFICATION");
  const gate=featureGate(input);
  return {status:blockers.length?"BLOCKED":gate.priority,blockers,gate,experience:{naturalLanguageEntry:input.naturalLanguageEntry,helpConnected:input.helpConnected}} as const;
}
