export const journeyStages = ["DISCOVER","UNDERSTAND","TRUST","JOIN","ACTIVATE","ENGAGE","CONVERT","GROW","ADVOCATE","RETURN"] as const;
export type JourneyStage = typeof journeyStages[number];
export type JourneyPersona = "ANONYMOUS"|"MEMBER"|"BUYER"|"REFERRER"|"INSTRUCTOR"|"REPORTER"|"CREATOR"|"CENTER"|"ORGANIZATION_OWNER"|"SELLER"|"BUSINESS";

export type JourneyPageDefinition=Readonly<{pattern:RegExp;pageType:string;stage:JourneyStage;intent:string;primaryCta:string;help:string;events:readonly string[]}>;
export const journeyPages:readonly JourneyPageDefinition[]=[
  {pattern:/^\/(?:[a-z]{2}\/)?$/,pageType:"home",stage:"DISCOVER",intent:"BIZAITO가 무엇이고 나에게 어떤 가치가 있는지 이해",primaryCta:"무료로 시작하기",help:"getting-started",events:["page_view","cta_impression","cta_click"]},
  {pattern:/\/news\//,pageType:"news_article",stage:"UNDERSTAND",intent:"신뢰할 수 있는 정보와 활용 방법 확인",primaryCta:"BIZAITO에서 활용하기",help:"using-news",events:["article_view","scroll_depth","cta_click"]},
  {pattern:/\/(?:signup|login)/,pageType:"auth",stage:"JOIN",intent:"안전하게 가입 또는 로그인",primaryCta:"계속하기",help:"login-troubleshooting",events:["signup_start","signup_complete","login_success"]},
  {pattern:/\/my(?:\/|$)/,pageType:"member_home",stage:"ENGAGE",intent:"쌓인 비즈니스 자산과 다음 행동 확인",primaryCta:"다음 행동 시작",help:"getting-started",events:["page_view","activation_complete"]},
  {pattern:/\/data(?:\/|$)/,pageType:"data",stage:"ACTIVATE",intent:"첫 고객 DATA를 안전하게 시작",primaryCta:"내 DATA 시작하기",help:"data-start",events:["data_start","activation_complete"]},
  {pattern:/\/organizations/,pageType:"organization",stage:"CONVERT",intent:"단체 운영 가치와 등록 절차 확인",primaryCta:"우리 단체 등록하기",help:"organization-registration",events:["organization_application_start","cta_click"]},
  {pattern:/\/center/,pageType:"center",stage:"GROW",intent:"센터 운영 범위와 성과 확인",primaryCta:"센터 사업 알아보기",help:"center-operations",events:["center_inquiry_start","cta_click"]},
  {pattern:/\/help/,pageType:"help",stage:"RETURN",intent:"막힌 문제를 스스로 해결",primaryCta:"해결방법 찾기",help:"getting-started",events:["help_open","help_search"]},
  {pattern:/\/qna/,pageType:"qna",stage:"RETURN",intent:"검증된 실제 해결방법 확인",primaryCta:"해결된 Q&A 찾기",help:"getting-started",events:["qna_view","qna_solved"]},
];
export function resolveJourneyPage(pathname:string){return journeyPages.find(page=>page.pattern.test(pathname))??{pattern:/.*/,pageType:"other",stage:"UNDERSTAND" as const,intent:"현재 기능 이해",primaryCta:"다음 단계",help:"getting-started",events:["page_view"]};}

export const funnelDefinitions={news:["news_search_view","article_view","cta_click","signup_start","signup_complete","profile_active","activation_complete","return_visit"],signup:["signup_start","signup_complete","profile_active","activation_complete"],organization:["organization_landing_view","organization_application_start","organization_approved","organization_invite","organization_member_join","organization_active"],center:["center_landing_view","center_inquiry_start","center_qualified","center_join","center_activity","center_revenue"],seller:["product_view","lead_created","follow_up","purchase_complete","repeat_purchase","referral_conversion"]} as const;
