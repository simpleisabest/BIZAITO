/**
 * BIZAITO 운영 사업자 정보와 공식 상담 채널.
 *
 * 값의 근거
 * - 상호·대표·사업자등록번호·통신판매업 신고번호·사업장 주소: primecodinglab.com
 *   공개 푸터와 비자이토 카카오톡 채널 개설 정보에서 확인한 값.
 * - 고객센터 이메일·전화: 비자이토 대표 지정 채널.
 *
 * 사업자 정보가 바뀌면 이 파일만 수정하면 푸터·법적 안내·상담 화면에 함께 반영된다.
 */
export const company = {
  serviceName: "BIZAITO",
  serviceNameKo: "비자이토",
  legalName: "비자이토(BIZAITO)",
  representative: "유광호",
  businessNumber: "496-11-03655",
  mailOrderNumber: "제2026-서울강서-3402호",
  address: "서울특별시 강서구 금낭화로23길 25, 604-403",
  email: "simpleisabest@gmail.com",
  phone: "010-8040-7997",
  phoneHref: "tel:+821080407997",
  kakaoChannelUrl: "http://pf.kakao.com/_TxhpeX",
  groupDescription: "AI 기반 종합 홍보·마케팅 · 웹서비스 그룹 비자이토",
  copyrightYear: 2026,
} as const;

export const consultChannels = [
  {
    id: "kakao",
    label: "1:1 카톡 상담",
    shortLabel: "카톡 상담",
    description: "카카오톡 채널에서 바로 문의하세요.",
    href: company.kakaoChannelUrl,
    external: true,
  },
  {
    id: "phone",
    label: "전화 상담",
    shortLabel: "전화 상담",
    description: `${company.phone} 로 연결됩니다.`,
    href: company.phoneHref,
    external: false,
  },
] as const;

export const businessInfoRows = [
  { label: "상호", value: company.legalName },
  { label: "대표", value: company.representative },
  { label: "사업자등록번호", value: company.businessNumber },
  { label: "통신판매업 신고", value: company.mailOrderNumber },
  { label: "사업장 주소", value: company.address },
  { label: "이메일", value: company.email, href: `mailto:${company.email}` },
  { label: "전화", value: company.phone, href: company.phoneHref },
] as const;
