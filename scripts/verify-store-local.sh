#!/bin/bash
set -euo pipefail
export PATH=/workspace/.local/node/bin:$PATH
cd /workspace/BIZAITO

STORE_TEST_MODE=1 NEXT_PUBLIC_SITE_URL=http://localhost:3000 \
STORE_DOWNLOAD_SECRET=local-preview-secret-0123456789 \
NEXT_PUBLIC_SUPABASE_URL=https://example.supabase.co \
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=dummy-anon-key \
./node_modules/.bin/next start -p 3000 > /workspace/tmp/store-log/server.log 2>&1 &
SERVER_PID=$!
trap 'kill $SERVER_PID 2>/dev/null || true' EXIT

for i in $(seq 1 40); do
  if curl -sf -o /dev/null http://localhost:3000/store; then break; fi
  sleep 1
done

echo "== /store"
curl -s -o /workspace/tmp/store-log/store.html -w 'HTTP %{http_code}\n' http://localhost:3000/store
grep -o '상품 사다리\|사업자 정보\|구매하기\|39,000원' /workspace/tmp/store-log/store.html | sort | uniq -c

echo "== /store/autodb-master"
curl -s -o /workspace/tmp/store-log/detail.html -w 'HTTP %{http_code}\n' http://localhost:3000/store/autodb-master
grep -o '미리보기\|목차 · 분량\|이런 분께 맞습니다\|가격 · 구성 · 환불\|청약철회 제한\|39,000원\|preview-cover.png' /workspace/tmp/store-log/detail.html | sort | uniq -c

echo "== POST /api/store/orders"
ORDER_JSON=$(curl -s -X POST http://localhost:3000/api/store/orders \
  -H 'Content-Type: application/json' \
  -d '{"items":[{"sku":"AUTODB-2026-SET","quantity":1}],"name":"유광호","email":"test@example.com","phone":"010-1234-5678","consentWithdrawalLimited":true,"consentPrivacy":true,"consentMarketing":true}')
echo "$ORDER_JSON"
ORDER_NO=$(python3 -c 'import json,sys; print(json.loads(sys.argv[1])["order"]["orderNo"])' "$ORDER_JSON")
echo "ORDER_NO=$ORDER_NO"

echo "== checkout page"
curl -s -o /dev/null -w 'HTTP %{http_code}\n' "http://localhost:3000/store/checkout/$ORDER_NO"

echo "== prepare"
PREPARE_JSON=$(curl -s -X POST http://localhost:3000/api/store/payments/prepare -H 'Content-Type: application/json' -d "{\"orderNo\":\"$ORDER_NO\"}")
echo "$PREPARE_JSON"
PAYMENT_ID=$(python3 -c 'import json,sys; print(json.loads(sys.argv[1])["paymentId"])' "$PREPARE_JSON")

echo "== verify"
VERIFY_JSON=$(curl -s -X POST http://localhost:3000/api/store/payments/verify -H 'Content-Type: application/json' -d "{\"orderNo\":\"$ORDER_NO\",\"paymentId\":\"$PAYMENT_ID\"}")
echo "$VERIFY_JSON"
TOKEN=$(python3 -c 'import json,sys,urllib.parse; u=json.loads(sys.argv[1])["download"]["url"]; print(urllib.parse.parse_qs(urllib.parse.urlparse(u).query)["token"][0])' "$VERIFY_JSON")

echo "== verify again (idempotent)"
curl -s -X POST http://localhost:3000/api/store/payments/verify -H 'Content-Type: application/json' -d "{\"orderNo\":\"$ORDER_NO\",\"paymentId\":\"$PAYMENT_ID\"}" | python3 -c 'import json,sys; d=json.load(sys.stdin); print(d["ok"], d["order"]["status"], d["alreadyPaid"], d["download"])'

echo "== download x4"
for n in 1 2 3 4; do
  curl -s -o /workspace/tmp/store-log/download-$n.pdf -w "attempt $n: HTTP %{http_code} type=%{content_type} size=%{size_download}\n" "http://localhost:3000/store/download?token=$TOKEN"
done
head -c 8 /workspace/tmp/store-log/download-1.pdf; echo

echo "== lookup"
curl -s "http://localhost:3000/api/store/orders/lookup?orderNo=$ORDER_NO&email=test@example.com" | python3 -c 'import json,sys; d=json.load(sys.stdin); print(d["ok"], d["order"]["status"], d["order"]["amountKrw"], d["canReissue"])'

echo "== webhook unsigned"
curl -s -o /dev/null -w 'HTTP %{http_code}\n' -X POST http://localhost:3000/api/store/webhook -H 'Content-Type: application/json' -d '{"type":"Transaction.Paid","data":{"paymentId":"x"}}'

echo "== complete page"
curl -s -o /dev/null -w 'HTTP %{http_code}\n' "http://localhost:3000/store/complete/$ORDER_NO"

echo "== console errors"
grep -i 'error' /workspace/tmp/store-log/server.log | head -5 || true
