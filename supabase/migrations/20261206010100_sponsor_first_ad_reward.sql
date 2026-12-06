-- BIZAITO 첫광고 리워드.
--
-- 범위
--   sponsor_reward_applications : 첫광고 리워드 신청 기록(사업자 정보·예정 금액·지급 상태)
--   sponsor_bids.first_ad_reward: 입찰할 때 리워드 적용을 함께 신청했는지 표시하는 열
--
-- 원칙
--   * 리워드는 현금이 아니라 비자이토 광고 상품에만 쓸 수 있는 무상 포인트다. 그래서 표에도 "지급 포인트"만 두고
--     현금 잔액·출금 같은 열은 만들지 않는다(선불전자지급수단으로 보이지 않게 하기 위한 설계).
--   * 1사업자 1회는 사업자등록번호 부분 유일 인덱스로 강제한다. 반려(REJECTED)된 신청은 다시 낼 수 있다.
--   * 쓰기·읽기는 서비스 롤(API 라우트)만 한다. anon·authenticated 에는 어떤 권한도 주지 않는다.
--   * 이 파일은 운영 DB에 아직 적용하지 않은 초안이다. 적용 전 백업·검토를 거친다.

alter table if exists public.sponsor_bids
  add column if not exists first_ad_reward boolean not null default false;

comment on column public.sponsor_bids.first_ad_reward is '입찰할 때 첫광고 리워드 적용 신청을 함께 체크했는지.';

create table if not exists public.sponsor_reward_applications (
  id uuid primary key default gen_random_uuid(),
  application_no text not null unique,
  business_name text not null check (char_length(business_name) between 2 and 60),
  business_number text not null check (business_number ~ '^[0-9]{10}$'),
  manager_name text not null check (char_length(manager_name) between 2 and 30),
  phone text not null check (char_length(phone) between 9 and 24),
  email text not null check (char_length(email) between 5 and 120 and position('@' in email) > 1),
  industry text not null check (char_length(industry) between 2 and 40),
  landing_url text,
  planned_spend_krw bigint check (planned_spend_krw is null or planned_spend_krw between 0 and 10000000000),
  planned_month text check (planned_month is null or planned_month in ('this-month', 'next-month', 'undecided')),
  source text not null default 'first-ad-reward-page' check (source in ('first-ad-reward-page', 'sponsor-bid')),
  status text not null default 'RECEIVED' check (status in ('RECEIVED', 'REVIEW', 'APPROVED', 'PAID', 'REJECTED')),
  base_points integer check (base_points is null or base_points >= 0),
  bonus_points integer check (bonus_points is null or bonus_points >= 0),
  total_points integer check (total_points is null or total_points >= 0),
  granted_at timestamptz,
  expires_at timestamptz,
  note text not null default '' check (char_length(note) <= 300),
  terms_version text not null check (char_length(terms_version) between 4 and 60),
  created_at timestamptz not null default now(),
  constraint sponsor_reward_applications_no_format check (application_no ~ '^FAR-[0-9]{8}-[A-Z0-9]{4,10}$')
);

comment on table public.sponsor_reward_applications is '첫광고 리워드 신청·지급 기록. 포인트는 현금이 아니며 비자이토 광고 상품 결제에만 쓴다.';

create index if not exists sponsor_reward_applications_created on public.sponsor_reward_applications (created_at desc);
create index if not exists sponsor_reward_applications_status on public.sponsor_reward_applications (status, created_at desc);
create unique index if not exists sponsor_reward_applications_one_per_business
  on public.sponsor_reward_applications (business_number)
  where status <> 'REJECTED';

alter table public.sponsor_reward_applications enable row level security;

revoke all on public.sponsor_reward_applications from anon, authenticated;
grant all on public.sponsor_reward_applications to service_role;
