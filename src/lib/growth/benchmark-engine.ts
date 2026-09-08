export const benchmarkPrinciples=[
  {id:"HUBSPOT",principle:"Content → CRM → Sales → Customer Success → Referral",bizaito:"NEWS/Q&A/Community → CTA → Activation → DATA/CRM → Sale → Repeat/Referral",evidence:"Lead·Signup·Activation·Sale; view count alone is not success"},
  {id:"DUOLINGO",principle:"Compelling free value + progress + return + sharing",bizaito:"FREE diagnosis/HELP/Q&A/Community/DATA → First Value → 7D/30D Return",evidence:"Activation and observed return; no fake streak"},
  {id:"UDEMY",principle:"Instructor → Course → Learner engagement/review → Instructor growth",bizaito:"Academy → Practice → Agent → DATA → CRM → Result → Expert growth",evidence:"Course practice and verified first result"},
  {id:"NAVER",principle:"Seller tools across marketing, operations, customer management, settlement and analytics",bizaito:"Seller OS + Agent Team + DATA/CRM + education + transparent settlement",evidence:"Seller-created customers, leads and verified operations"},
  {id:"COUPANG",principle:"Remove customer and operator friction",bizaito:"Reuse verified DATA between Lead → CRM → Follow-up → Sale → Repeat",evidence:"Fewer manual steps without removing confirmation"},
  {id:"MUSINSA",principle:"Content + Community + Commerce ecosystem",bizaito:"NEWS/HOT/Q&A/Community → contextual education/expert/product/service",evidence:"Problem content to relevant action, not forced commerce"},
  {id:"KAKAO",principle:"Understand context and intent, then connect to real actions",bizaito:"Problem → DATA check → Agent → Seller OS → Next Action",evidence:"Completed next action with explicit user choice"},
] as const;

export const sevenGrowthEngines=[
  {id:"TRAFFIC",inputs:["NEWS","SEO","Backlink","Reporter","Center","Organization"],output:"relevant deep landing"},
  {id:"COMMUNITY",inputs:["HOT","Q&A","실전질문","성공·실패 사례","댓글·저장·공유"],output:"solved knowledge and return"},
  {id:"FREE_VALUE",inputs:["무료진단","HELP","AI HELP","기본 AI","무료교육","일부 DATA"],output:"first value"},
  {id:"DATA",inputs:["Visitor","Interest","Content","Question","Lead","Customer","Purchase","Referral"],output:"evidence-based insight"},
  {id:"SELLER_OS",inputs:["시장","고객","콘텐츠","유입","Lead","CRM","Sales","Repeat"],output:"next business action"},
  {id:"REVENUE",inputs:["Subscription","Education","Product","Service","Marketplace","Center"],output:"verified policy-bound revenue"},
  {id:"NETWORK",inputs:["Member","Instructor","Creator","Reporter","Center","Organization","Referral"],output:"new trusted traffic"},
] as const;

export const dailyReturnSignals=["today_hot","new_news","question_answered","data_changed","new_lead","follow_up_due","education_progress","referral_changed","settlement_changed","ai_insight"] as const;

export type GrowthExperiment=Readonly<{id:string;surface:"Hero"|"CTA"|"Lead Magnet"|"Signup Flow"|"Activation"|"Pricing Message"|"Course Detail"|"Community Feed"|"NEWS CTA";hypothesis:string;metric:string;variant:string;status:"DRAFT"|"RUNNING"|"INCONCLUSIVE"|"COMPLETED";sampleSize:number;result?:string}>;
export function evaluateExperiment(experiment:GrowthExperiment){if(experiment.status!=="COMPLETED"||experiment.sampleSize<1||!experiment.result)return {decision:"NO_WINNER",reason:"INSUFFICIENT_EVIDENCE"} as const;return {decision:"REVIEW_REQUIRED",reason:"STATISTICAL_AND_PRODUCT_REVIEW_REQUIRED"} as const;}

export function visibleDailyReturn(signals:Readonly<Record<(typeof dailyReturnSignals)[number],number>>){return dailyReturnSignals.filter(signal=>(signals[signal]??0)>0);}
