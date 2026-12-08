/**
 * BIZAITO 운영 사업자 정보.
 *
 * 값의 근거
 * - 상호·대표·사업자등록번호·통신판매업 신고번호·사업장 주소: primecodinglab.com
 *   공개 푸터에서 확인한 값.
 * - 고객센터 이메일·전화: 전자상거래법상 표시하는 사업자 연락처.
 *
 * BIZAITO는 100% 셀프 자동화로 운영하며 전화 상담을 받지 않는다.
 * 고객 문의 창구는 이메일·카카오톡 채널('비자이토')·상품 1:1 채팅으로만 운영한다.
 * 전화번호는 전자상거래법상 표시하는 사업자 연락처(법적 고지)일 뿐이며,
 * 스팸 방지를 위해 tel: 클릭 링크를 만들지 않는다(일반 텍스트로만 표시).
 * 사업자 정보가 바뀌면 이 파일만 수정하면 푸터·법적 안내·고객지원 화면에 함께 반영된다.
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
  /** 카카오톡 채널 ‘비자이토’ — 클릭하면 바로 채팅 상담으로 연결된다. */
  kakaoChannelUrl: "https://pf.kakao.com/_TxhpeX",
  phone: "010-8040-7997",
  groupDescription: "AI 기반 종합 홍보·마케팅 · 웹서비스 그룹 비자이토",
  copyrightYear: 2026,
} as const;

export const businessInfoRows = [
  { label: "상호", value: company.legalName },
  { label: "대표", value: company.representative },
  { label: "사업자등록번호", value: company.businessNumber },
  { label: "통신판매업 신고", value: company.mailOrderNumber },
  { label: "사업장 주소", value: company.address },
  { label: "이메일", value: company.email, href: `mailto:${company.email}` },
  // 전화번호는 법적 고지용 표시다. tel: 링크(클릭 발신)는 스팸 방지를 위해 두지 않는다.
  { label: "전화", value: company.phone },
] as const;
