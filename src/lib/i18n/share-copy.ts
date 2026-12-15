/**
 * Share copy (2026-12-06 대표님 지시).
 * A bare link gives no reason to tap, so each share carries one quiet sentence about what
 * the platform holds. Pasted as plain text: no markdown, no exclamation marks, nothing that
 * reads like an advert or a smishing link.
 */
const COPY: Record<string, string> = {
  ko: "24시간 365일 고객 유입부터 웹 상담·예약·전자계약까지 100% 무인 자동화. 번거로운 전화 대기 없이, 1분 웹 신청서로 바로 도입 접수됩니다.",
  en: "From customer inflow to web consultation, booking and e-signature — 100% unmanned automation, 24/7. Apply for a consultation online, no phone call needed.",
  ja: "集客からウェブ相談・予約・電子契約まで24時間365日100%無人で自動化。導入相談は電話なしで申込フォームから受け付けます。",
  es: "De la captación de clientes a la consulta web, la reserva y la firma electrónica: automatización 100% sin personal, 24/7. Solicita la consulta por formulario, sin llamadas.",
  de: "Von der Kundengewinnung über Online-Beratung und Buchung bis zur elektronischen Unterschrift: 100 % automatisierte Abläufe, rund um die Uhr. Beratung anfragen ohne Telefonat.",
  fr: "De l'acquisition de clients à la consultation web, la réservation et la signature électronique : automatisation 100 % sans personnel, 24 h/24. Demandez un entretien par formulaire, sans appel.",
  zh: "从获客到网页咨询、预约、电子签约，24小时365天100%无人自动化。导入咨询无需电话，在线提交申请即可。",
  "zh-CN": "从获客到网页咨询、预约、电子签约，24小时365天100%无人自动化。导入咨询无需电话，在线提交申请即可。",
  "zh-TW": "從獲客到網頁諮詢、預約、電子簽約，24小時365天100%無人自動化。導入諮詢無需電話，線上提交申請即可。",
  pt: "Da captação de clientes à consulta web, reserva e assinatura eletrônica: automação 100% sem equipe, 24/7. Solicite a consulta por formulário, sem ligação.",
  it: "Dall'acquisizione dei clienti alla consulenza web, prenotazione e firma elettronica: automazione 100% senza personale, 24/7. Richiedi la consulenza dal modulo, senza telefonata.",
  id: "Dari mendatangkan pelanggan sampai konsultasi web, reservasi, dan tanda tangan elektronik: otomatisasi 100% tanpa staf, 24/7. Ajukan konsultasi lewat formulir, tanpa telepon.",
  vi: "Từ thu hút khách đến tư vấn trực tuyến, đặt lịch và ký điện tử: tự động hóa 100% không cần nhân sự, 24/7. Đăng ký tư vấn qua biểu mẫu, không cần gọi điện.",
  hi: "ग्राहक जुटाने से लेकर वेब परामर्श, बुकिंग और ई-हस्ताक्षर तक 24/7 100% बिना स्टाफ ऑटोमेशन. परामर्श के लिए फ़ोन के बिना फ़ॉर्म भरें।",
  ru: "От привлечения клиентов до онлайн-консультации, записи и электронной подписи: 100% автоматизация без персонала, круглосуточно. Заявка на консультацию — через форму, без звонка.",
};

export function shareTextFor(locale: string): string {
  const base = locale.slice(0, 2).toLowerCase();
  return COPY[locale] ?? COPY[base] ?? COPY.en ?? "";
}

export function buildShareText(locale: string, url: string): string {
  return `${shareTextFor(locale)}\n${url}`;
}
