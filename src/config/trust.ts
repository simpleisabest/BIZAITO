/**
 * BIZAITO 신뢰 원칙 문구.
 *
 * 대표님 지시(2026-12-06): "무단 수집·불법 스팸 0% — 광고 수신 동의 없는 전화번호/개인정보
 * 수집 및 무단 발송을 일절 하지 않는 합법 마케팅 플랫폼"을 랜딩·신뢰 안내 영역에 분명히 보인다.
 *
 * 이 문구는 마케팅 문장이 아니라 운영 원칙이다. 실제 동작과 어긋나는 주장을 넣지 않는다.
 * - BIZAITO는 광고 수신 동의 없이 전화번호·개인정보를 수집하지 않는다(동의 항목은 /my/consents).
 * - 동의 없는 대량 문자·메일·전화 발송 기능을 제공하지 않는다.
 * 문구를 바꿀 때는 홈 신뢰 영역·푸터·법적 안내의 표현이 서로 어긋나지 않게 이 파일만 고친다.
 */
export const trustPrinciple = {
  eyebrow: "LAWFUL MARKETING PLATFORM",
  badge: "무단 수집·불법 스팸 0%",
  headline: "합법 마케팅 플랫폼",
  statement: "광고 수신 동의 없는 전화번호·개인정보 수집 및 무단 발송을 일절 하지 않습니다.",
  shortStatement: "광고 수신 동의 없는 전화번호·개인정보 수집·무단 발송을 하지 않는 합법 마케팅 플랫폼입니다.",
  english: "0% unauthorized data collection and illegal spam — no phone-number or personal-data collection without advertising consent, and no unsolicited messaging.",
  points: [
    "연락처·개인정보는 광고 수신 동의를 받은 경우에만 수집하고, 동의 내역은 /my/consents에서 직접 확인·철회할 수 있습니다.",
    "문자·이메일 발송은 수신에 동의한 대상에게만 하고, 동의 없는 번호는 발송 대상에서 제외합니다.",
    "수집 목적이 끝난 정보는 보유 기간이 지나면 지체 없이 파기합니다.",
  ],
} as const;
