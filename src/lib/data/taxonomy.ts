import type { RadarCategoryId } from "./radar/types.ts";

export type RadarCategoryMeta = Readonly<{ label: string; hint: string }>;

/** 원문 '지원분야' 표기를 그대로 살린 분류. 자동 분류임은 화면에서 밝힌다. */
export const radarCategoryMeta: Readonly<Record<RadarCategoryId, RadarCategoryMeta>> = {
  domestic: { hint: "판로·입점·홍보", label: "내수·판로" },
  export: { hint: "전시회·물류·인증", label: "수출·해외" },
  finance: { hint: "정책자금·보증·이자", label: "금융·자금" },
  hiring: { hint: "채용·교육·일자리", label: "인력·고용" },
  management: { hint: "경영안정·소상공인", label: "경영·일반" },
  other: { hint: "기타 공고", label: "기타" },
  policy: { hint: "제도 변경·발표", label: "정책·발표" },
  startup: { hint: "창업·사업화·보육", label: "창업·사업화" },
  tech: { hint: "R&D·스마트·AI", label: "기술·R&D" },
};

export const radarCategoryOrder: readonly RadarCategoryId[] = [
  "finance",
  "management",
  "startup",
  "domestic",
  "export",
  "tech",
  "hiring",
  "policy",
  "other",
];

/** 1인 창업가가 실제로 쓰는 네 갈래 실행 데이터. 각 갈래는 패밀리 서비스로 이어진다. */
export type PracticePillar = Readonly<{
  id: string;
  eyebrow: string;
  title: string;
  summary: string;
  bullets: readonly string[];
  href: string;
  linkLabel: string;
  source: string;
}>;

export const practicePillars: readonly PracticePillar[] = [
  {
    bullets: ["공고 확인 → 자격 → 서류 → 접수 4단계", "사업자 상태·업종·지역 조건 먼저 확인", "마감 후 변경 공고 다시 확인"],
    eyebrow: "GRANT",
    href: "https://fund.bizaito.com",
    id: "grant",
    linkLabel: "지원금 찾기",
    source: "fund.bizaito.com",
    summary: "지원사업 공고를 조건별로 걸러 보고, 신청 순서대로 정리합니다.",
    title: "정부지원금·소상공인 지원사업",
  },
  {
    bullets: ["채널별 노출 → 클릭 → 상담 → 계약", "상담 전환율은 채널마다 따로 기록", "문의 응대 지연이 계약을 깎는다"],
    eyebrow: "FUNNEL",
    href: "https://www.dbtalk.biz",
    id: "funnel",
    linkLabel: "DB톡 보기",
    source: "dbtalk.biz",
    summary: "업종별로 손님이 어디서 들어와 어디서 빠지는지 퍼널 단계로 봅니다.",
    title: "1인 사업 마케팅 채널·퍼널",
  },
  {
    bullets: ["상품 등록·안내문·후속 응대 자동화", "디지털 상품은 결제·전달·환불까지 설계", "자동화 전에 손으로 한 번 돌려 본다"],
    eyebrow: "AUTOMATION",
    href: "/store",
    id: "automation",
    linkLabel: "스토어 가기",
    source: "store · news",
    summary: "혼자 돌리는 반복 업무를 줄이는 도구와 운영 순서를 정리했습니다.",
    title: "AI 자동화·디지털 상품 운영",
  },
  {
    bullets: ["검색·AI 답변에 인용되는지 점검", "공개 채널은 하나씩 끝까지 운영", "백링크보다 먼저 색인·속도 확인"],
    eyebrow: "SEO",
    href: "https://backlinksignal.com",
    id: "seo",
    linkLabel: "백링크 시그널",
    source: "backlinksignal.com",
    summary: "블로그·검색·AI 답변에서 내 사이트가 어떻게 보이는지 점검합니다.",
    title: "SEO·공개 채널 운영",
  },
] as const;

/** 데이터 화면이 지키는 기준. 화면 하단 '수집 기준'에 그대로 노출한다. */
export const dataPrinciples: readonly { title: string; body: string }[] = [
  {
    body: "공고명, 분야, 신청기간, 소관기관처럼 원문에 적힌 사실만 요약합니다. 본문과 첨부는 복제하지 않고 공식 원문으로 연결합니다.",
    title: "사실 정보만, 원문 링크로",
  },
  {
    body: "모든 항목에 출처와 수집 시각을 붙입니다. 신청 자격, 금액, 마감은 바뀔 수 있으니 접수 전 원문을 다시 확인하도록 안내합니다.",
    title: "출처와 시각을 함께",
  },
  {
    body: "개인정보, 비공개 DB, 공개되지 않은 연락처는 수집하지 않습니다. 공개된 연락처도 광고 발송 권한을 뜻하지 않습니다.",
    title: "개인정보·미공개 자료 없음",
  },
  {
    body: "수집에 실패한 출처는 숨기지 않고 '수집 실패'로 표시합니다. 확인되지 않은 숫자를 추정해 채우지 않습니다.",
    title: "실패도 그대로 표시",
  },
] as const;
