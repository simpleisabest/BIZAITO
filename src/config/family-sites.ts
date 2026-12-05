/**
 * BIZAITO 패밀리 사이트 목록.
 *
 * 원칙
 * - 푸터 `Family Sites`와 사이트 소개 화면에서 같은 목록을 쓴다.
 * - 실제로 접속되는 주소만 링크로 건다. 아직 공개 전인 서비스는 `preparing`으로 표시하고
 *   눌러도 열리지 않는 링크를 만들지 않는다. (2026-12-05 HTTP 응답 확인)
 * - 클라우드템은 BIZAITO 제휴(추천) 링크로 연결한다. 링크임은 화면에서 함께 밝힌다.
 */
export type FamilySiteStatus = "live" | "preparing";

export type FamilySite = {
  id: string;
  name: string;
  nameEn: string;
  url: string;
  summary: string;
  tag: string;
  status: FamilySiteStatus;
  /** 제휴·추천 링크임을 화면에 표시할 때 쓴다. */
  sponsored?: boolean;
  highlight?: boolean;
};

export const cloudtemReferralUrl = "https://cloudtem.co.kr/r/sufPuxSA";

export const familySites: readonly FamilySite[] = [
  {
    id: "cloudtem",
    name: "클라우드템 AI 쇼핑몰",
    nameEn: "CLOUDTEM",
    url: cloudtemReferralUrl,
    summary: "상품등록과 홍보를 AI가 대신하는 쇼핑몰. 무료(0원)로 체험",
    tag: "커머스 자동화",
    status: "live",
    sponsored: true,
    highlight: true,
  },
  {
    id: "bizaito",
    name: "비자이토",
    nameEn: "BIZAITO",
    url: "https://bizaito.com",
    summary: "AI 전문 채널 · SaaS 마켓 (지금 보시는 사이트)",
    tag: "본 사이트",
    status: "live",
  },
  {
    id: "prime-coding-lab",
    name: "프라임코딩랩",
    nameEn: "PRIME CODING LAB",
    url: "https://primecodinglab.com",
    summary: "AI 바이브 코딩 교육과 웹·앱·랜딩 제작",
    tag: "교육·제작",
    status: "live",
  },
  {
    id: "dbtalk",
    name: "디비톡",
    nameEn: "DB TALK",
    url: "https://dbtalk.vercel.app",
    summary: "업종별 유입·퍼널·DB 자동화",
    tag: "마케팅",
    status: "live",
  },
  {
    id: "funding365",
    name: "지원금365",
    nameEn: "FUNDING365",
    url: "https://jiwon365.com",
    summary: "회원가입 없이 찾는 지원금·지원사업 통합 검색",
    tag: "지원금",
    status: "preparing",
  },
  {
    id: "backlink-signal",
    name: "백링크 시그널",
    nameEn: "BACKLINK SIGNAL",
    url: "https://backlinksignal.com",
    summary: "백링크 레이더 · SEO · AI 검색 인용 점검",
    tag: "SEO",
    status: "live",
  },
  {
    id: "winner-trading-x",
    name: "위너 트레이딩 X",
    nameEn: "WINNER TRADING X",
    url: "https://winnertradingx.com",
    summary: "페이퍼 트레이딩과 전략 검증 리그",
    tag: "트레이딩",
    status: "live",
  },
  {
    id: "neos-tools",
    name: "네오스 툴즈",
    nameEn: "NEOS TOOLS",
    url: "https://neostools.com",
    summary: "설치 없이 쓰는 무료 온라인 도구 모음",
    tag: "무료 도구",
    status: "live",
  },
  {
    id: "fix-world",
    name: "픽스 월드",
    nameEn: "FIX WORLD",
    url: "https://fixworld.app",
    summary: "프린터·스캐너 오류 해결 가이드",
    tag: "문제 해결",
    status: "live",
  },
  {
    id: "index-world",
    name: "인덱스 월드",
    nameEn: "INDEX WORLD",
    url: "https://indexworld.app",
    summary: "한국 경제·통계 지표 탐색",
    tag: "데이터",
    status: "live",
  },
  {
    id: "kkotbaro",
    name: "꽃바로",
    nameEn: "KKOTBARO",
    url: "https://kkotbaro.vercel.app",
    summary: "동네 꽃집과 고객을 잇는 꽃 주문·배달",
    tag: "커머스",
    status: "live",
  },
] as const;
