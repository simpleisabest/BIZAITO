/**
 * Share copy (2026-12-06 대표님 지시).
 * A bare link gives no reason to tap, so each share carries one quiet sentence about what
 * the platform holds. Pasted as plain text: no markdown, no exclamation marks, nothing that
 * reads like an advert or a smishing link.
 */
const COPY: Record<string, string> = {
  ko: "24시간 365일 고객 유입부터 전화 상담·예약·전자계약까지 100% 무인 자동화. 지금 2주 무료 시연으로 직접 경험해 보세요.",
  en: "From customer inflow to phone consultation, booking and e-signature — 100% unmanned automation, 24/7. Try the 2-week free demo yourself.",
  ja: "集客から電話相談・予約・電子契約まで24時間365日100%無人で自動化。まずは2週間の無料デモをお試しください。",
  es: "De la captación de clientes a la llamada, la reserva y la firma electrónica: automatización 100% sin personal, 24/7. Prueba la demo gratuita de 2 semanas.",
  de: "Von der Kundengewinnung über Telefonberatung und Buchung bis zur elektronischen Unterschrift: 100 % automatisierte Abläufe, rund um die Uhr. Testen Sie die 2 Wochen kostenlos.",
  fr: "De l'acquisition de clients à l'appel, la réservation et la signature électronique : automatisation 100 % sans personnel, 24 h/24. Testez la démo gratuite de 2 semaines.",
  zh: "从获客到电话咨询、预约、电子签约，24小时365天100%无人自动化。立即体验2周免费演示。",
  "zh-CN": "从获客到电话咨询、预约、电子签约，24小时365天100%无人自动化。立即体验2周免费演示。",
  "zh-TW": "從獲客到電話諮詢、預約、電子簽約，24小時365天100%無人自動化。立即體驗2週免費演示。",
  pt: "Da captação de clientes à ligação, reserva e assinatura eletrônica: automação 100% sem equipe, 24/7. Experimente a demonstração gratuita de 2 semanas.",
  it: "Dall'acquisizione dei clienti alla chiamata, prenotazione e firma elettronica: automazione 100% senza personale, 24/7. Prova la demo gratuita di 2 settimane.",
  id: "Dari mendatangkan pelanggan sampai telepon, reservasi, dan tanda tangan elektronik: otomatisasi 100% tanpa staf, 24/7. Coba demo gratis 2 minggu.",
  vi: "Từ thu hút khách đến tư vấn qua điện thoại, đặt lịch và ký điện tử: tự động hóa 100% không cần nhân sự, 24/7. Dùng thử miễn phí 2 tuần.",
  hi: "ग्राहक जुटाने से लेकर फोन परामर्श, बुकिंग और ई-हस्ताक्षर तक 24/7 100% बिना स्टाफ ऑटोमेशन. 2 हफ्ते का मुफ़्त डेमो आज़माएँ।",
  ru: "От привлечения клиентов до звонка, записи и электронной подписи: 100% автоматизация без персонала, круглосуточно. Попробуйте бесплатно 2 недели.",
};

export function shareTextFor(locale: string): string {
  const base = locale.slice(0, 2).toLowerCase();
  return COPY[locale] ?? COPY[base] ?? COPY.en ?? "";
}

export function buildShareText(locale: string, url: string): string {
  return `${shareTextFor(locale)}\n${url}`;
}
