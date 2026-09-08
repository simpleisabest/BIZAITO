export const growthPhases = ["TRAFFIC","CONTENT","COMMUNITY","SIGNUP","ACTIVATION","DATA","AGENT","SELLER_OS","LEAD","CRM","SALE","REVENUE","REPEAT","REFERRAL","RETURN"] as const;
export type GrowthPhase = (typeof growthPhases)[number];

export type DataSensitivity = "BEHAVIORAL" | "PSEUDONYMOUS" | "PERSONAL" | "FINANCIAL";
export type DataGraphNode = Readonly<{ id:string; label:string; source:string; sensitivity:DataSensitivity; owner:"platform"|"member"|"customer"; phase:GrowthPhase }>;
export type DataGraphEdge = Readonly<{ from:string; to:string; evidence:string; allowedWhen:string }>;

export const dataGraphNodes:readonly DataGraphNode[]=[
  {id:"visit",label:"방문",source:"first-party measurement",sensitivity:"PSEUDONYMOUS",owner:"platform",phase:"TRAFFIC"},
  {id:"content",label:"NEWS·Q&A·Community·HELP",source:"published content",sensitivity:"BEHAVIORAL",owner:"platform",phase:"CONTENT"},
  {id:"profile",label:"활성 회원",source:"profiles",sensitivity:"PERSONAL",owner:"member",phase:"ACTIVATION"},
  {id:"activity",label:"회원 활동",source:"member_activity_events",sensitivity:"PSEUDONYMOUS",owner:"member",phase:"DATA"},
  {id:"customer",label:"고객",source:"crm_customers",sensitivity:"PERSONAL",owner:"customer",phase:"CRM"},
  {id:"lead",label:"Lead",source:"crm_leads",sensitivity:"PERSONAL",owner:"customer",phase:"LEAD"},
  {id:"sales_activity",label:"상담·Follow-up",source:"sales_activities",sensitivity:"PERSONAL",owner:"customer",phase:"CRM"},
  {id:"revenue",label:"정책 고정 수익",source:"credit_transactions / future ledger",sensitivity:"FINANCIAL",owner:"member",phase:"REVENUE"},
  {id:"referral",label:"직접 추천",source:"referrals / referral_events",sensitivity:"PSEUDONYMOUS",owner:"member",phase:"REFERRAL"},
] as const;

export const dataGraphEdges:readonly DataGraphEdge[]=[
  {from:"visit",to:"content",evidence:"external_landing + page_view",allowedWhen:"analytics consent and allowlisted context"},
  {from:"content",to:"profile",evidence:"signup_complete + profile_active",allowedWhen:"verified Auth session and required consent"},
  {from:"profile",to:"activity",evidence:"server-recorded member activity",allowedWhen:"auth.uid ownership"},
  {from:"activity",to:"customer",evidence:"explicit customer creation",allowedWhen:"member purpose and contact permission remain separate"},
  {from:"customer",to:"lead",evidence:"crm lead row",allowedWhen:"same owner and RLS"},
  {from:"lead",to:"sales_activity",evidence:"observed consultation/follow-up",allowedWhen:"no invented AI behavior"},
  {from:"sales_activity",to:"revenue",evidence:"verified transaction + policy version",allowedWhen:"financial approval and ledger evidence"},
  {from:"profile",to:"referral",evidence:"direct referral event",allowedWhen:"traffic attribution is not treated as referral"},
] as const;

export const growthKpis = [
  ["방문자","distinct consented sessions","TRAFFIC"],
  ["회원가입률","signup_complete / eligible visits","SIGNUP"],
  ["Activation","first_value / profile_active","ACTIVATION"],
  ["7일 재방문율","return within 7 days / activated cohort","RETURN"],
  ["30일 재방문율","return within 30 days / activated cohort","RETURN"],
  ["DATA 생성률","first useful DATA / activated members","DATA"],
  ["Lead 생성률","lead_created / activated sellers","LEAD"],
  ["구매전환율","verified purchases / qualified leads","SALE"],
  ["재구매율","repeat buyers / buyers","REPEAT"],
  ["추천율","verified direct referrals / activated members","REFERRAL"],
  ["LTV","verified net revenue by cohort","REVENUE"],
] as const;

export function featureGate(input:{solvesProblem:boolean;improvesGrowth:boolean;createsUsefulData:boolean;connectsOutcome:boolean;connectsSellerOs:boolean}){
  const passed=Object.values(input).filter(Boolean).length;
  return {passed,total:5,priority:passed>=4?"P1":passed>=3?"P2":"DEFER"} as const;
}

export function growthReadiness(observed:Readonly<Record<GrowthPhase,number>>){
  return growthPhases.map(phase=>({phase,observed:Math.max(0,observed[phase]??0),status:(observed[phase]??0)>0?"OBSERVED":"NO_DATA" as const}));
}
