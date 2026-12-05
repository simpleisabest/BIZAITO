-- SELLER-01: BIZAITO 100% 셀프 입점 · 1:1 문의 · 검증 후기 기반 스키마.
--
-- 범위
--   seller_products        : 셀러가 직접 등록한 상품(원문·가격·제휴 요율·상태)
--   seller_product_reports : 신고(같은 사람 1건, 3건이면 상품 자동 숨김)
--   seller_downloads       : 무료 상품 다운로드 이력(후기 자격 확인용)
--   seller_inquiry_threads : 상품별 1:1 문의 스레드
--   seller_inquiry_messages: 스레드 메시지(연락처는 저장 전 마스킹)
--   seller_reviews         : 실제 구매·다운로드가 확인된 후기(1인 1상품 1회)
--
-- 주의
--   * 이 파일은 운영 DB에 아직 적용하지 않은 초안이다. 적용 전 백업·검토를 거친다.
--   * 쓰기는 서비스 롤(API 라우트)만 한다. 브라우저는 live 상품·후기만 읽는다.
--   * 좋아요/댓글 대신 '상품만 숨김(hidden)'으로 운영한다. 회원 삭제·차단은 하지 않는다.

create table if not exists public.seller_products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  seller_name text not null,
  seller_email text not null,
  title text not null,
  category text not null check (category in ('saas', 'agent', 'ebook', 'template', 'course', 'pwa', 'service')),
  tagline text not null,
  description text not null,
  service_url text,
  file_url text,
  file_name text,
  logo_url text,
  thumbnail_url text,
  detail_images jsonb not null default '[]'::jsonb,
  price_krw integer not null check (price_krw = 0 or price_krw >= 9900),
  affiliate_rate numeric(4, 2) not null default 0 check (affiliate_rate >= 0 and affiliate_rate <= 0.8),
  affiliate_rate_updated_at timestamptz,
  affiliate_rate_changes jsonb not null default '[]'::jsonb,
  status text not null default 'live' check (status in ('live', 'hidden')),
  hidden_reason text,
  report_count integer not null default 0 check (report_count >= 0),
  download_count integer not null default 0 check (download_count >= 0),
  purchase_count integer not null default 0 check (purchase_count >= 0),
  popularity_score integer not null default 0 check (popularity_score >= 0 and popularity_score <= 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint seller_products_asset_or_url check (file_url is not null or service_url is not null),
  constraint seller_products_detail_images_is_array check (jsonb_typeof(detail_images) = 'array')
);

create index if not exists seller_products_status_created_idx on public.seller_products (status, created_at desc);
create index if not exists seller_products_seller_idx on public.seller_products (seller_email, created_at desc);
create index if not exists seller_products_category_idx on public.seller_products (category);

create table if not exists public.seller_product_reports (
  id bigserial primary key,
  product_slug text not null,
  reason text not null,
  reporter_hash text not null,
  created_at timestamptz not null default now(),
  unique (product_slug, reporter_hash)
);

create index if not exists seller_product_reports_slug_idx on public.seller_product_reports (product_slug);

create table if not exists public.seller_downloads (
  id bigserial primary key,
  product_slug text not null,
  buyer_email text not null,
  created_at timestamptz not null default now()
);

create index if not exists seller_downloads_slug_email_idx on public.seller_downloads (product_slug, buyer_email);

create table if not exists public.seller_inquiry_threads (
  id uuid primary key,
  product_slug text not null,
  product_title text not null,
  seller_email text not null,
  buyer_name text not null,
  buyer_email text not null,
  status text not null default 'open' check (status in ('open', 'closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists seller_threads_product_idx on public.seller_inquiry_threads (product_slug, updated_at desc);
create index if not exists seller_threads_seller_idx on public.seller_inquiry_threads (seller_email, updated_at desc);

create table if not exists public.seller_inquiry_messages (
  id uuid primary key,
  thread_id uuid not null references public.seller_inquiry_threads(id) on delete cascade,
  role text not null check (role in ('seller', 'buyer')),
  body text not null,
  masked jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists seller_messages_thread_idx on public.seller_inquiry_messages (thread_id, created_at);

create table if not exists public.seller_reviews (
  id uuid primary key,
  product_slug text not null,
  buyer_name text not null,
  buyer_email text not null,
  rating integer not null check (rating between 1 and 5),
  body text not null,
  verified boolean not null default true,
  created_at timestamptz not null default now(),
  unique (product_slug, buyer_email)
);

create index if not exists seller_reviews_slug_idx on public.seller_reviews (product_slug, created_at desc);

-- RLS: 공개 상품(live)과 후기만 읽기 허용. 쓰기는 서비스 롤 전용.
alter table public.seller_products enable row level security;
alter table public.seller_product_reports enable row level security;
alter table public.seller_downloads enable row level security;
alter table public.seller_inquiry_threads enable row level security;
alter table public.seller_inquiry_messages enable row level security;
alter table public.seller_reviews enable row level security;

drop policy if exists seller_products_public_read on public.seller_products;
create policy seller_products_public_read
on public.seller_products
for select
to anon, authenticated
using (status = 'live');

drop policy if exists seller_reviews_public_read on public.seller_reviews;
create policy seller_reviews_public_read
on public.seller_reviews
for select
to anon, authenticated
using (verified = true);

grant select on public.seller_products to anon, authenticated;
grant select on public.seller_reviews to anon, authenticated;

revoke all on public.seller_product_reports from anon, authenticated;
revoke all on public.seller_downloads from anon, authenticated;
revoke all on public.seller_inquiry_threads from anon, authenticated;
revoke all on public.seller_inquiry_messages from anon, authenticated;

grant all on public.seller_products to service_role;
grant all on public.seller_product_reports to service_role;
grant all on public.seller_downloads to service_role;
grant all on public.seller_inquiry_threads to service_role;
grant all on public.seller_inquiry_messages to service_role;
grant all on public.seller_reviews to service_role;
grant all on sequence public.seller_product_reports_id_seq to service_role;
grant all on sequence public.seller_downloads_id_seq to service_role;

-- 파일 저장소: 상품 파일(비공개, 서명 URL)과 이미지(공개 URL).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('seller-assets', 'seller-assets', false, 20971520,
    array['application/pdf', 'application/epub+zip', 'application/zip', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
          'text/plain', 'text/markdown', 'text/csv']),
  ('seller-images', 'seller-images', true, 5242880,
    array['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml'])
on conflict (id) do nothing;

comment on table public.seller_products is '셀러 셀프 입점 상품. status=hidden은 탈퇴가 아니라 상품 단위 숨김이다.';
comment on table public.seller_product_reports is '상품 신고. 같은 사람(리포터 해시)의 중복은 1건. 3건이면 상품 자동 숨김.';
comment on table public.seller_inquiry_messages is '1:1 문의 메시지. 전화번호·카톡·계좌번호는 저장 전 마스킹된다.';
comment on table public.seller_reviews is '실제 구매·다운로드 이력이 확인된 후기. (product_slug, buyer_email) 유니크.';
