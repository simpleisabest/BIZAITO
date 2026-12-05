import "server-only";

import type { SellerInquiryThread, SellerProduct } from "./domain";

/**
 * 입점·문의 알림 메일(Resend).
 *
 * - 키(RESEND_API_KEY)가 없으면 조용히 건너뛴다(발송한 것처럼 기록하지 않는다).
 * - 메일 실패가 등록·채팅을 막지 않는다.
 */
function senderAddress() {
  return process.env.SELLER_EMAIL_FROM?.trim() || process.env.STORE_EMAIL_FROM?.trim() || "BIZAITO <noreply@bizaito.com>";
}

export function sellerMailConfigured() {
  return Boolean(process.env.RESEND_API_KEY);
}

function escapeHtml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function siteOrigin() {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.bizaito.com").replace(/\/$/, "");
}

async function send(to: string, subject: string, html: string) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey || !to) return false;
  try {
    const response = await fetch("https://api.resend.com/emails", {
      body: JSON.stringify({ from: senderAddress(), html, subject, to: [to] }),
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      method: "POST",
    });
    return response.ok;
  } catch {
    return false;
  }
}

/** 새 1:1 문의가 열렸을 때 판매자에게 보낸다. */
export async function notifySellerNewInquiry(input: {
  thread: SellerInquiryThread;
  body: string;
}) {
  const { thread } = input;
  const url = `${siteOrigin()}/store/${encodeURIComponent(thread.productSlug)}#inquiry`;
  const html = `
    <div style="font-family:system-ui,sans-serif;line-height:1.7;color:#18243a">
      <h2 style="margin:0 0 8px">새 1:1 문의가 도착했습니다</h2>
      <p style="margin:0 0 12px">상품: <strong>${escapeHtml(thread.productTitle)}</strong></p>
      <p style="margin:0 0 12px">문의자: ${escapeHtml(thread.buyerName)} · ${escapeHtml(thread.buyerEmail)}</p>
      <blockquote style="margin:0 0 16px;padding:12px 16px;background:#f7f9fc;border-left:3px solid #FF6F0F;white-space:pre-wrap">${escapeHtml(input.body)}</blockquote>
      <p><a href="${url}" style="display:inline-block;background:#FF6F0F;color:#fff;padding:10px 18px;border-radius:999px;text-decoration:none;font-weight:700">비자이토에서 답변하기</a></p>
      <p style="font-size:12px;color:#8290a8">답변은 비자이토 안에서만 해 주세요. 외부 연락처로 유도하면 상품이 자동 숨김 처리될 수 있습니다.</p>
    </div>`;
  return send(thread.sellerEmail, `[BIZAITO] 새 문의 · ${thread.productTitle}`, html);
}

/** 판매자가 답변했을 때 구매자에게 보낸다. */
export async function notifyBuyerReply(input: { thread: SellerInquiryThread; body: string }) {
  const { thread } = input;
  const html = `
    <div style="font-family:system-ui,sans-serif;line-height:1.7;color:#18243a">
      <h2 style="margin:0 0 8px">판매자가 답변했습니다</h2>
      <p style="margin:0 0 12px">상품: <strong>${escapeHtml(thread.productTitle)}</strong></p>
      <blockquote style="margin:0 0 16px;padding:12px 16px;background:#f7f9fc;border-left:3px solid #FF6F0F;white-space:pre-wrap">${escapeHtml(input.body)}</blockquote>
      <p><a href="${siteOrigin()}/store/${encodeURIComponent(thread.productSlug)}#inquiry">비자이토에서 이어서 보기</a></p>
    </div>`;
  return send(thread.buyerEmail, `[BIZAITO] 문의 답변 · ${thread.productTitle}`, html);
}

/** 상품이 자동 숨김 처리되었을 때 판매자에게 사유를 알린다(탈퇴 아님). */
export async function notifyProductHidden(input: { product: SellerProduct; reason: string }) {
  const html = `
    <div style="font-family:system-ui,sans-serif;line-height:1.7;color:#18243a">
      <h2 style="margin:0 0 8px">상품이 자동 숨김 처리되었습니다</h2>
      <p style="margin:0 0 12px">상품: <strong>${escapeHtml(input.product.title)}</strong></p>
      <p style="margin:0 0 12px">사유: ${escapeHtml(input.reason)}</p>
      <p>회원 탈퇴가 아니라 <strong>해당 상품만</strong> 숨김 처리한 것입니다. 문구를 고친 뒤 다시 등록하거나 고객센터로 공개를 요청해 주세요.</p>
    </div>`;
  return send(input.product.sellerEmail, `[BIZAITO] 상품 숨김 안내 · ${input.product.title}`, html);
}
