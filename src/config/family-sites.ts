/**
 * BIZAITO 패밀리 사이트 목록.
 *
 * 원칙
 * - 푸터 `Family Sites`와 사이트 소개 화면에서 같은 목록을 쓴다.
 * - 실제로 접속되는 주소만 링크로 건다. 아직 공개 전인 서비스는 `preparing`으로 표시하고
 *   눌러도 열리지 않는 링크를 만들지 않는다. (2026-12-05 · 2026-12-07 HTTP 응답 확인)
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
  /** 카드 모노그램(2~3자). 이름이 길어도 한눈에 구분되게. */
  monogram: string;
  /** 카드 포인트 색(브랜드 컬러). 교차 홍보 그리드에서 쓴다. */
  accent: string;
  /**
   * 노출 금지(비공개) 서비스. 데이터는 남겨 두고 목록에서만 뺀다.
   * 다시 열 때는 이 줄만 지우면 된다. (2026-12-07 대표님 "아직 노출금지")
   */
  hidden?: boolean;
};

export const cloudtemReferralUrl = "https://cloudtem.co.kr/r/sufPuxSA";

/** 커맨드 센터·내부 화면까지 포함한 전체 목록. 공개 화면은 아래 `familySites`를 쓴다. */
export const allFamilySites: readonly FamilySite[] = [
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
    monogram: "CT",
    accent: "#0ea5e9",
  },
  {
    id: "bizaito",
    name: "비자이토",
    nameEn: "BIZAITO",
    url: "https://bizaito.com",
    summary: "AI 전문 채널 · 디지털 스토어 (지금 보시는 사이트)",
    tag: "본 사이트",
    status: "live",
    monogram: "BI",
    accent: "#315dff",
  },
  {
    id: "prime-coding-lab",
    name: "프라임코딩랩",
    nameEn: "PRIME CODING LAB",
    url: "https://primecodinglab.com",
    summary: "AI 바이브 코딩 교육과 웹·앱·랜딩 제작",
    tag: "교육·제작",
    status: "live",
    monogram: "PC",
    accent: "#0b1e3c",
  },
  {
    id: "dbtalk",
    name: "디비톡",
    nameEn: "DB TALK",
    url: "https://www.dbtalk.biz",
    summary: "상품·상담·계약을 잇는 AI 모객 관리",
    tag: "마케팅",
    status: "live",
    monogram: "DB",
    accent: "#7a42e8",
  },
  {
    id: "funding365",
    name: "지원금365",
    nameEn: "FUNDING365",
    url: "https://jiwon365.com",
    summary: "회원가입 없이 찾는 지원금·지원사업 통합 검색",
    tag: "지원금",
    status: "preparing",
    hidden: true, // 노출 금지 — 다시 열 때 이 줄 삭제
    monogram: "365",
    accent: "#16a34a",
  },
  {
    id: "backlink-signal",
    name: "백링크 시그널",
    nameEn: "BACKLINK SIGNAL",
    url: "https://backlinksignal.com",
    summary: "백링크 레이더 · SEO · AI 검색 인용 점검",
    tag: "SEO",
    status: "live",
    monogram: "BS",
    accent: "#0d9488",
  },
  {
    id: "winner-trading-x",
    name: "위너 트레이딩 X",
    nameEn: "WINNER TRADING X",
    url: "https://winnertradingx.com",
    summary: "페이퍼 트레이딩과 전략 검증 리그",
    tag: "트레이딩",
    status: "live",
    monogram: "WX",
    accent: "#c2870f",
  },
  {
    id: "neos-tools",
    name: "네오스 툴즈",
    nameEn: "NEOS TOOLS",
    url: "https://neostools.com",
    summary: "설치 없이 쓰는 무료 온라인 도구 모음",
    tag: "무료 도구",
    status: "live",
    monogram: "NT",
    accent: "#4f46e5",
  },
  {
    id: "fix-world",
    name: "픽스 월드",
    nameEn: "FIX WORLD",
    url: "https://fixworld.app",
    summary: "프린터·스캐너 오류 해결 가이드",
    tag: "문제 해결",
    status: "live",
    monogram: "FX",
    accent: "#ef6c00",
  },
  {
    id: "index-world",
    name: "인덱스 월드",
    nameEn: "INDEX WORLD",
    url: "https://indexworld.app",
    summary: "한국 경제·통계 지표 탐색",
    tag: "데이터",
    status: "live",
    monogram: "IW",
    accent: "#0891b2",
  },
  {
    id: "ohmyrental",
    name: "오마이렌탈",
    nameEn: "OH MY RENTAL",
    url: "https://rental.bizaito.com",
    summary: "가전 렌탈·장기렌트·인터넷 총액 비교",
    tag: "렌탈 비교",
    status: "live",
    monogram: "OR",
    accent: "#ff6f0f",
  },
  {
    id: "play",
    name: "비자이토 플레이",
    nameEn: "BIZAITO PLAY",
    url: "https://play.bizaito.com",
    summary: "가입 없이 바로 하는 눈썰미 게임 CHALLENZIA",
    tag: "게임",
    status: "live",
    monogram: "PL",
    accent: "#e0a100",
  },
  {
    id: "kkotbaro",
    name: "꽃바로",
    nameEn: "KKOTBARO",
    url: "https://kkotbaro.tiny-rice-0de9.workers.dev",
    summary: "동네 꽃집과 고객을 잇는 꽃 주문·배달",
    tag: "커머스",
    status: "live",
    hidden: true, // 노출 금지 — 다시 열 때 이 줄 삭제
    monogram: "KB",
    accent: "#e1266f",
  },
] as const;

/** 화면·푸터에 노출하는 패밀리 사이트. `hidden`은 빼고 내보낸다. */
export const familySites: readonly FamilySite[] = allFamilySites.filter((site) => !site.hidden);
