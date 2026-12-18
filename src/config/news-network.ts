/**
 * 매거진 글 하단에 붙는 '운영 사이트 12곳' 목록.
 *
 * 원칙
 * - 2026-12-09 대표님 지시로 정한 12곳과 주소를 그대로 쓴다. (표기 이름·도메인 포함)
 * - 2026-12-09 HTTP 응답 확인: 12곳 모두 200. 확인되지 않은 주소는 링크로 걸지 않는다.
 * - 목록은 고정 순서다. 글이 어떤 사이트와 관련 있는지는 `relatedIds`로만 표시한다.
 */
export type NewsNetworkSite = Readonly<{
  id: string;
  name: string;
  /** 화면에 보이는 주소(프로토콜 제외) */
  domain: string;
  url: string;
  summary: string;
  /** 카드 왼쪽 모노그램(2~3자) */
  monogram: string;
  /** 브랜드 포인트 색 */
  accent: string;
}>;

export const newsNetworkSites: readonly NewsNetworkSite[] = [
  {
    id: "bizaito",
    name: "BIZAITO",
    domain: "bizaito.com",
    url: "https://bizaito.com",
    summary: "지금 보시는 매거진과 디지털 스토어",
    monogram: "BI",
    accent: "#315dff",
  },
  {
    id: "salesman365",
    name: "온라인 세일즈맨 365",
    domain: "bizaito.com/salesman365",
    url: "https://www.bizaito.com/salesman365",
    summary: "Gmail 하나로 전 세계 언어 자동 블로그·도구 시스템 구축",
    monogram: "365",
    accent: "#7a42e8",
  },
  {
    id: "ohmyrental",
    name: "오마이렌탈",
    domain: "rental.bizaito.com",
    url: "https://rental.bizaito.com",
    summary: "정수기·인터넷·장기렌트를 실제 납입 총액으로 비교",
    monogram: "OR",
    accent: "#ff6f0f",
  },
  {
    id: "play",
    name: "챌린지아",
    domain: "play.bizaito.com",
    url: "https://play.bizaito.com",
    summary: "가입 없이 바로 하는 눈썰미 게임 CHALLENZIA",
    monogram: "CZ",
    accent: "#e0a100",
  },
  {
    id: "sajumaster",
    name: "사주마스터",
    domain: "sajumaster.club",
    url: "https://sajumaster.club",
    summary: "만세력 기반 무료 사주·궁합·오늘의 운세",
    monogram: "SJ",
    accent: "#6d28d9",
  },
  {
    id: "winner-trading-x",
    name: "위너트레이딩X",
    domain: "winnertradingx.com",
    url: "https://winnertradingx.com",
    summary: "페이퍼 트레이딩과 전략 검증 리그",
    monogram: "WX",
    accent: "#c2870f",
  },
  {
    id: "dbtalk",
    name: "디비톡",
    domain: "www.dbtalk.biz",
    url: "https://www.dbtalk.biz",
    summary: "상품·상담·계약을 잇는 AI 모객 관리",
    monogram: "DB",
    accent: "#7a42e8",
  },
  {
    id: "fund365",
    name: "지원금365",
    domain: "fund.bizaito.com",
    url: "https://fund.bizaito.com",
    summary: "회원가입 없이 찾는 지원금·지원사업 통합 검색",
    monogram: "365",
    accent: "#16a34a",
  },
  {
    id: "fix-world",
    name: "FIX-WORLD",
    domain: "fixworld.app",
    url: "https://fixworld.app",
    summary: "프린터·스캐너 오류를 증상별로 찾는 해결 가이드",
    monogram: "FX",
    accent: "#ef6c00",
  },
  {
    id: "index-world",
    name: "INDEX_WORLD",
    domain: "indexworld.app",
    url: "https://indexworld.app",
    summary: "한국 경제·통계 지표 탐색",
    monogram: "IW",
    accent: "#0891b2",
  },
  {
    id: "neos-tools",
    name: "NEOS-TOOLS",
    domain: "neostools.com",
    url: "https://neostools.com",
    summary: "설치 없이 쓰는 무료 온라인 도구 모음",
    monogram: "NT",
    accent: "#4f46e5",
  },
  {
    id: "backlink-signal",
    name: "BACKLINK-SIGNAL",
    domain: "backlinksignal.com",
    url: "https://backlinksignal.com",
    summary: "백링크 레이더 · SEO · AI 검색 인용 점검",
    monogram: "BS",
    accent: "#0d9488",
  },
] as const;
