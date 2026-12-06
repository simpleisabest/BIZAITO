import { mkdirSync, writeFileSync } from "node:fs";

const palettes = {
  funnel: ["#123a8c", "#7a42e8", "#c7d2fe", "MARKETING FUNNEL"],
  automation: ["#0b3b4f", "#0ea5a4", "#bae6fd", "AI AUTOMATION"],
  commerce: ["#7c2d12", "#f97316", "#ffedd5", "COMMERCE"],
  ebook: ["#064e3b", "#10b981", "#d1fae5", "DIGITAL PRODUCT"],
  solo: ["#1e293b", "#475569", "#e2e8f0", "SOLO BUSINESS"],
};

const covers = [
  ["ad-300k-3step-funnel", "funnel", "광고 30만 원", "3단 퍼널"],
  ["landing-form-5-fields", "funnel", "랜딩 폼 5칸", "DB가 남는 구조"],
  ["ebook-first-30-days", "ebook", "전자책 첫 30일", "만들고 파는 순서"],
  ["cloudtem-first-week", "commerce", "클라우드템", "첫 7일 세팅"],
  ["kakao-channel-repurchase", "funnel", "카카오 채널", "재구매 메시지"],
  ["ai-content-30-days", "automation", "AI 콘텐츠", "30일 운영"],
  ["legal-risk-zero-checklist", "solo", "법적 리스크 0", "체크리스트"],
  ["ai-customer-reply-24h", "automation", "AI 문의 응대", "24시간 자동화"],
  ["small-shop-review-marketing", "funnel", "소상공인 리뷰", "단골 만드는 순서"],
  ["saas-stack-under-30k", "solo", "월 3만 원", "1인 SaaS 스택"],
  ["ai-search-aeo-writing", "automation", "AI 검색 인용", "AEO 글쓰기"],
  ["lead-magnet-ebook-30pages", "ebook", "리드 마그넷", "30쪽 전자책"],
  ["local-store-naver-place", "funnel", "네이버 플레이스", "상위 노출 점검"],
  ["ai-invoice-quote-automation", "automation", "견적·세금계산서", "반복 행정 자동화"],
  ["saas-subscription-audit", "solo", "구독료 감사", "월 10만 원 정리"],
  ["ai-product-photo", "commerce", "상품 사진 AI", "상세페이지 제작"],
  ["small-business-automation-checklist", "automation", "소상공인 자동화", "12개 체크리스트"],
];

const dir = "public/images/magazine";
mkdirSync(dir, { recursive: true });

const font = "'Apple SD Gothic Neo','Malgun Gothic','Noto Sans KR',system-ui,sans-serif";

for (const [slug, category, line1, line2] of covers) {
  const [from, to, soft, label] = palettes[category];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="675" viewBox="0 0 1200 675" role="img" aria-label="${line1} ${line2}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${from}"/>
      <stop offset="1" stop-color="${to}"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="675" fill="url(#bg)"/>
  <circle cx="1010" cy="110" r="240" fill="#ffffff" opacity="0.07"/>
  <circle cx="120" cy="640" r="200" fill="#ffffff" opacity="0.06"/>
  <circle cx="880" cy="560" r="80" fill="#ffffff" opacity="0.05"/>
  <text x="80" y="104" font-family="${font}" font-size="22" font-weight="800" letter-spacing="7" fill="${soft}">BIZAITO MAGAZINE</text>
  <text x="80" y="286" font-family="${font}" font-size="20" font-weight="800" letter-spacing="5" fill="${soft}" opacity="0.85">${label}</text>
  <text x="80" y="398" font-family="${font}" font-size="80" font-weight="900" fill="#ffffff">${line1}</text>
  <text x="80" y="492" font-family="${font}" font-size="48" font-weight="700" fill="${soft}">${line2}</text>
  <line x1="80" y1="548" x2="300" y2="548" stroke="${soft}" stroke-width="2" opacity="0.45"/>
  <text x="80" y="614" font-family="${font}" font-size="22" font-weight="700" letter-spacing="2" fill="#ffffff" opacity="0.7">1인 사업자를 위한 실행 가이드 · 2026</text>
</svg>
`;
  writeFileSync(`${dir}/${slug}.svg`, svg);
}

console.log(`wrote ${covers.length} covers`);
