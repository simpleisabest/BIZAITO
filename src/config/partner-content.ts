/**
 * 파트너 포털( /store/partner )의 안내 문구 정본.
 *
 * 숫자는 `src/config/partner.ts`에서 가져와 문장에 끼워 넣는다. 여기에 금액·요율을
 * 직접 쓰지 않는다(요율을 바꾸면 안내 문구도 같이 따라가야 한다).
 */
import { formatPartnerRate, partnerProgram } from "./partner";

const rateBand = `${formatPartnerRate(partnerProgram.rateMin)}~${formatPartnerRate(partnerProgram.rateMax)}`;
const withholding = `${Math.round(partnerProgram.withholdingTaxRate * 1000) / 10}%`;

export const partnerSteps = [
  {
    title: "상품 고르고 링크 받기",
    body: `아래 링크 만들기에서 상품을 고르면 내 코드가 붙은 주소가 바로 나옵니다. 코드는 가입할 때 정한 값을 계속 씁니다.`,
  },
  {
    title: "내 채널에서 소개",
    body: `블로그·숏폼·SNS 어디에 올려도 됩니다. 링크로 들어온 구매는 내 실적으로 기록됩니다. 보상은 ${rateBand}에서 상품마다 다릅니다.`,
  },
  {
    title: "환불 대기 후 정산",
    body: `${partnerProgram.payoutSchedule}. 결제가 확인된 건만 정산하고, 취소·환불된 건은 빠집니다.`,
  },
] as const;

export const partnerPrinciples = [
  {
    title: "1단계 단일 보상만",
    body: "내가 소개한 구매 1건에만 보상합니다. 내 링크로 들어온 사람이 다시 다른 파트너를 데려와도 그 실적은 나에게 오지 않습니다. 후원수당을 나누는 다단계 구조는 만들지 않습니다.",
  },
  {
    title: "자기 추천은 보상 없음",
    body: "내 링크로 내가 사거나, 같은 결제수단·같은 계정으로 산 경우에는 보상을 지급하지 않습니다. 확인되면 해당 건은 정산에서 빠집니다.",
  },
  {
    title: "광고는 내 이름으로, 책임도 내 몫",
    body: "마케터가 올린 글·영상의 내용과 표시광고 책임은 마케터에게 있습니다. 판매자가 등록한 상품의 정보·가격·환불 책임은 판매자에게 있습니다. 비자이토는 거래·정산을 중개합니다.",
  },
  {
    title: "환불된 건은 정산하지 않습니다",
    body: `구매 확정 후 ${partnerProgram.refundHoldDaysMin}~${partnerProgram.refundHoldDaysMax}일의 환불 대기 기간을 두고, 그 사이 취소·환불이 없는 건만 지급합니다.`,
  },
] as const;

export const partnerPolicyRows = [
  {
    label: "보상률",
    value: `상품별 ${rateBand} (5% 단위). 상품마다 링크 만들기 화면에 실제 요율이 표시됩니다.`,
  },
  {
    label: "보상 단계",
    value: "1단계 단일. 2단계 이상(후원·하위 파트너 실적 분배)은 운영하지 않습니다.",
  },
  {
    label: "정산 시점",
    value: `${partnerProgram.payoutSchedule}. 결제 확인 → 환불 대기 → 정산 대상 확정 순서입니다.`,
  },
  {
    label: "개인 마케터 세금",
    value: `지급액에서 소득세·지방소득세 ${withholding}를 원천징수하고 지급합니다(2027-01-01 지급분부터, 예외 업종 3.3% 유지). 원천징수 영수증은 다음 달에 이메일로 보내 드립니다.`,
  },
  {
    label: "사업자 판매자 세금",
    value: "사업자등록증 기준으로 세금계산서를 발행·수취합니다. 공급가액과 부가세를 나눠 월별 요약에 표시합니다.",
  },
  {
    label: "지급 계좌",
    value: "신청서에 적은 본인 명의 계좌로만 지급합니다. 계좌가 바뀌면 support@bizaito.com으로 먼저 알려 주세요.",
  },
  {
    label: "금지 행위",
    value: "허위·과장 광고, 상품과 무관한 유인, 스팸 발송, 자기 추천, 타인 명의 계좌 수령. 확인되면 보상 취소와 참여 제한이 있을 수 있습니다.",
  },
] as const;

export const partnerFaqs = [
  {
    question: "블로그가 없어도 참여할 수 있나요?",
    answer:
      "네. 링크를 올릴 수 있는 곳이면 어디든 됩니다(블로그, 인스타, 유튜브 설명란, 뉴스레터 등). 다만 스팸으로 보이는 대량 발송은 보상이 취소될 수 있습니다.",
  },
  {
    question: "얼마를 받는지 미리 알 수 있나요?",
    answer:
      "링크 만들기에서 상품을 고르면 그 상품의 보상률과 1건당 실수령액이 바로 나옵니다. 수익 계산기에서 판매 건수를 넣어 한 달 예상액도 볼 수 있습니다.",
  },
  {
    question: "정산 내역은 어디서 보나요?",
    answer:
      "아래 정산·세무 요약에서 가입할 때 쓴 이메일과 파트너 코드를 넣으면 월별로 볼 수 있습니다. 결제가 확인된 건만 금액으로 잡히고, 진행 중·취소 건은 따로 표시됩니다.",
  },
  {
    question: "사업자로 참여하면 무엇이 다른가요?",
    answer:
      "정산이 세금계산서 기준으로 바뀌고, 월별 요약에 공급가액·부가세가 나뉘어 표시됩니다. 개인 마케터는 2.2% 원천징수 후 지급됩니다(2027-01-01 지급분부터, 의료보건·보험모집인·방문판매원·음료배달 등 예외 업종 3.3% 유지).",
  },
  {
    question: "상품을 직접 올리고 싶어요.",
    answer:
      "판매자로 상품을 등록하려면 입점 화면에서 상품을 올린 뒤, 여기서 사업자 판매자 신청을 해 주세요. 상품 등록과 정산 정보는 따로 관리합니다.",
  },
] as const;
