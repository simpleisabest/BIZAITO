/**
 * `seo.bizaito.com` 증거 갤러리 — 대표님이 직접 만들고 운영하는 사이트 전체 목록.
 *
 * 2026-12-10 대표님 지시
 *  - 6곳(83~94점)만 보여 주던 갤러리를 **운영 중인 전체 사이트**로 넓히고 2열 그리드로 깐다.
 *  - 지어낸 100점은 쓰지 않는다. `score` 는 **이 진단 도구로 실제로 잰 값**만 넣는다.
 *  - 100점이 확인되지 않은 곳은 잰 값 그대로, 아직 재지 않은 곳은 `null`("점검 중")로 둔다.
 *  - 별도 진행 중인 `💯 전 사이트 SEO 전수조사 및 100점 달성` 작업이 끝나면
 *    이 파일의 `score` 값만 100으로 바꾸면 화면·배지·문구가 한꺼번에 갱신된다(컴포넌트 수정 불필요).
 */

export type SeoProofSite = {
  id: string;
  name: string;
  href: string;
  /** 로컬 아이콘(`/family-icons/...`) 또는 그 사이트의 실제 favicon 주소. */
  icon: string;
  /** 이 진단 도구로 잰 점수. 아직 재지 않았으면 null. */
  score: number | null;
  /** 점수를 확인한 날(표시용). */
  measuredAt?: string;
};

/** 측정일 — 전수 재측정 때 한 곳만 바꾸면 된다. */
export const SEO_PROOF_MEASURED_AT = "2026-12-10";

export const seoProofSites: readonly SeoProofSite[] = [
  { id: "bizaito", name: "비자이토", href: "https://www.bizaito.com", icon: "/family-icons/bizaito.png", score: 100, measuredAt: SEO_PROOF_MEASURED_AT },
  { id: "salesman365", name: "세일즈맨 365", href: "https://www.bizaito.com/salesman365", icon: "/family-icons/bizaito.png", score: null },
  { id: "neora", name: "니오라", href: "https://neora.bizaito.com", icon: "https://neora.bizaito.com/favicon.ico", score: null },
  { id: "neostools", name: "네오스툴즈", href: "https://neostools.com", icon: "/family-icons/neos-tools.png", score: null },
  { id: "tax", name: "세금계산소", href: "https://tax.neostools.com", icon: "/family-icons/tax.png", score: 94, measuredAt: SEO_PROOF_MEASURED_AT },
  { id: "invoice", name: "견적계산소", href: "https://invoice.neostools.com", icon: "/family-icons/tax.png", score: null },
  { id: "fixworld", name: "픽스월드", href: "https://fixworld.app", icon: "/family-icons/fix-world.png", score: null },
  { id: "indexworld", name: "인덱스월드", href: "https://indexworld.app", icon: "/family-icons/index-world.png", score: null },
  { id: "primecodinglab", name: "프라임코딩랩", href: "https://primecodinglab.com", icon: "/family-icons/prime-coding-lab.png", score: null },
  { id: "backlinksignal", name: "백링크 시그널", href: "https://backlinksignal.com", icon: "/family-icons/backlink-signal.png", score: null },
  { id: "ohmyrental", name: "오마이렌탈", href: "https://rental.bizaito.com", icon: "/family-icons/ohmyrental.png", score: 94, measuredAt: SEO_PROOF_MEASURED_AT },
  { id: "challenzia", name: "챌린지아", href: "https://play.bizaito.com", icon: "/family-icons/play.png", score: 83, measuredAt: SEO_PROOF_MEASURED_AT },
  { id: "funding365", name: "지원금365", href: "https://fund.bizaito.com", icon: "/family-icons/funding365.png", score: 89, measuredAt: SEO_PROOF_MEASURED_AT },
  { id: "jiwon365", name: "지원사업365", href: "https://jiwon365.com", icon: "/family-icons/funding365.png", score: null },
  { id: "shopping", name: "쇼핑 비자이토", href: "https://shopping.bizaito.com", icon: "/family-icons/shopping.png", score: 94, measuredAt: SEO_PROOF_MEASURED_AT },
  { id: "kkotbaro", name: "꽃바로", href: "https://flower.bizaito.com", icon: "/family-icons/kkotbaro.png", score: null },
  { id: "shortform", name: "숏폼 SaaS", href: "https://shortform.bizaito.com", icon: "/family-icons/shortform.png", score: 89, measuredAt: SEO_PROOF_MEASURED_AT },
  { id: "dbtalk", name: "디비톡", href: "https://www.dbtalk.biz", icon: "/family-icons/dbtalk.png", score: null },
  { id: "sajumaster", name: "사주마스터", href: "https://sajumaster.club", icon: "https://sajumaster.club/favicon.ico", score: 89, measuredAt: SEO_PROOF_MEASURED_AT },
  { id: "travel", name: "여행 비자이토", href: "https://travel.bizaito.com", icon: "https://travel.bizaito.com/favicon.ico", score: null },
  { id: "taxpro", name: "택스프로", href: "https://taxpro.bizaito.com", icon: "https://taxpro.bizaito.com/favicon.ico", score: 86, measuredAt: SEO_PROOF_MEASURED_AT },
  { id: "winnertradingx", name: "위너트레이딩 X", href: "https://winnertradingx.com", icon: "/family-icons/winner-trading-x.png", score: null },
  { id: "clickbank", name: "클릭뱅크 저널", href: "https://clickbank.bizaito.com", icon: "/family-icons/clickbank.png", score: null },
  { id: "cloudtem", name: "클라우드템", href: "https://cloudtem.co.kr", icon: "/family-icons/cloudtem.png", score: null },
  { id: "snapq", name: "스냅큐", href: "https://snapq.pages.dev", icon: "https://snapq.pages.dev/favicon.ico", score: 94, measuredAt: SEO_PROOF_MEASURED_AT },
];
