/**
 * BIZAITO 공개 가이드(자사 기준표).
 *
 * 공고·통계를 수집해 보여 주는 화면과 달리, 이 문서는 BIZAITO가 정리한 실행 순서입니다.
 * 숫자·전망을 지어내지 않고, 확인이 필요한 부분은 공식 출처로 넘깁니다.
 */

export type DataGuideStep = Readonly<{ title: string; body: string }>;

export type DataGuide = Readonly<{
  slug: string;
  eyebrow: string;
  title: string;
  summary: string;
  updatedAt: string;
  minutes: number;
  steps: readonly DataGuideStep[];
  checklist: readonly string[];
  sources: readonly { name: string; url: string }[];
}>;

export const dataGuides: readonly DataGuide[] = [
  {
    checklist: [
      "공고 원문의 신청기간과 '변경·연장 공고'를 함께 확인했는가",
      "업종·지역·매출·고용 조건에 내 사업자가 해당하는가",
      "필요 서류를 접수 전에 모두 준비했는가",
      "온라인 접수 시스템 계정과 공동인증서가 준비됐는가",
      "접수 후 접수번호·담당기관 연락처를 저장했는가",
    ],
    eyebrow: "GRANT",
    minutes: 6,
    slug: "government-grant-checklist",
    sources: [
      { name: "기업마당 지원사업 공고", url: "https://www.bizinfo.go.kr/sii/siia/selectSIIA200View.do" },
      { name: "소상공인24 공고", url: "https://www.sbiz24.kr/#/pbanc" },
      { name: "중소벤처기업부 사업공고", url: "https://www.mss.go.kr/site/smba/ex/bbs/List.do?cbIdx=310" },
    ],
    summary: "공고를 찾은 다음에 무엇을 확인하고 어떤 순서로 접수하는지, 1인 사업자 기준으로 정리했습니다.",
    steps: [
      { body: "기업마당·소상공인24·부처 사업공고에서 내 업종과 지역에 맞는 공고를 고릅니다. 같은 사업이 여러 곳에 올라오면 마감일이 가장 늦게 적힌 원문을 기준으로 봅니다.", title: "1. 공고를 고른다" },
      { body: "제목의 [지역] 표기와 '소관부처·수행기관'을 봅니다. 접수는 수행기관이 받는 경우가 많아, 문의처와 접수처가 다를 수 있습니다.", title: "2. 주관 기관을 확인한다" },
      { body: "업종(한국표준산업분류), 사업자등록 상태, 지역, 매출·고용 조건을 공고문과 대조합니다. 조건이 하나라도 어긋나면 접수해도 선정되지 않습니다.", title: "3. 자격을 먼저 대조한다" },
      { body: "사업계획서, 견적서, 사업자등록증명, 매출 증빙 등 공고마다 요구 서류가 다릅니다. 접수 마감 직전에는 발급이 몰리므로 미리 받아 둡니다.", title: "4. 서류를 모은다" },
      { body: "온라인 접수는 회원가입·공동인증서·제출 파일 용량 제한을 미리 확인합니다. 마감일 오후에는 접속이 몰리므로 하루 전에 제출을 끝냅니다.", title: "5. 접수 시스템을 미리 확인한다" },
      { body: "접수번호와 제출 파일 사본을 보관합니다. 심사 중 보완 요청은 문자·메일로 오는 경우가 많아 연락처를 최신으로 유지합니다.", title: "6. 접수 후 기록을 남긴다" },
      { body: "선정 이후에도 협약·정산 절차가 남습니다. 지원금은 증빙 지출 후 지급되는 경우가 많아, 자금 계획을 세울 때 지급 시점을 함께 봅니다.", title: "7. 선정 이후 일정까지 본다" },
    ],
    title: "정부지원사업 신청 7단계 체크리스트",
    updatedAt: "2026-12-08",
  },
  {
    checklist: [
      "채널별 유입 수와 상담 수를 따로 기록하고 있는가",
      "상담 문의에 24시간 안에 답했는가",
      "견적서를 보낸 뒤 후속 연락을 했는가",
      "계약으로 이어지지 않은 이유를 한 줄로 남겼는가",
      "월 1회 채널 하나를 정리(중단·집중)했는가",
    ],
    eyebrow: "FUNNEL",
    minutes: 5,
    slug: "solo-marketing-funnel",
    sources: [
      { name: "DB톡", url: "https://www.dbtalk.biz" },
      { name: "네이버 서치어드바이저", url: "https://searchadvisor.naver.com" },
      { name: "Google Search Console", url: "https://search.google.com/search-console" },
    ],
    summary: "검색·블로그·숏폼·소개 중 어디에 시간을 쓸지 정하려면, 채널별로 어디서 손님이 빠지는지 먼저 봐야 합니다.",
    steps: [
      { body: "노출(조회) → 클릭(방문) → 상담(문의) → 견적 → 계약으로 단계를 고정합니다. 채널마다 이 다섯 칸을 같은 기준으로 기록합니다.", title: "1. 퍼널 단계를 정한다" },
      { body: "블로그 글, 숏폼 영상, 소개·입소문을 채널로 나눕니다. 채널을 늘리기 전에 이미 하고 있는 채널의 숫자부터 남깁니다.", title: "2. 채널을 나눈다" },
      { body: "조회는 있는데 문의가 없다면 상품 설명과 가격 안내가 문제입니다. 문의는 있는데 계약이 없다면 견적·응대 속도를 봅니다.", title: "3. 빠지는 지점을 찾는다" },
      { body: "1인 사업은 응대 속도가 전환율을 좌우합니다. 문의 접수·답변 시간을 남기고, 하루 두 번은 확인하는 시간을 고정합니다.", title: "4. 응대 시간을 잰다" },
      { body: "한 달에 채널 하나만 정리합니다. 성과가 없는 채널은 줄이고, 문의가 오는 채널에 같은 형식의 콘텐츠를 더 만듭니다.", title: "5. 월 1회 정리한다" },
    ],
    title: "1인 사업 마케팅 퍼널 점검표",
    updatedAt: "2026-12-08",
  },
  {
    checklist: [
      "자동화할 업무를 한 문장으로 적었는가",
      "손으로 한 번 끝까지 해 봤는가",
      "결과를 검수할 사람(본인)의 확인 지점을 정했는가",
      "실패했을 때 손님에게 무엇이 보이는지 확인했는가",
      "월 비용과 사용량 한도를 정했는가",
    ],
    eyebrow: "AUTOMATION",
    minutes: 6,
    slug: "ai-automation-order",
    sources: [
      { name: "BIZAITO 스토어", url: "https://www.bizaito.com/store" },
      { name: "BIZAITO 매거진", url: "https://www.bizaito.com/news" },
    ],
    summary: "자동화는 도구를 고르는 일이 아니라, 반복되는 업무를 순서대로 떼어내는 일입니다.",
    steps: [
      { body: "하루·한 주에 반복되는 일을 적습니다. 상품 등록, 문의 답변, 후기 요청, 정산 확인처럼 시간이 새는 지점부터 찾습니다.", title: "1. 반복 업무를 적는다" },
      { body: "자동화 도구를 붙이기 전에 손으로 한 번 끝까지 해 봅니다. 순서가 정리되지 않은 업무는 자동화해도 결과가 흔들립니다.", title: "2. 손으로 한 번 돌려 본다" },
      { body: "입력 → 처리 → 출력으로 나눠 어느 단계까지 기계가 하고 어디서 사람이 확인할지 정합니다. 손님에게 나가는 문장은 사람이 마지막에 봅니다.", title: "3. 사람이 볼 지점을 남긴다" },
      { body: "디지털 상품은 결제·전달·환불 안내까지 한 묶음입니다. 전달이 실패했을 때 다시 받을 방법을 먼저 만듭니다.", title: "4. 결제·전달까지 설계한다" },
      { body: "월 비용과 사용량 한도를 정해 두고, 한도를 넘으면 멈추도록 설정합니다. 무료 범위에서 되는 일부터 시작합니다.", title: "5. 비용과 한도를 정한다" },
    ],
    title: "AI 자동화 도입 순서",
    updatedAt: "2026-12-08",
  },
  {
    checklist: [
      "사이트맵·색인 상태를 확인했는가",
      "페이지 제목과 설명이 실제 내용과 맞는가",
      "모바일에서 첫 화면이 3초 안에 뜨는가",
      "AI 답변·검색 결과에 내 페이지가 인용되는지 봤는가",
      "죽은 링크와 404를 정리했는가",
    ],
    eyebrow: "SEO",
    minutes: 5,
    slug: "seo-weekly-check",
    sources: [
      { name: "백링크 시그널", url: "https://backlinksignal.com" },
      { name: "Google Search Central", url: "https://developers.google.com/search/docs" },
      { name: "네이버 서치어드바이저", url: "https://searchadvisor.naver.com" },
    ],
    summary: "1인 사업자가 매주 20분 안에 확인할 수 있는 공개 채널 점검 항목만 모았습니다.",
    steps: [
      { body: "서치어드바이저와 서치콘솔에서 색인된 페이지 수와 오류를 확인합니다. 새로 만든 페이지가 색인되지 않으면 내용·링크부터 점검합니다.", title: "1. 색인부터 본다" },
      { body: "검색 결과에 보이는 제목과 설명이 페이지 내용과 맞는지 봅니다. 과장하거나 다른 내용을 약속하면 클릭 후 이탈이 늘어납니다.", title: "2. 제목·설명을 맞춘다" },
      { body: "속도는 첫 화면 기준으로 확인합니다. 이미지 용량을 줄이고 스크립트를 미루는 것만으로도 체감이 달라집니다.", title: "3. 속도를 확인한다" },
      { body: "검색과 AI 답변에서 내 페이지가 인용되는지 직접 검색해 봅니다. 인용되지 않으면 근거·표·날짜가 분명한 글로 보강합니다.", title: "4. 인용되는지 확인한다" },
      { body: "백링크 수를 늘리기 전에 죽은 링크와 404를 정리합니다. 내부 링크가 끊기면 검색 로봇도 새 페이지를 찾기 어렵습니다.", title: "5. 링크를 정리한다" },
    ],
    title: "SEO·AI 검색 노출 주간 점검",
    updatedAt: "2026-12-08",
  },
] as const;

export function getDataGuide(slug: string) {
  return dataGuides.find((guide) => guide.slug === slug);
}
