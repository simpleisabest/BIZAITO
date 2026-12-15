/**
 * `seo.bizaito.com` 증거 갤러리 — 대표님이 직접 만들고 운영하는 사이트 중
 * **이 진단 도구로 라이브 100점을 확인한 곳만** 싣는다.
 *
 * 2026-12-11 대표님 지시
 *  - 3열 패밀리 아이콘 그리드로 전면 교체(대표님 첨부 레이아웃 스타일).
 *  - **99점 이하 사이트는 절대 노출하지 않는다.** 100점만 수록.
 *  - 모든 타일 앞에는 그 사이트의 **실제 공식 로고/파비콘**만 쓴다(글자 플레이스홀더 금지).
 *  - 클라우드템(cloudtem.co.kr)은 대표님 직접 운영 사이트가 아니므로 제외.
 *  - 점수는 이 진단 도구로 실제로 잰 값만 적는다(지어낸 숫자 금지).
 *
 * 측정 기준: `src/lib/seo/audit.ts` 채점 엔진으로 2026-12-12 21:1x KST 라이브 전수 실측.
 * 24곳 모두 100점. 재측정에서 100점이 아닌 곳이 생기면 이 목록에서 빼거나
 * `score`를 실제 값으로 낮춘다(화면은 100점만 그린다).
 *
 * 2026-12-12 정리
 *  - `tablet.challenzia.com`(챌린지아 태블릿)은 시니어 키오스크 전용 화면이라 약관·개인정보 링크가
 *    없어 95점 → 그리드에서 뺐다(화면 자체는 기관 납품용으로 그대로 운영).
 *  - 그 자리에 라이브 100점인 `med.bizaito.com`(비자이토 메디)을 넣었다.
 *  - 타일 수와 화면 문구 숫자는 `perfectProofSites.length` 하나로 맞춘다(손으로 숫자를 쓰지 않는다).
 */

export type SeoProofSite = {
  id: string;
  name: string;
  href: string;
  /** 이 사이트의 실제 공식 로고/파비콘(로컬 사본). */
  icon: string;
  /** 한 줄 설명 — 타일 아래 작게. */
  tagline: string;
  /** 타일 아이콘 뒤 파스텔 배경색(브랜드 톤). */
  tint: string;
  /** 이 진단 도구로 잰 점수 — 100점만 화면에 그린다. */
  score: number;
  /** 점수를 확인한 날(표시용). */
  measuredAt?: string;
};

/** 측정일 — 전수 재측정 때 한 곳만 바꾸면 된다. */
export const SEO_PROOF_MEASURED_AT = "2026-12-12";

const MEASURED_AT = SEO_PROOF_MEASURED_AT;

export const seoProofSites: readonly SeoProofSite[] = [
  { id: "bizaito", name: "비자이토", href: "https://www.bizaito.com", icon: "/family-icons/bizaito.png", tagline: "AI 채널 · 스토어", tint: "#eef3ff", score: 100, measuredAt: MEASURED_AT },
  { id: "seo", name: "SEO 진단", href: "https://seo.bizaito.com", icon: "/family-icons/seo.png", tagline: "무료 홈페이지 진단", tint: "#e9f2ff", score: 100, measuredAt: MEASURED_AT },
  { id: "autoaction", name: "오토액션", href: "https://autoaction.site", icon: "/family-icons/autoaction.png", tagline: "자동 블로그 · 무인 영업", tint: "#e8f1ff", score: 100, measuredAt: MEASURED_AT },
  { id: "dreamtria", name: "드림트리아", href: "https://dreamtria.com", icon: "/family-icons/dreamtria.png", tagline: "꿈 후원 커뮤니티", tint: "#fdf3e3", score: 100, measuredAt: MEASURED_AT },
  { id: "challenzia", name: "챌린지아", href: "https://challenzia.com", icon: "/family-icons/challenzia.png", tagline: "두뇌 게임", tint: "#fff6e0", score: 100, measuredAt: MEASURED_AT },
  { id: "med", name: "비자이토 메디", href: "https://med.bizaito.com", icon: "/family-icons/med.png", tagline: "병원 · 병원비 레이더", tint: "#e8f6ee", score: 100, measuredAt: MEASURED_AT },
  { id: "funding365", name: "지원금365", href: "https://fund.bizaito.com", icon: "/family-icons/funding365.png", tagline: "정부지원금 매칭", tint: "#e9f7ef", score: 100, measuredAt: MEASURED_AT },
  { id: "stay", name: "비자이토 스테이", href: "https://stay.bizaito.com", icon: "/family-icons/stay.png", tagline: "숙박 분양몰", tint: "#eef2f9", score: 100, measuredAt: MEASURED_AT },
  { id: "interior", name: "비자이토 인테리어", href: "https://interior.bizaito.com", icon: "/family-icons/interior.png", tagline: "인테리어 분양몰", tint: "#f3f1ff", score: 100, measuredAt: MEASURED_AT },
  { id: "taxpro", name: "택스프로", href: "https://taxpro.bizaito.com", icon: "/family-icons/taxpro.png", tagline: "세무 · 노무 상담", tint: "#eef1f8", score: 100, measuredAt: MEASURED_AT },
  { id: "auto", name: "디비톡 오토", href: "https://auto.dbtalk.biz", icon: "/family-icons/auto.png", tagline: "자동차 정비 분양몰", tint: "#f1f2f6", score: 100, measuredAt: MEASURED_AT },
  { id: "clinic", name: "디비톡 클리닉", href: "https://clinic.dbtalk.biz", icon: "/family-icons/clinic.png", tagline: "병원 · 치과 분양몰", tint: "#eaf6f2", score: 100, measuredAt: MEASURED_AT },
  { id: "studio", name: "디비톡 스튜디오", href: "https://studio.dbtalk.biz", icon: "/family-icons/studio.png", tagline: "스튜디오 분양몰", tint: "#f4f2f7", score: 100, measuredAt: MEASURED_AT },
  { id: "bestpickjournal", name: "베스트픽저널", href: "https://bestpickjournal.com", icon: "/family-icons/bestpickjournal.png", tagline: "생활 정보 매거진", tint: "#eef6ff", score: 100, measuredAt: MEASURED_AT },
  { id: "sajumaster", name: "사주마스터", href: "https://sajumaster.club", icon: "/family-icons/sajumaster.png", tagline: "사주 리포트", tint: "#fdf1e6", score: 100, measuredAt: MEASURED_AT },
  { id: "snapq", name: "스냅큐", href: "https://snapq.net", icon: "/family-icons/snapq.png", tagline: "클릭뱅크 퀴즈 퍼널", tint: "#eaf3ff", score: 100, measuredAt: MEASURED_AT },
  { id: "shopping", name: "쇼핑 비자이토", href: "https://shopping.bizaito.com", icon: "/family-icons/shopping.png", tagline: "쇼핑 큐레이션", tint: "#eaf2ff", score: 100, measuredAt: MEASURED_AT },
  { id: "rental", name: "오마이렌탈", href: "https://rental.bizaito.com", icon: "/family-icons/rental.png", tagline: "렌탈 비교", tint: "#fff1e6", score: 100, measuredAt: MEASURED_AT },
  { id: "neostools", name: "네오스 툴즈", href: "https://neostools.com", icon: "/family-icons/neostools.png", tagline: "무료 온라인 도구", tint: "#e9f4ff", score: 100, measuredAt: MEASURED_AT },
  { id: "invoice", name: "인보이스", href: "https://invoice.neostools.com", icon: "/family-icons/invoice.png", tagline: "견적 · 청구서 발행", tint: "#eef3ff", score: 100, measuredAt: MEASURED_AT },
  { id: "fixworld", name: "픽스 월드", href: "https://fixworld.app", icon: "/family-icons/fixworld.png", tagline: "프린터 문제 해결", tint: "#eaf5ff", score: 100, measuredAt: MEASURED_AT },
  { id: "backlinksignal", name: "백링크 시그널", href: "https://backlinksignal.com", icon: "/family-icons/backlinksignal.png", tagline: "SEO · 백링크", tint: "#eef2ff", score: 100, measuredAt: MEASURED_AT },
  { id: "winnertradingx", name: "위너 트레이딩 X", href: "https://winnertradingx.com", icon: "/family-icons/winnertradingx.png", tagline: "페이퍼 트레이딩", tint: "#fdf2e9", score: 100, measuredAt: MEASURED_AT },
  { id: "primecodinglab", name: "프라임코딩랩", href: "https://primecodinglab.com", icon: "/family-icons/primecodinglab.png", tagline: "AI 바이브 코딩 교육", tint: "#eef2fa", score: 100, measuredAt: MEASURED_AT },
];

/** 화면에는 100점만 그린다 — 99점 이하 절대 미노출. */
export const perfectProofSites: readonly SeoProofSite[] = seoProofSites.filter((site) => site.score === 100);
