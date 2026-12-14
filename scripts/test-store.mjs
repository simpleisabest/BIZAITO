import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import test from "node:test";

import { findStoreProductBySku, storeProducts, vatBreakdown } from "../src/config/store.ts";
import {
  createOrderNo,
  createPaymentId,
  normalizeBuyer,
  orderNoFromPaymentId,
  parseOrderLines,
  priceOrderLines,
  sumItems,
} from "../src/lib/store/domain.ts";
import { consumeDownloadToken, hashDownloadToken, issueDownloadLink } from "../src/lib/store/downloads.ts";
import { MemoryStoreRepository, setStoreRepository } from "../src/lib/store/repository.ts";
import { confirmStorePayment, createStoreOrder, prepareStorePayment } from "../src/lib/store/service.ts";

process.env.STORE_DOWNLOAD_SECRET = "store-test-secret-0123456789abcdef";
process.env.STORE_TEST_MODE = "1";
delete process.env.PORTONE_API_SECRET;
delete process.env.PORTONE_STORE_ID;
delete process.env.PORTONE_CHANNEL_KEY;

const buyer = {
  name: "테스트 구매자",
  email: "Buyer@Example.com",
  phone: "010-1234-5678",
  consentWithdrawalLimited: true,
  consentPrivacy: true,
  consentMarketing: false,
};

function freshRepository() {
  const repository = new MemoryStoreRepository();
  setStoreRepository(repository);
  return repository;
}

test("확정 가격 사다리와 VAT 분리가 일치한다", () => {
  assert.deepEqual(
    storeProducts.map((product) => [product.sku, product.priceKrw]),
    [
      ["AUTODB-2026-SET", 39000],
      ["AUTODB-2026-COACH", 99000],
      ["AUTODB-2026-FUNNEL", 600000],
      ["AUTODB-2026-ACADEMY", 1900000],
      ["NEORA-SHOP-FULL", 550000],
      ["NEORA-SHOP-DEPOSIT", 275000],
      ["NEORA-SHOP-MONTHLY", 33000],
      ["NEORA-SHOP-YEARLY", 330000],
      ["PRIME-STARTER", 770000],
      ["PRIME-BUSINESS", 1320000],
      ["PRIME-AI", 2970000],
      ["FRANCHISE-MALL", 11000000],
    ],
  );
  const yearly = storeProducts.find((product) => product.sku === "NEORA-SHOP-YEARLY");
  assert.ok(yearly, "연간 관리비 상품 누락");
  assert.equal(yearly.priceKrw, 330000);
  assert.equal(yearly.listPriceKrw, 396000, "정가는 12개월분 396,000원");
  assert.equal(yearly.priceKrw, 33000 * 10, "10개월치만 결제한다");
  assert.deepEqual(vatBreakdown(330000), { supply: 300000, vat: 30000, total: 330000 });
  assert.deepEqual(vatBreakdown(39000), { supply: 35455, vat: 3545, total: 39000 });
  assert.deepEqual(vatBreakdown(99000), { supply: 90000, vat: 9000, total: 99000 });
  for (const product of storeProducts) {
    assert.ok(product.summary.length > 20, `${product.sku} 요약 누락`);
    assert.ok(product.toc.length > 0, `${product.sku} 목차 누락`);
    assert.ok(product.refundPolicy.lines.length >= 3, `${product.sku} 환불 고지 누락`);
  }
});

test("주문 항목은 서버 가격표로만 계산되고 수량·SKU를 검증한다", () => {
  assert.equal(parseOrderLines([]).ok, false);
  assert.equal(parseOrderLines([{ sku: "AUTODB-2026-SET", quantity: 0 }]).ok, false);
  assert.equal(parseOrderLines([{ sku: "AUTODB-2026-SET", quantity: 11 }]).ok, false);
  assert.equal(parseOrderLines([{ sku: "NOPE", quantity: 1 }]).ok, true);

  const merged = parseOrderLines([
    { sku: "AUTODB-2026-SET", quantity: 1 },
    { sku: "AUTODB-2026-SET", quantity: 2 },
  ]);
  assert.equal(merged.ok, true);
  assert.deepEqual(merged.value, [{ sku: "AUTODB-2026-SET", quantity: 3 }]);

  const priced = priceOrderLines(
    [{ sku: "AUTODB-2026-SET", quantity: 2 }],
    findStoreProductBySku,
  );
  assert.equal(priced.ok, true);
  assert.equal(sumItems(priced.value), 78000);
  assert.equal(priced.value[0].unitPriceKrw, 39000);

  assert.equal(
    priceOrderLines([{ sku: "UNKNOWN-SKU", quantity: 1 }], findStoreProductBySku).ok,
    false,
  );
});

test("구매자 정보는 이메일·필수 동의를 검사한다", () => {
  assert.equal(normalizeBuyer({ ...buyer, email: "not-an-email" }).ok, false);
  assert.equal(normalizeBuyer({ ...buyer, consentWithdrawalLimited: false }).ok, false);
  assert.equal(normalizeBuyer({ ...buyer, consentPrivacy: false }).ok, false);
  const normalized = normalizeBuyer(buyer);
  assert.equal(normalized.ok, true);
  assert.equal(normalized.value.email, "buyer@example.com");
  assert.equal(normalized.value.phone, "01012345678");
});

test("주문 생성은 금액을 서버에서 확정하고 결제 전에는 다운로드가 없다", async () => {
  const repository = freshRepository();
  const result = await createStoreOrder({
    lines: [{ sku: "AUTODB-2026-SET", quantity: 2 }],
    buyer,
    mode: "test",
  });
  assert.equal(result.ok, true);
  const order = result.order;
  assert.equal(order.amountKrw, 78000);
  assert.equal(order.status, "PENDING");
  assert.equal(order.isTest, true);
  assert.match(order.orderNo, /^A-\d{8}-[0-9A-Z]{8}$/);
  assert.equal(order.buyerEmail, "buyer@example.com");

  const events = await repository.listEvents(order.id);
  assert.deepEqual(events.map((event) => event.event), ["created"]);

  const paid = await confirmStorePayment({ orderNo: order.orderNo });
  assert.equal(paid.ok, false, "PENDING 주문은 paymentId 없이 결제 확정할 수 없다");
});

test("테스트 결제는 한 번만 PAID가 되고 다운로드 링크는 24시간·3회다", async () => {
  const repository = freshRepository();
  const created = await createStoreOrder({
    lines: [{ sku: "AUTODB-2026-COACH", quantity: 1 }],
    buyer,
    mode: "test",
  });
  assert.equal(created.ok, true);
  const orderNo = created.order.orderNo;

  const prepared = await prepareStorePayment(orderNo);
  assert.equal(prepared.ok, true);
  assert.match(prepared.paymentId, /^test_/);

  const confirmed = await confirmStorePayment({ orderNo, paymentId: prepared.paymentId });
  assert.equal(confirmed.ok, true);
  assert.equal(confirmed.order.status, "PAID");
  assert.equal(confirmed.testPayment, true, "테스트 결제로 확인된다");
  assert.equal(confirmed.download, null, "테스트 결제는 실제 상품 링크를 만들지 않는다");

  // 다운로드 링크 규칙(24시간·3회·재발급)은 실결제 주문으로 검증한다.
  const paidOrder = { ...confirmed.order, isTest: false };
  const link = await issueDownloadLink(paidOrder, { ip: "127.0.0.1" });
  assert.ok(link, "실결제 PAID 주문에는 링크를 발급한다");
  const expires = new Date(link.expiresAt).getTime() - Date.now();
  assert.ok(expires > 23.9 * 60 * 60 * 1000 && expires <= 24 * 60 * 60 * 1000);
  assert.equal(link.maxUses, 3);
  assert.match(link.url, /^https:\/\/www\.bizaito\.com\/store\/download\?token=/);

  const token = decodeURIComponent(new URL(link.url).searchParams.get("token"));
  const first = await consumeDownloadToken(token, "127.0.0.1");
  assert.equal(first.ok, true);
  assert.equal(first.download.usedCount, 1);

  const again = await confirmStorePayment({ orderNo, paymentId: prepared.paymentId });
  assert.equal(again.ok, true);
  assert.equal(again.alreadyPaid, true);
  assert.equal(again.download, null, "이미 링크가 있으면 새로 발급하지 않는다");

  const events = await repository.listEvents(created.order.id);
  assert.equal(events.filter((event) => event.event === "test_paid").length, 1);
  assert.equal(events.filter((event) => event.event === "paid").length, 0);
  assert.equal(events.filter((event) => event.event === "download_issued").length, 1);

  const second = await consumeDownloadToken(token, "127.0.0.1");
  const third = await consumeDownloadToken(token, "127.0.0.1");
  const fourth = await consumeDownloadToken(token, "127.0.0.1");
  assert.equal(second.ok, true);
  assert.equal(third.ok, true);
  assert.equal(fourth.ok, false);
  assert.equal(fourth.reason, "exhausted");
});

test("만료된 다운로드 링크는 거부한다", async () => {
  const repository = freshRepository();
  const created = await createStoreOrder({
    lines: [{ sku: "AUTODB-2026-SET", quantity: 1 }],
    buyer,
    mode: "test",
  });
  assert.equal(created.ok, true);
  const token = "expired-token-for-test";
  await repository.createDownload({
    id: "d-expired",
    orderId: created.order.id,
    tokenHash: hashDownloadToken(token),
    expiresAt: new Date(Date.now() - 1000).toISOString(),
    maxUses: 3,
    usedCount: 0,
    lastIp: null,
    createdAt: new Date().toISOString(),
  });
  const result = await consumeDownloadToken(token, null);
  assert.equal(result.ok, false);
  assert.equal(result.reason, "expired");
});

test("파일이 없는 주문(세팅·창업반)은 다운로드 링크를 만들지 않는다", async () => {
  freshRepository();
  const created = await createStoreOrder({
    lines: [{ sku: "AUTODB-2026-FUNNEL", quantity: 1 }],
    buyer,
    mode: "test",
  });
  assert.equal(created.ok, true);
  const prepared = await prepareStorePayment(created.order.orderNo);
  assert.equal(prepared.ok, true);
  const confirmed = await confirmStorePayment({
    orderNo: created.order.orderNo,
    paymentId: prepared.paymentId,
  });
  assert.equal(confirmed.ok, true);
  assert.equal(confirmed.order.status, "PAID");
  assert.equal(confirmed.download, null);
});

test("테스트 결제는 실상품 다운로드·메일 없이 test_paid로만 남는다", async () => {
  const repository = freshRepository();
  const created = await createStoreOrder({
    lines: [{ sku: "AUTODB-2026-SET", quantity: 1 }],
    buyer,
    mode: "test",
  });
  assert.equal(created.ok, true);
  assert.equal(created.order.isTest, true);

  const prepared = await prepareStorePayment(created.order.orderNo);
  assert.equal(prepared.ok, true);
  const confirmed = await confirmStorePayment({
    orderNo: created.order.orderNo,
    paymentId: prepared.paymentId,
  });
  assert.equal(confirmed.ok, true);
  assert.equal(confirmed.order.status, "PAID");
  assert.equal(confirmed.testPayment, true);
  assert.equal(confirmed.download, null, "테스트 결제는 다운로드 링크를 만들지 않는다");
  assert.equal(confirmed.emailSent, false, "테스트 결제는 메일을 보내지 않는다");
  assert.equal((await repository.listDownloadsByOrder(created.order.id)).length, 0);

  const events = await repository.listEvents(created.order.id);
  assert.ok(events.some((event) => event.event === "test_paid"), "test_paid 이벤트로 남는다");
  assert.equal(events.some((event) => event.event === "paid"), false, "실결제 이벤트로 남지 않는다");
});

test("테스트 채널(PORTONE_CHANNEL_TEST=1)에서 만든 주문은 실결제 모드여도 isTest다", async () => {
  process.env.PORTONE_STORE_ID = "store-test";
  process.env.PORTONE_CHANNEL_KEY = "channel-key-test";
  process.env.PORTONE_API_SECRET = "api-secret-test";
  process.env.PORTONE_CHANNEL_TEST = "1";
  try {
    freshRepository();
    const created = await createStoreOrder({
      lines: [{ sku: "NEORA-SHOP-DEPOSIT", quantity: 1 }],
      buyer,
    });
    assert.equal(created.ok, true);
    assert.equal(created.order.isTest, true, "테스트 채널 주문은 실매출로 잡히지 않는다");
    assert.equal(created.order.amountKrw, 275000);
  } finally {
    delete process.env.PORTONE_STORE_ID;
    delete process.env.PORTONE_CHANNEL_KEY;
    delete process.env.PORTONE_API_SECRET;
    delete process.env.PORTONE_CHANNEL_TEST;
  }
});

test("주문번호와 paymentId는 왕복 복원된다", () => {
  const orderNo = createOrderNo(new Date("2026-12-05T03:00:00Z"));
  assert.match(orderNo, /^A-20261205-[0-9A-Z]{8}$/);
  const paymentId = createPaymentId(orderNo);
  assert.equal(paymentId.length <= 40, true);
  assert.equal(orderNoFromPaymentId(paymentId), orderNo);
  assert.equal(orderNoFromPaymentId("bizaito_A-20261205-XXXXXXXX_ab12"), "A-20261205-XXXXXXXX");
  assert.equal(orderNoFromPaymentId("other_payment"), null);
});

test("포트원 웹훅 서명을 검증하고 위조·만료를 거부한다", async () => {
  const secretKey = "portone-webhook-test-key-32bytes";
  process.env.PORTONE_WEBHOOK_SECRET = `whsec_${Buffer.from(secretKey).toString("base64")}`;
  const { verifyPortOneWebhook } = await import("../src/lib/store/portone.ts");

  const body = JSON.stringify({ type: "Transaction.Paid", data: { paymentId: "p1" } });
  const id = "msg_123";
  const timestamp = String(Math.floor(Date.now() / 1000));
  const signature = createHmac("sha256", Buffer.from(secretKey))
    .update(`${id}.${timestamp}.${body}`)
    .digest("base64");

  const valid = new Headers({
    "webhook-id": id,
    "webhook-timestamp": timestamp,
    "webhook-signature": `v1,${signature}`,
  });
  assert.equal(verifyPortOneWebhook(body, valid), true);
  assert.equal(verifyPortOneWebhook(`${body} `, valid), false);

  const stale = new Headers({
    "webhook-id": id,
    "webhook-timestamp": String(Math.floor(Date.now() / 1000) - 3600),
    "webhook-signature": `v1,${signature}`,
  });
  assert.equal(verifyPortOneWebhook(body, stale), false);

  delete process.env.PORTONE_WEBHOOK_SECRET;
  assert.equal(verifyPortOneWebhook(body, valid), false);
});
