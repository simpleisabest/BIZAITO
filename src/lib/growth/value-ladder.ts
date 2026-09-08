export const valueLevels=[
  {id:"FREE",price:"0원",message:"알아간다",outcome:"정보와 문제 해결로 첫 습관을 만듭니다.",features:["NEWS·Q&A·Community·HELP","기본 AI와 무료 진단","제한 DATA와 콘텐츠 저장"],audience:"처음 문제를 해결하려는 모든 사람",cta:"무료 가치 경험하기",href:"/#free-diagnosis"},
  {id:"STARTER",price:"월 29,000원",message:"빨라진다",outcome:"반복 업무를 줄여 시간을 법니다.",features:["AI 사용량과 DATA 확대","저장·관리와 추가 분석","기본 자동화"],audience:"업무 생산성을 높이려는 사용자",cta:"반복 업무를 줄여보세요",href:"/signup"},
  {id:"PRO",price:"월 49,000원",message:"기회를 만든다",outcome:"전문성을 활동과 사업 기회로 연결합니다.",features:["Professional·Consultant·Creator 활동","고급 AI Agent와 고객분석","콘텐츠·마케팅·수익화 foundation"],audience:"전문성으로 기회를 만들 사람",cta:"전문성을 사업 기회로 연결하세요",href:"/pro"},
  {id:"BUSINESS",price:"월 99,000원",message:"사업을 시스템화한다",outcome:"고객과 판매를 하나의 매출 시스템으로 연결합니다.",features:["DATA·CRM·Funnel","AI Sales·Marketing·Follow-up","판매·분석·자동화·사업운영"],audience:"고객과 매출 흐름을 운영할 사업자",cta:"고객과 판매를 하나로 연결하세요",href:"/my/business"},
  {id:"CENTER",price:"사업자 모델",message:"BIZAITO 위에서 사업한다",outcome:"지역과 조직의 사람·교육·판매 네트워크를 운영합니다.",features:["회원·Consultant·조직·DATA","CRM·교육·판매·정산","지역·조직 네트워크"],audience:"센터·협회·단체·모임 운영자",cta:"지역·조직에서 BIZAITO 사업을 시작하세요",href:"/ko/organizations"},
] as const;
export type ValueLevelId=(typeof valueLevels)[number]["id"];

export const funnelDefinitions={
  CUSTOMER:["external_visit","content_view","lead_magnet_complete","signup_complete","activation_complete","return_7d","STARTER","PRO","BUSINESS"],
  EXPERT:["content_view","signup_complete","profile_active","expert_activity","first_result","PRO","BUSINESS"],
  CENTER:["external_visit","center_interest","qualification","BUSINESS","CENTER"],
  ORGANIZATION:["organization_landing","owner_signup","organization_created","invite_created","member_join","BUSINESS_OR_CENTER"],
} as const;

export const valueEvents=["external_visit","lead_magnet_start","lead_magnet_complete","signup_start","signup_complete","activation_start","activation_complete","first_value","return_7d","return_30d","plan_view","upgrade_start","upgrade_complete","first_lead","first_sale","repeat_sale","referral_created","referral_conversion","center_interest","organization_created"] as const;

export const crossFeed=["CUSTOMER_TO_EXPERT","EXPERT_TO_CUSTOMER","CENTER_TO_CUSTOMER_EXPERT","ORGANIZATION_TO_MEMBER_EXPERT_CENTER"] as const;

export function nextValue(level:ValueLevelId){const index=valueLevels.findIndex(item=>item.id===level);return valueLevels[Math.min(index+1,valueLevels.length-1)];}
