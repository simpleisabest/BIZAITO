/**
 * BIZAITO 매거진 — 마케팅 스토리 & AI 비즈니스 (/news)
 *
 * 원칙
 * - 글은 정적 TypeScript 데이터다. DB·CMS 없이 빌드에 포함되어 비용이 0원이다.
 * - 화면(목록·본문·목차·FAQ)과 JSON-LD(Article·BreadcrumbList·FAQPage)는
 *   **같은 객체 하나**에서 만든다. (src/lib/news/magazine-seo.ts)
 * - 확인되지 않은 수치를 사실처럼 쓰지 않는다. 계산 예시는 '가정'을 화면에 밝힌다.
 * - 모든 글은 /store 또는 /cloudtem 전환 CTA를 갖는다. 클라우드템은 제휴(추천)
 *   링크이므로 CTA 옆에 고지 문구를 함께 출력한다. (표시광고법)
 */
import { magazineArticles } from "./magazine-articles";
import { UPGRADE_2026_12 } from "./magazine-upgrade-2026-12";

/**
 * 매거진 디렉토리 5개. `id`가 곧 주소(`/news/ai`)가 된다.
 * 기존 글 URL(`/news/[slug]`)은 그대로 두고, 글을 디렉토리로만 다시 묶었다.
 */
export type MagazineCategoryId =
  | "ai"
  | "ai-prompt"
  | "ai-image"
  | "ai-agent"
  | "it"
  | "it-tools"
  | "it-cost"
  | "it-docs"
  | "marketing"
  | "marketing-search"
  | "marketing-ad"
  | "marketing-crm"
  | "business"
  | "business-ebook"
  | "business-shop"
  | "business-legal"
  | "life"
  | "life-grant"
  | "life-cost"
  | "life-rental";

export type MagazineCategory = Readonly<{
  id: MagazineCategoryId;
  label: string;
  /** 카드·배지에 쓰는 짧은 이름 */
  shortLabel: string;
  /** 목록·메타 설명에 쓰는 한 줄 */
  description: string;
  /** 디렉토리 화면 H1 */
  headline: string;
  /** 디렉토리 화면 소개 문단 */
  intro: string;
  /** 검색 결과에 쓰는 meta description(한 문장, 중복 문구 없이) */
  metaDescription: string;
  /** 커버·배지에 쓰는 영문 라벨 */
  badgeLabel: string;
  /** Tailwind 색 조합(배지·점) */
  tone: string;
  /** 커버 그라데이션 시작·끝 색 */
  gradient: readonly [string, string];
  /** 탭을 묶는 상위 그룹(디렉토리 목록의 소제목) */
  group: "AI" | "IT" | "마케팅" | "창업" | "생활";
}>;

/**
 * 매거진 디렉토리 20개 — 2026-12-11 확장.
 * 5개 그룹(AI·IT·마케팅·창업·생활) × 4개 주제.
 * 기존 5개(ai·it·marketing·business·life) 주소는 그대로 두고 15개를 더했다.
 * `id`가 곧 주소(`/news/ai`)이고, 글 주소(`/news/[slug]`)는 그대로다.
 */
export const magazineCategories: readonly MagazineCategory[] = [
  // ── AI ─────────────────────────────────────────────
  {
    id: "ai",
    label: "AI 실무·자동화",
    shortLabel: "AI",
    description: "ChatGPT·Claude·바이브코딩·에이전트를 내 업무에 붙이는 순서",
    headline: "AI는 도구가 아니라\n순서입니다.",
    intro:
      "ChatGPT·Claude·바이브코딩·에이전트를 실제 업무에 붙이는 순서를 다룹니다. 어떤 일을 AI에 맡기고 무엇을 사람이 남겨야 하는지, 문의 응대·문서 행정·콘텐츠·상품 사진까지 실행 단위로 정리합니다.",
    metaDescription:
      "ChatGPT·Claude·에이전트를 실제 업무에 붙이는 순서. 문의 응대·문서 행정·콘텐츠를 실행 단위로 정리한 비자이토 매거진 AI 디렉토리입니다.",
    badgeLabel: "AI PRACTICE",
    tone: "bg-sky-50 text-sky-700 ring-sky-100",
    gradient: ["#0b4a6f", "#0ea5e9"],
    group: "AI",
  },
  {
    id: "ai-prompt",
    label: "AI 프롬프트·글쓰기",
    shortLabel: "프롬프트",
    description: "프롬프트보다 먼저 정할 재료, AI로 문구와 콘텐츠를 끝내는 순서",
    headline: "AI는 질문보다\n재료가 먼저입니다.",
    intro:
      "AI 글쓰기가 잘 안 되는 이유는 프롬프트 문장보다 '무엇을 넣고 무엇을 뺄지'에 있습니다. 상세페이지 문구, 블로그 글, 30일치 콘텐츠를 AI로 만들 때 먼저 준비할 재료와 검수 순서를 정리합니다.",
    metaDescription:
      "AI로 상세페이지 문구·블로그·30일 콘텐츠를 만드는 순서. 프롬프트보다 먼저 준비할 재료와 사람이 검수할 지점을 정리했습니다.",
    badgeLabel: "AI WRITING",
    tone: "bg-cyan-50 text-cyan-700 ring-cyan-100",
    gradient: ["#0e7490", "#22d3ee"],
    group: "AI",
  },
  {
    id: "ai-image",
    label: "AI 이미지·상품 사진",
    shortLabel: "이미지",
    description: "스마트폰 사진과 AI 보정으로 상세페이지 이미지를 만드는 법",
    headline: "사진 한 장이\n상세페이지를 바꿉니다.",
    intro:
      "상품 사진은 촬영 장비보다 순서가 중요합니다. 스마트폰으로 찍은 사진을 AI로 보정하고, 배경·크기·용도를 정해 상세페이지에 넣는 과정을 실제 작업 순서로 정리합니다.",
    metaDescription:
      "스마트폰 사진과 AI 보정으로 쇼핑몰 상세페이지 이미지를 만드는 순서. 촬영·보정·배치까지 작업 단위로 정리했습니다.",
    badgeLabel: "AI IMAGE",
    tone: "bg-teal-50 text-teal-700 ring-teal-100",
    gradient: ["#115e59", "#14b8a6"],
    group: "AI",
  },
  {
    id: "ai-agent",
    label: "AI 비서·에이전트",
    shortLabel: "에이전트",
    description: "AI를 갈아타도 남는 업무 자산과 반복 행정 자동화",
    headline: "AI를 갈아타도\n일이 남게.",
    intro:
      "AI 도구는 계속 바뀝니다. 도구가 바뀌어도 남는 것은 내 업무 자산(문서·템플릿·기록)입니다. 견적서·세금계산서 같은 반복 행정을 자동화하고, 상호운용 컨텍스트를 정리하는 방법을 다룹니다.",
    metaDescription:
      "AI 도구를 바꿔도 남는 업무 자산 정리법과 견적서·세금계산서 반복 행정 자동화 순서를 다룬 비자이토 매거진입니다.",
    badgeLabel: "AI AGENT",
    tone: "bg-indigo-50 text-indigo-700 ring-indigo-100",
    gradient: ["#312e81", "#6366f1"],
    group: "AI",
  },
  // ── IT ─────────────────────────────────────────────
  {
    id: "it",
    label: "IT·웹·도구",
    shortLabel: "IT",
    description: "클라우드·보안·무료 도구·사이트 운영을 혼자 관리하는 법",
    headline: "혼자서도\n사이트는 돌아가야 합니다.",
    intro:
      "클라우드·보안·무료 도구·사이트 운영을 직원 없이 관리하는 방법을 다룹니다. 구독료 점검, 설치 없이 쓰는 도구, 도메인·SSL·백업처럼 매달 한 번 확인하면 되는 항목을 순서로 정리합니다.",
    metaDescription:
      "클라우드·보안·무료 도구·사이트 운영을 직원 없이 관리하는 법. 구독료 점검부터 도메인·SSL·백업까지 순서로 정리했습니다.",
    badgeLabel: "IT & TOOLS",
    tone: "bg-indigo-50 text-indigo-700 ring-indigo-100",
    gradient: ["#1e1b4b", "#4f46e5"],
    group: "IT",
  },
  {
    id: "it-tools",
    label: "무료 도구·생산성",
    shortLabel: "도구",
    description: "설치·회원가입 없이 5분에 끝내는 PDF·이미지·텍스트 도구",
    headline: "설치하지 말고\n5분에 끝냅니다.",
    intro:
      "PDF 합치기, 이미지 자르기, 글자수 세기처럼 자주 쓰지만 돈을 내기 아까운 작업을 무료 도구로 끝내는 순서를 정리합니다. 어떤 파일이 올라가는지, 결과물을 어디에 두어야 다시 찾기 쉬운지도 함께 다룹니다.",
    metaDescription:
      "PDF·이미지·글자수 같은 반복 작업을 설치 없이 5분에 끝내는 무료 도구 사용 순서와 파일 관리법을 정리했습니다.",
    badgeLabel: "FREE TOOLS",
    tone: "bg-blue-50 text-blue-700 ring-blue-100",
    gradient: ["#1e3a8a", "#3b82f6"],
    group: "IT",
  },
  {
    id: "it-cost",
    label: "구독료·SaaS 비용",
    shortLabel: "구독료",
    description: "안 쓰는 구독을 찾아 월 고정비를 줄이는 점검 순서",
    headline: "안 쓰는 구독이\n가장 비쌉니다.",
    intro:
      "매달 빠져나가는 구독료는 한 번에 정리하지 않으면 계속 남습니다. 결제 내역에서 구독을 골라내고, 남길 것과 지울 것을 판단해 월 고정비를 줄이는 순서를 정리합니다.",
    metaDescription:
      "안 쓰는 SaaS·구독을 찾아 월 고정비를 줄이는 점검 순서. 결제 내역 확인부터 해지·대체 도구 선택까지 정리했습니다.",
    badgeLabel: "SAAS COST",
    tone: "bg-slate-50 text-slate-700 ring-slate-200",
    gradient: ["#334155", "#64748b"],
    group: "IT",
  },
  {
    id: "it-docs",
    label: "문서·계약서 보관",
    shortLabel: "문서",
    description: "휴대폰으로 계약서를 PDF로 남기고 3년 뒤에도 찾는 법",
    headline: "3년 뒤에도\n찾을 수 있어야 합니다.",
    intro:
      "계약서·견적서·영수증은 종이로 두면 잃어버리고, 아무 폴더에나 넣으면 다시 찾지 못합니다. 휴대폰으로 스캔해 이름 규칙에 맞춰 보관하고, 필요할 때 바로 꺼내는 방법을 다룹니다.",
    metaDescription:
      "휴대폰으로 계약서·영수증을 PDF로 남기고 3년 뒤에도 찾을 수 있게 보관하는 5단계와 파일 이름 규칙을 정리했습니다.",
    badgeLabel: "DOCS & ARCHIVE",
    tone: "bg-gray-50 text-gray-700 ring-gray-200",
    gradient: ["#292524", "#78716c"],
    group: "IT",
  },
  // ── 마케팅 ─────────────────────────────────────────
  {
    id: "marketing",
    label: "마케팅·전환",
    shortLabel: "마케팅",
    description: "클릭을 DB와 결제로 잇는 퍼널과 리뷰·재구매 동선",
    headline: "검색에서 온 사람이\n고객으로 남게.",
    intro:
      "광고·리뷰·프로모션으로 들어온 사람을 연락처와 결제로 잇는 동선을 다룹니다. 예산 배분, 리뷰 요청 시점, 연말 프로모션처럼 매출이 걸린 한 달의 실행 순서를 정리합니다.",
    metaDescription:
      "광고·리뷰·프로모션으로 온 사람을 연락처와 결제로 잇는 동선. 예산 배분·리뷰·재구매 메시지를 체크리스트로 정리했습니다.",
    badgeLabel: "MARKETING & FUNNEL",
    tone: "bg-violet-50 text-violet-700 ring-violet-100",
    gradient: ["#2a1a6e", "#7a42e8"],
    group: "마케팅",
  },
  {
    id: "marketing-search",
    label: "검색·SEO·AI 인용",
    shortLabel: "검색",
    description: "구글·네이버·AI 검색에서 인용되고 클릭되는 글과 플레이스",
    headline: "검색이 인용하는\n글을 씁니다.",
    intro:
      "구글·네이버 검색과 AI 검색(AEO·GEO)에서 인용되려면 글의 구조가 다릅니다. 플레이스 상위 노출 점검, AI 검색 인용용 글쓰기, 서치콘솔 지표 다시 계산하는 순서를 다룹니다.",
    metaDescription:
      "구글·네이버·AI 검색에서 인용되고 클릭되는 글 구조와 플레이스 점검, 서치콘솔 지표 해석 순서를 정리했습니다.",
    badgeLabel: "SEARCH & SEO",
    tone: "bg-purple-50 text-purple-700 ring-purple-100",
    gradient: ["#4c1d95", "#a855f7"],
    group: "마케팅",
  },
  {
    id: "marketing-ad",
    label: "광고·예산 설계",
    shortLabel: "광고",
    description: "30만 원으로 시작하는 광고 실험과 예산 배분",
    headline: "광고는 소재보다\n배분입니다.",
    intro:
      "처음 광고를 켤 때 정할 것은 소재가 아니라 '돈을 어떻게 나눌지'입니다. 14일 배분표, 3일마다 판단하는 기준, 광고비가 새는 지점을 찾는 순서를 정리합니다.",
    metaDescription:
      "작은 예산으로 광고를 시작할 때의 14일 배분표와 판단 기준, 광고비가 새는 지점을 찾는 순서를 정리한 비자이토 매거진입니다.",
    badgeLabel: "AD BUDGET",
    tone: "bg-fuchsia-50 text-fuchsia-700 ring-fuchsia-100",
    gradient: ["#701a75", "#d946ef"],
    group: "마케팅",
  },
  {
    id: "marketing-crm",
    label: "DB·고객관리",
    shortLabel: "DB",
    description: "폼 5칸·자동 발송·카카오 채널로 재구매를 만드는 법",
    headline: "연락처가 남아야\n다음이 있습니다.",
    intro:
      "문의는 오는데 연락처가 남지 않으면 다음 연락을 할 수 없습니다. DB 폼 설계, 1·3·7일 자동 발송, 카카오 채널 자동응답으로 재구매 동선을 만드는 방법을 다룹니다.",
    metaDescription:
      "문의 연락처를 남기는 DB 폼 5칸과 1·3·7일 자동 발송, 카카오 채널 재구매 동선 설계를 실행 순서로 정리했습니다.",
    badgeLabel: "DB & CRM",
    tone: "bg-rose-50 text-rose-700 ring-rose-100",
    gradient: ["#881337", "#f43f5e"],
    group: "마케팅",
  },
  // ── 창업 ───────────────────────────────────────────
  {
    id: "business",
    label: "1인 창업·수익화",
    shortLabel: "창업",
    description: "월 매출 기준선과 혼자 팔아도 남는 구조 만들기",
    headline: "혼자 팔아도\n구조가 남아야 합니다.",
    intro:
      "1인 사업자가 '부업'과 '본업'을 가르는 기준, 매출 구조를 만드는 순서를 다룹니다. 상품 사다리, 고정비, 남는 시간까지 숫자로 계산해 언제 본업으로 넘어갈지 판단하는 방법을 정리합니다.",
    metaDescription:
      "1인 사업자의 월 매출 기준선과 상품 사다리, 고정비 구조로 부업과 본업을 가르는 판단 기준을 숫자로 정리했습니다.",
    badgeLabel: "SOLO BUSINESS",
    tone: "bg-orange-50 text-orange-700 ring-orange-100",
    gradient: ["#7c2d12", "#ea580c"],
    group: "창업",
  },
  {
    id: "business-ebook",
    label: "전자책·리드 마그넷",
    shortLabel: "전자책",
    description: "기획부터 39,000원 판매까지, 배포 동선을 먼저 보는 법",
    headline: "만들기보다\n배포가 먼저입니다.",
    intro:
      "전자책은 만드는 일보다 '누구에게 어떤 순서로 보여 줄지'가 매출을 가릅니다. 30쪽 리드 마그넷 설계, 첫 30일 역산 일정, 판매 화면과 환불 고지까지 실행 순서로 정리합니다.",
    metaDescription:
      "전자책·리드 마그넷을 기획해 판매까지 가는 30일 일정과 배포 동선, 판매 화면·환불 고지 순서를 정리했습니다.",
    badgeLabel: "EBOOK",
    tone: "bg-amber-50 text-amber-700 ring-amber-100",
    gradient: ["#78350f", "#f59e0b"],
    group: "창업",
  },
  {
    id: "business-shop",
    label: "쇼핑몰·결제·분양",
    shortLabel: "쇼핑몰",
    description: "직원 없이 쇼핑몰을 돌리는 세팅과 프랜차이즈 분양 구조",
    headline: "쇼핑몰은\n혼자 돌아가야 합니다.",
    intro:
      "상품 등록·결제·배송·정산을 혼자 처리하려면 세팅 순서가 중요합니다. 쇼핑몰 첫 주 세팅, 본사 플랫폼과 사업자별 분양 구조, 지점 사업자를 위한 온라인 세일즈 구조를 다룹니다.",
    metaDescription:
      "직원 없이 쇼핑몰을 돌리는 첫 주 세팅 순서와 본사 플랫폼·사업자 분양 구조, 지점 사업자용 온라인 세일즈 비용을 정리했습니다.",
    badgeLabel: "SHOP & FRANCHISE",
    tone: "bg-red-50 text-red-700 ring-red-100",
    gradient: ["#7f1d1d", "#ef4444"],
    group: "창업",
  },
  {
    id: "business-legal",
    label: "법적 리스크·고지",
    shortLabel: "법률",
    description: "광고·DB·전자책에서 실제로 걸리는 것과 사전 고지",
    headline: "팔기 전에\n걸리는 것을 먼저 봅니다.",
    intro:
      "1인 사업자가 실제로 문제가 되는 지점은 광고 표현, 개인정보 수집·이용 동의, 전자책 환불 고지입니다. 무엇을 어떻게 적어야 하는지, 어떤 문구를 쓰면 안 되는지 체크리스트로 정리합니다.",
    metaDescription:
      "1인 사업자가 광고·DB·전자책에서 실제로 걸리는 법적 지점과 사전 고지 문구, 쓰면 안 되는 표현을 체크리스트로 정리했습니다.",
    badgeLabel: "LEGAL CHECK",
    tone: "bg-stone-50 text-stone-700 ring-stone-200",
    gradient: ["#1c1917", "#57534e"],
    group: "창업",
  },
  // ── 생활 ───────────────────────────────────────────
  {
    id: "life",
    label: "생활·살림",
    shortLabel: "생활",
    description: "집에서 생기는 문제를 5분에 확인하고 해결하는 순서",
    headline: "집에서 생긴 문제는\n집에서 먼저 확인합니다.",
    intro:
      "프린터가 오프라인일 때, 스캐너가 안 잡힐 때처럼 집과 사무실에서 바로 생기는 문제를 다룹니다. 수리 기사를 부르기 전에 5분 안에 확인할 순서와, 그대로 안 되면 무엇을 준비해 연락할지 정리합니다.",
    metaDescription:
      "프린터·스캐너 등 집에서 생기는 문제를 5분에 확인하는 순서와 수리 전 준비 사항을 정리한 비자이토 매거진 생활 디렉토리입니다.",
    badgeLabel: "LIFE & HOME",
    tone: "bg-emerald-50 text-emerald-700 ring-emerald-100",
    gradient: ["#064e3b", "#10b981"],
    group: "생활",
  },
  {
    id: "life-grant",
    label: "정부 지원금",
    shortLabel: "지원금",
    description: "공고문 다섯 줄 읽는 법과 신청 전 확인 순서",
    headline: "공고문은\n다섯 줄이면 충분합니다.",
    intro:
      "지원금은 정보를 먼저 본 사람이 가져갑니다. 다만 공고문에는 자격·제외 업종·증빙이 흩어져 있어, 다섯 줄만 먼저 읽고 준비할 가치가 있는지 판단하는 순서를 정리합니다.",
    metaDescription:
      "정부 지원금 공고문에서 먼저 볼 다섯 줄과 신청 전 확인 순서, 자격·제외 업종·증빙을 확인하는 방법을 정리했습니다.",
    badgeLabel: "GRANTS",
    tone: "bg-lime-50 text-lime-700 ring-lime-100",
    gradient: ["#365314", "#84cc16"],
    group: "생활",
  },
  {
    id: "life-cost",
    label: "고정비·절약",
    shortLabel: "고정비",
    description: "전기·통신·구독료를 고지서 보기 전에 줄이는 순서",
    headline: "고지서를 보기 전에\n줄입니다.",
    intro:
      "겨울 전기요금, 통신비, 구독료는 고지서를 받은 뒤에는 손쓸 수 없는 경우가 많습니다. 난방·대기전력·계약 조건을 미리 확인해 다음 고지서를 낮추는 순서를 정리합니다.",
    metaDescription:
      "겨울 전기요금과 통신·구독료를 고지서 받기 전에 줄이는 점검 순서. 난방·대기전력·계약 조건 확인법을 정리했습니다.",
    badgeLabel: "FIXED COST",
    tone: "bg-green-50 text-green-700 ring-green-100",
    gradient: ["#14532d", "#22c55e"],
    group: "생활",
  },
  {
    id: "life-rental",
    label: "렌탈·구독 비교",
    shortLabel: "렌탈",
    description: "정수기·공기청정기를 살까 빌릴까, 총액으로 비교",
    headline: "월 요금이 아니라\n총액으로 봅니다.",
    intro:
      "정수기·공기청정기 같은 생활 가전은 '월 2만 원' 광고와 실제 납입 총액이 다릅니다. 설치비·관리비·필터값을 더한 36개월 총액으로 사는 것과 빌리는 것을 비교하는 방법을 정리합니다.",
    metaDescription:
      "정수기·공기청정기를 살지 빌릴지 36개월 총액으로 비교하는 5단계. 설치비·관리비·필터값까지 더해 계산합니다.",
    badgeLabel: "RENTAL",
    tone: "bg-emerald-50 text-emerald-700 ring-emerald-100",
    gradient: ["#065f46", "#34d399"],
    group: "생활",
  },
] as const;

/** 디렉토리 목록의 그룹 순서 */
export const magazineCategoryGroups = ["AI", "IT", "마케팅", "창업", "생활"] as const;

/** 같은 그룹의 디렉토리 — 디렉토리 화면의 '같은 그룹' 목록에 쓴다. */
export function magazineCategoriesInGroup(group: MagazineCategory["group"]): readonly MagazineCategory[] {
  return magazineCategories.filter((category) => category.group === group);
}

export const magazineAuthor = {
  name: "유광호",
  role: "비자이토(BIZAITO) 대표 · 1인 자동화 운영",
  bio: "광고·DB·스토어·자동 발송을 혼자 돌리는 1인 사업자를 위한 구조를 만들고 강의합니다. 이 매거진의 모든 글은 실제 운영 순서를 기준으로 씁니다.",
} as const;

/** 글에 붙는 전환 CTA. href는 BIZAITO 안의 실제 경로만 쓴다. */
export type MagazineCtaId =
  | "store-all"
  | "store-ebook"
  | "store-coach"
  | "store-funnel"
  | "store-franchise"
  | "store-neora"
  | "store-prime"
  | "cloudtem"
  | "site-fund365"
  | "site-rental"
  | "site-neora"
  | "site-dbtalk"
  | "site-neostools"
  | "site-backlink"
  | "site-fixworld"
  | "site-autoaction";

export type MagazineCta = Readonly<{
  label: string;
  href: string;
  /** CTA 아래 한 줄 설명 */
  description: string;
  /** 제휴(추천) 링크 고지가 필요한지 */
  sponsored: boolean;
  /** BIZAITO 밖 주소(운영 사이트)로 나가는 CTA */
  external?: boolean;
}>;

export const magazineCtas: Readonly<Record<MagazineCtaId, MagazineCta>> = {
  "store-all": {
    label: "비자이토 스토어 전체 보기",
    href: "/store",
    description: "전자책·30분 진단·퍼널 세팅·4주 창업반을 한 화면에서 비교",
    sponsored: false,
  },
  "store-ebook": {
    label: "오토디비 마스터 전자책 보기",
    href: "/store/autodb-master",
    description: "A4 60쪽 · 4부 20장 · 39,000원 · 결제 즉시 다운로드",
    sponsored: false,
  },
  "store-coach": {
    label: "전자책 + 30분 1:1 진단 보기",
    href: "/store/autodb-coach",
    description: "책의 순서를 내 계정에 대입하는 30분 화면 점검 · 99,000원",
    sponsored: false,
  },
  "store-funnel": {
    label: "퍼널·DB 세팅 대행 보기",
    href: "/store/autodb-funnel",
    description: "랜딩·폼·중앙 DB·1·3·7일 자동 발송까지 한 벌 · 600,000원",
    sponsored: false,
  },
  "store-franchise": {
    label: "네트워크·프랜차이즈 전용 수익형 블로그 보기",
    href: "/store/franchise-network-mall",
    description: "네트워크 홈페이지 1개 + 수익형 사이트 4개 · 10인 이상 · 결제 11,000,000원",
    sponsored: false,
  },
  "store-neora": {
    label: "니오라 사업자 쇼핑몰 보기",
    href: "/store/neora-shop-full",
    description: "내 이름·내 도메인 쇼핑몰 · 일시불 550,000원 · 월 33,000원 · 연 330,000원",
    sponsored: false,
  },
  "store-prime": {
    label: "프라임 코딩 랩 제작 상품 보기",
    href: "/store/prime-coding-lab-business",
    description: "소개 페이지 770,000원 · 비즈니스 1,320,000원 · AI·결제형 2,970,000원",
    sponsored: false,
  },
  cloudtem: {
    label: "클라우드템 AI 쇼핑몰 0원으로 시작",
    href: "/cloudtem/trial",
    description: "결제 정보 없이 무료 체험 신청 → 0원 체험 링크",
    sponsored: true,
  },
  "site-fund365": {
    label: "지원금365에서 내 지원금 찾기",
    href: "https://fund.bizaito.com",
    description: "회원가입 없이 자격에 맞는 지원사업 공고를 검색 · 새 공고 알림",
    sponsored: false,
    external: true,
  },
  "site-rental": {
    label: "오마이렌탈에서 총액 비교하기",
    href: "https://rental.bizaito.com",
    description: "정수기·인터넷·장기렌트를 제휴카드 할인 없이 실제 납입 총액으로 비교",
    sponsored: false,
    external: true,
  },
  "site-neora": {
    label: "니오라 사업자 쇼핑몰 보기",
    href: "https://neora.bizaito.com",
    description: "내 사업자 이름으로 쓰는 니오라 스킨케어·웰니스 53종 쇼핑몰",
    sponsored: false,
    external: true,
  },
  "site-dbtalk": {
    label: "디비톡에서 DB 관리 구조 보기",
    href: "https://www.dbtalk.biz",
    description: "상품·상담·계약을 한 줄로 잇는 AI 모객 관리",
    sponsored: false,
    external: true,
  },
  "site-neostools": {
    label: "네오스 툴즈 무료 도구 쓰기",
    href: "https://neostools.com",
    description: "설치·회원가입 없이 쓰는 PDF·이미지·텍스트 도구 모음",
    sponsored: false,
    external: true,
  },
  "site-backlink": {
    label: "백링크 시그널에서 색인 점검하기",
    href: "https://backlinksignal.com",
    description: "백링크 레이더 · SEO · AI 검색 인용 점검",
    sponsored: false,
    external: true,
  },
  "site-fixworld": {
    label: "FIX-WORLD에서 증상별 해결법 보기",
    href: "https://fixworld.app",
    description: "프린터·스캐너 오류를 증상별로 찾는 해결 가이드",
    sponsored: false,
    external: true,
  },
  "site-autoaction": {
    label: "오토액션에서 자동 블로그·홈페이지 보기",
    href: "https://autoaction.site",
    description: "내 홈페이지에 매일 검색 유입 글이 자동 발행되는 시스템",
    sponsored: false,
    external: true,
  },
} as const;

/**
 * 디렉토리별로 '이 글과 맞는' 대표 CTA. 글의 primaryCta는 반드시 자기 디렉토리
 * 목록 안에서 골라야 한다(주제와 무관한 판매 링크가 붙는 것을 막는 검사 기준).
 */
export const magazineDirectoryCtas: Readonly<Record<MagazineCategoryId, readonly MagazineCtaId[]>> = {
  ai: ["store-all", "store-ebook", "store-funnel", "store-coach", "cloudtem", "site-dbtalk", "site-neostools", "site-autoaction"],
  "ai-prompt": ["store-all", "store-ebook", "store-coach", "store-funnel", "site-dbtalk"],
  "ai-image": ["store-all", "store-ebook", "cloudtem", "site-neostools"],
  "ai-agent": ["store-all", "store-ebook", "store-coach", "store-funnel", "site-dbtalk"],
  it: ["store-all", "site-neostools", "site-backlink", "site-fixworld", "cloudtem", "site-autoaction"],
  "it-tools": ["site-neostools", "store-all", "site-fixworld", "cloudtem"],
  "it-cost": ["store-all", "site-neostools", "cloudtem", "site-backlink"],
  "it-docs": ["site-neostools", "store-all", "site-fixworld"],
  marketing: ["store-all", "store-funnel", "store-ebook", "store-coach", "site-backlink", "site-dbtalk", "site-autoaction"],
  "marketing-search": ["store-all", "store-funnel", "store-ebook", "site-backlink", "site-dbtalk"],
  "marketing-ad": ["store-all", "store-funnel", "store-ebook", "store-coach"],
  "marketing-crm": ["store-all", "store-funnel", "store-ebook", "site-dbtalk", "site-neostools"],
  business: ["store-all", "store-ebook", "store-coach", "store-funnel", "store-franchise", "store-neora", "cloudtem", "site-neora", "site-autoaction"],
  "business-ebook": ["store-ebook", "store-coach", "store-all", "cloudtem"],
  "business-shop": ["store-franchise", "store-neora", "store-all", "cloudtem", "site-neora"],
  "business-legal": ["store-all", "store-ebook", "store-coach", "site-neostools"],
  life: ["site-fixworld", "site-fund365", "site-rental", "site-neostools", "store-all", "site-autoaction"],
  "life-grant": ["site-fund365", "site-rental", "store-all", "site-fixworld"],
  "life-cost": ["site-fund365", "site-rental", "store-all", "site-fixworld", "site-neostools"],
  "life-rental": ["site-rental", "site-fund365", "store-all", "site-fixworld"],
};

/** 제휴 고지 문구. CTA를 그리는 모든 곳에서 같은 문장을 쓴다. */
export const sponsoredDisclosure =
  "클라우드템은 비자이토의 제휴(추천) 링크로 연결됩니다. 신청 시 비자이토에 수수료가 지급될 수 있고, 무료 체험 단계에서는 결제가 발생하지 않습니다.";

/**
 * 매거진 글 하단의 '운영 사이트 12곳'은 `src/config/news-network.ts`에서 한 번만 정의한다.
 * 글마다 다른 '이 글 관련' 표시는 글의 `familySiteIds`로 한다.
 */

export type MagazineBlock =
  | Readonly<{ type: "paragraph"; text: string }>
  | Readonly<{ type: "list"; ordered?: boolean; items: readonly string[] }>
  | Readonly<{ type: "checklist"; title?: string; items: readonly string[] }>
  | Readonly<{
      type: "table";
      caption?: string;
      head: readonly string[];
      rows: readonly (readonly string[])[];
    }>
  | Readonly<{
      /** 네오스툴즈 도구·챌린지아 미니게임을 본문에 직접 임베드한다(2026-12-15 지시). */
      type: "embed";
      label?: string;
      note?: string;
      tool?: Readonly<{ src: string; title: string }>;
      game?: Readonly<{ src: string; title: string }>;
    }>
  | Readonly<{ type: "callout"; tone: "note" | "tip" | "warning"; title: string; text: string }>
  | Readonly<{
      type: "image";
      /** public/news 아래 정적 자산. 예: /news/group-hq-meeting.jpg */
      src: string;
      alt: string;
      caption?: string;
      /** 사진 출처(라이선스·저작자). 사진 아래 작게 표시한다. */
      credit?: string;
      /** 실제 운영 화면 캡처를 서비스 카드로 보여 줄 때만 쓴다. */
      link?: Readonly<{ href: string; label: string; logoSrc: string; note?: string }>;
    }>;

export type MagazineSection = Readonly<{
  /** 목차 앵커. 글 안에서 유일해야 한다. */
  id: string;
  heading: string;
  body: readonly MagazineBlock[];
}>;

export type MagazineFaq = Readonly<{ question: string; answer: string }>;

/** 글 목록·본문 상단에 쓰는 썸네일. public/images/magazine 아래 정적 자산을 가리킨다. */
export type MagazineThumbnail = Readonly<{ src: string; alt: string }>;

export type MagazineArticle = Readonly<{
  slug: string;
  category: MagazineCategoryId;
  /** H1 · 검색 결과 제목 */
  title: string;
  /** 부제(dek). Article.description으로도 쓴다. */
  subtitle: string;
  /** 목록 카드용 한 줄 요약 */
  excerpt: string;
  /** 이 글을 읽으면 좋은 사람 */
  audience: string;
  author: string;
  publishedAt: string;
  updatedAt: string;
  readingMinutes: number;
  keywords: readonly string[];
  /** 글 하단에 회색 칩으로 보이는 해시태그(숨김 텍스트 아님). */
  hashtags?: readonly string[];
  /** 셀러 상품 등록으로 자동 발행된 글인지. */
  autoGenerated?: boolean;
  /** 목록 카드·본문 상단 썸네일(없으면 기존 그라데이션 블록으로 대체) */
  thumbnail?: MagazineThumbnail;
  /** 본문 아래 '함께 보면 좋은 패밀리 사이트' — family-sites.ts의 id */
  familySiteIds?: readonly string[];
  /** 본문 위 '핵심 요약' 3개 */
  keyPoints: readonly string[];
  sections: readonly MagazineSection[];
  faq: readonly MagazineFaq[];
  primaryCta: MagazineCtaId;
  secondaryCta?: MagazineCtaId;
  /** 본문 중간 CTA 위치. sections[index] 뒤에 삽입한다. */
  inlineCta?: Readonly<{ afterSectionIndex: number; cta: MagazineCtaId }>;
  relatedSlugs: readonly string[];
}>;

export const allMagazineArticles: readonly MagazineArticle[] = [...magazineArticles]
  .map((article) => {
    const extra = UPGRADE_2026_12[article.slug];
    if (!extra) return article;
    return {
      ...article,
      sections: [...article.sections, ...extra],
      updatedAt: article.updatedAt < "2026-12-15" ? "2026-12-15" : article.updatedAt,
    };
  })
  .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

export function isMagazineCategoryId(value: string | null | undefined): value is MagazineCategoryId {
  return magazineCategories.some((category) => category.id === value);
}

export function findMagazineCategory(id: MagazineCategoryId): MagazineCategory {
  const found = magazineCategories.find((category) => category.id === id);
  if (!found) throw new Error(`Unknown magazine category: ${id}`);
  return found;
}

/** 디렉토리 화면 주소. 글 주소(`/news/[slug]`)와 같은 깊이의 정적 경로를 쓴다. */
export function magazineDirectoryPath(id: MagazineCategoryId) {
  return `/news/${id}`;
}

export function findMagazineArticle(slug: string): MagazineArticle | undefined {
  return allMagazineArticles.find((article) => article.slug === slug);
}

export function listMagazineArticles(category?: MagazineCategoryId | null): readonly MagazineArticle[] {
  if (!category) return allMagazineArticles;
  return allMagazineArticles.filter((article) => article.category === category);
}

export function countMagazineArticles(category: MagazineCategoryId): number {
  return allMagazineArticles.filter((article) => article.category === category).length;
}

/** 같은 카테고리를 먼저, 그다음 최신순으로 최대 limit개. */
export function relatedMagazineArticles(article: MagazineArticle, limit = 3): readonly MagazineArticle[] {
  const picked: MagazineArticle[] = [];
  const push = (candidate: MagazineArticle) => {
    if (candidate.slug === article.slug) return;
    if (picked.some((item) => item.slug === candidate.slug)) return;
    if (picked.length < limit) picked.push(candidate);
  };
  article.relatedSlugs.forEach((slug) => {
    const found = findMagazineArticle(slug);
    if (found) push(found);
  });
  allMagazineArticles.filter((item) => item.category === article.category).forEach(push);
  allMagazineArticles.forEach(push);
  return picked;
}

export function magazinePath(slug: string) {
  return `/news/${slug}`;
}

export function formatMagazineDate(iso: string) {
  const [year, month, day] = iso.slice(0, 10).split("-");
  return `${year}.${month}.${day}`;
}

export function formatMagazineDateKo(iso: string) {
  const [year, month, day] = iso.slice(0, 10).split("-");
  return `${year}년 ${Number(month)}월 ${Number(day)}일`;
}

export type MagazineValidation = Readonly<{ valid: boolean; errors: readonly string[] }>;

/** 빌드·테스트에서 글의 최소 요건을 확인한다. */
export function validateMagazineArticle(article: MagazineArticle): MagazineValidation {
  const errors: string[] = [];
  if (!/^[a-z0-9-]{6,80}$/.test(article.slug)) errors.push(`${article.slug}: slug 형식`);
  if (!isMagazineCategoryId(article.category)) errors.push(`${article.slug}: 카테고리`);
  if (article.title.length < 10) errors.push(`${article.slug}: 제목이 너무 짧음`);
  if (article.subtitle.length < 40) errors.push(`${article.slug}: 부제가 너무 짧음`);
  if (article.keyPoints.length !== 3) errors.push(`${article.slug}: 핵심 요약은 3개`);
  if (article.sections.length < 4) errors.push(`${article.slug}: 본문 섹션은 4개 이상`);
  const ids = article.sections.map((section) => section.id);
  if (new Set(ids).size !== ids.length) errors.push(`${article.slug}: 섹션 앵커 중복`);
  if (article.sections.some((section) => section.body.length === 0)) {
    errors.push(`${article.slug}: 빈 섹션`);
  }
  if (article.faq.length < 2) errors.push(`${article.slug}: FAQ 2개 이상`);
  if (article.faq.some((item) => !item.question.endsWith("?") || item.answer.length < 20)) {
    errors.push(`${article.slug}: FAQ 형식`);
  }
  if (!magazineCtas[article.primaryCta]) errors.push(`${article.slug}: 대표 CTA`);
  if (
    magazineCtas[article.primaryCta] &&
    !magazineDirectoryCtas[article.category]?.includes(article.primaryCta)
  ) {
    errors.push(`${article.slug}: 디렉토리(${article.category})에 맞지 않는 대표 CTA`);
  }
  if (article.secondaryCta && !magazineCtas[article.secondaryCta]) {
    errors.push(`${article.slug}: 보조 CTA`);
  }
  if (
    article.inlineCta &&
    (article.inlineCta.afterSectionIndex < 0 ||
      article.inlineCta.afterSectionIndex >= article.sections.length)
  ) {
    errors.push(`${article.slug}: 중간 CTA 위치`);
  }
  if (article.thumbnail && (!article.thumbnail.src.startsWith("/images/") || article.thumbnail.alt.length < 5)) {
    errors.push(`${article.slug}: 썸네일 경로·대체텍스트`);
  }
  article.sections.forEach((section) =>
    section.body.forEach((block) => {
      if (block.type !== "image") return;
      if (!block.src.startsWith("/news/")) errors.push(`${article.slug}: 본문 이미지 경로 ${block.src}`);
      if (block.alt.length < 5) errors.push(`${article.slug}: 본문 이미지 대체텍스트`);
      if (
        block.link &&
        (!/^(\/|https:\/\/play\.bizaito\.com\/)/.test(block.link.href) ||
          !block.link.logoSrc.startsWith("/family-icons/"))
      ) {
        errors.push(`${article.slug}: 화면 카드 링크·로고`);
      }
    }),
  );
  article.relatedSlugs.forEach((slug) => {
    if (slug === article.slug) errors.push(`${article.slug}: 자기 자신을 관련 글로 지정`);
    if (!findMagazineArticle(slug)) errors.push(`${article.slug}: 없는 관련 글 ${slug}`);
  });
  return { valid: errors.length === 0, errors };
}
