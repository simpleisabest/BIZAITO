-- STORE-01: BIZAITO /store 무인 판매 기반 스키마(초안).
--
-- 범위
--   store_products      : 판매 상품 카탈로그(운영 조회·정산 참고용)
--   store_orders        : 주문(금액은 서버가 확정, items는 주문 시점 스냅샷)
--   store_downloads     : 24시간·3회 다운로드 토큰(해시만 저장)
--   store_order_events  : 감사 로그(수정·삭제 금지)
--
-- 주의
--   * 이 파일은 운영 DB에 아직 적용하지 않은 초안이다. 적용 전 백업·검토를 거친다.
--   * 상품 가격·문안의 정본은 src/config/store.ts 이다. 아래 seed는 운영 조회용 사본이다.
--   * 주문·다운로드·이벤트 테이블은 서비스 롤만 접근한다(브라우저 직접 접근 차단).

create table if not exists public.store_products (
  id uuid primary key default gen_random_uuid(),
  sku text not null unique,
  slug text not null unique,
  title text not null,
  price_krw integer not null check (price_krw >= 0),
  vat_included boolean not null default true,
  description jsonb not null default '{}'::jsonb,
  status text not null default 'draft' check (status in ('draft', 'live', 'hidden')),
  file_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.store_orders (
  id uuid primary key default gen_random_uuid(),
  order_no text not null unique,
  items jsonb not null,
  buyer_name text not null,
  buyer_email text not null,
  buyer_phone text,
  amount_krw integer not null check (amount_krw >= 0),
  status text not null default 'PENDING'
    check (status in ('PENDING', 'PAID', 'FAILED', 'CANCELLED', 'REFUNDED')),
  pg_provider text check (pg_provider in ('portone', 'toss')),
  pg_payment_id text unique,
  paid_at timestamptz,
  refund_reason text,
  consent_marketing boolean not null default false,
  consent_withdrawal_limited boolean not null default false,
  consent_privacy boolean not null default false,
  is_test boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint store_orders_items_is_array check (jsonb_typeof(items) = 'array')
);

create index if not exists store_orders_email_idx on public.store_orders (buyer_email);
create index if not exists store_orders_status_created_idx on public.store_orders (status, created_at desc);

create table if not exists public.store_downloads (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.store_orders(id) on delete restrict,
  token_hash text not null unique,
  expires_at timestamptz not null,
  max_uses integer not null default 3 check (max_uses > 0),
  used_count integer not null default 0 check (used_count >= 0),
  last_ip text,
  created_at timestamptz not null default now(),
  constraint store_downloads_used_within_max check (used_count <= max_uses)
);

create index if not exists store_downloads_order_idx on public.store_downloads (order_id);

create table if not exists public.store_order_events (
  id bigserial primary key,
  order_id uuid not null references public.store_orders(id) on delete restrict,
  event text not null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists store_order_events_order_idx on public.store_order_events (order_id, created_at);

-- 감사 로그는 append-only로 유지한다.
create or replace function public.store_order_events_block_mutation()
returns trigger
language plpgsql
as $$
begin
  raise exception 'store_order_events is append-only';
end;
$$;

drop trigger if exists store_order_events_no_update on public.store_order_events;
create trigger store_order_events_no_update
  before update or delete on public.store_order_events
  for each row execute function public.store_order_events_block_mutation();

-- 상품 카탈로그 seed(정본은 코드). 기존 행의 가격·상태는 건드리지 않는다.
insert into public.store_products (sku, slug, title, price_krw, vat_included, status, file_path, description)
values
  ('AUTODB-2026-SET', 'autodb-master', '오토디비 마스터 — 전자책 세트', 39000, true, 'live',
    'assets/store/autodb-master-2026-12-05.pdf', '{"kind":"ebook"}'::jsonb),
  ('AUTODB-2026-COACH', 'autodb-coach', '오토디비 마스터 + 30분 1:1 진단', 99000, true, 'live',
    'assets/store/autodb-master-2026-12-05.pdf', '{"kind":"coaching"}'::jsonb),
  ('AUTODB-2026-FUNNEL', 'autodb-funnel', '퍼널 페이지 + DB 수집·자동 발송 세팅 대행', 600000, true, 'live',
    null, '{"kind":"service"}'::jsonb),
  ('AUTODB-2026-ACADEMY', 'autodb-academy', '1인 자동화 창업반', 1900000, true, 'live',
    null, '{"kind":"academy"}'::jsonb)
on conflict (sku) do nothing;

-- RLS: 상품만 공개 읽기(live), 나머지는 서비스 롤 전용.
alter table public.store_products enable row level security;
alter table public.store_orders enable row level security;
alter table public.store_downloads enable row level security;
alter table public.store_order_events enable row level security;

drop policy if exists store_products_public_read on public.store_products;
create policy store_products_public_read
on public.store_products
for select
to anon, authenticated
using (status = 'live');

grant select on public.store_products to anon, authenticated;

revoke all on public.store_orders from anon, authenticated;
revoke all on public.store_downloads from anon, authenticated;
revoke all on public.store_order_events from anon, authenticated;
revoke all on sequence public.store_order_events_id_seq from anon, authenticated;

grant all on public.store_orders to service_role;
grant all on public.store_downloads to service_role;
grant all on public.store_order_events to service_role;
grant all on sequence public.store_order_events_id_seq to service_role;

comment on table public.store_orders is 'BIZAITO 스토어 주문. amount_krw는 서버가 SKU 가격표로 확정한다.';
comment on table public.store_downloads is '다운로드 토큰 해시. 원문 토큰은 저장하지 않는다.';
comment on table public.store_order_events is '주문 감사 로그. update/delete 금지 트리거가 걸려 있다.';
