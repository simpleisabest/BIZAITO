# BIZAITO 배포 절차 (Cloudflare Workers)

`bizaito.com` / `www.bizaito.com`은 Cloudflare **Worker `bizaito`**(OpenNext)로 배포합니다.
GitHub PR 머지만으로는 자동 배포되지 않습니다.

## 0. 반드시 지킬 것 — 공개 환경값을 빌드에 넣는다

`NEXT_PUBLIC_*` 값은 **브라우저 코드에 빌드 시점에 새겨진다**. 빌드할 때 값이 없으면
배포 후 방문자 브라우저에서 Supabase 클라이언트가 던진 예외로 **모든 화면이 깨진다**
(2026-12-10 실제 발생). 값은 공개 정보이며 Worker에는 이미 secret으로 들어가 있지만,
그것과 별개로 빌드 명령에도 넣어야 한다.

```bash
export NEXT_PUBLIC_SUPABASE_URL=https://gzmaxvukpgxkarenrdjy.supabase.co
export NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<public publishable key>
export NEXT_PUBLIC_SITE_URL=https://www.bizaito.com
```

## 1. 빌드

이 저장소는 pnpm@11 / Node 24를 기준으로 하지만, OpenNext 번들은 **Node 22**에서 안정적으로 돈다
(Node 24에서는 `tree-sitter failed to allocate` 로 실패). 터보팩 빌드는 메모리를 적게 쓴다.

```bash
rm -rf .next .open-next
NEXT_PRIVATE_STANDALONE=true CIRCLE_NODE_TOTAL=2 NODE_OPTIONS=--max-old-space-size=1800 \
  node_modules/next/dist/bin/next build
NODE_OPTIONS=--max-old-space-size=1400 \
  node node_modules/@opennextjs/cloudflare/dist/cli/index.js build --skipNextBuild
```

- `CIRCLE_NODE_TOTAL=2` → 정적 생성 워커 1개(메모리 절약).
- `next build --webpack`은 이 환경(2~4GB)에서 OOM으로 실패한다. 기본(터보팩)을 쓴다.


## 1-1. Next 16에서 꼭 필요한 한 줄 (2026-12-10 실제 발생)

`next build`는 `.next/standalone`을 만들지만, OpenNext 1.20.20은 그 안에서
`.next/server/middleware.js.nft.json`을 찾는다. Next 16은 이 파일을 standalone 쪽에
복사하지 않아 번들이 `ENOENT`로 멈춘다. `next build` 직후에 한 번 복사한다.

```bash
cp .next/server/middleware.js.nft.json .next/standalone/.next/server/
```

실패한 빌드가 남긴 `.open-next`가 있으면 다음 빌드가 `ENOTEMPTY`로 죽으므로
`rm -rf .open-next` 후 다시 돌린다(위 1단계에 포함).

## 2. 배포

```bash
CLOUDFLARE_API_TOKEN=<Workers Scripts:Edit 권한 임시 토큰> \
CLOUDFLARE_ACCOUNT_ID=6ee7d4c18cc7bcf5b6319c2bd9c5d481 \
  node node_modules/wrangler/bin/wrangler.js deploy
```

배포 후 확인:

```bash
curl -s -X POST https://www.bizaito.com/api/seo-audit \
  -H 'Content-Type: application/json' -d '{"url":"https://www.bizaito.com"}'
# → score 100 이어야 한다 (자체 진단 100점 상시 유지)
```

## 3. 임시 토큰

배포에 쓴 Cloudflare 임시 토큰은 **배포 직후 대시보드에서 삭제**하고
`GET https://api.cloudflare.com/client/v4/user/tokens/verify`가 `401`인지 확인한다.
