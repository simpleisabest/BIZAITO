-- Minimal Member Core activity/audit source. No page-view tracking.
create table public.member_activity_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  event_type text not null,
  occurred_at timestamptz not null default now(),
  source text not null default 'system',
  dedupe_key text not null,
  metadata jsonb not null default '{}'::jsonb,
  constraint member_activity_event_type_check check (event_type in ('signup_completed','profile_updated','consent_changed','login','logout')),
  constraint member_activity_source_check check (source in ('system','auth','profile','consent')),
  constraint member_activity_dedupe_key_check check (char_length(dedupe_key) between 1 and 160),
  unique (user_id, dedupe_key)
);

create index member_activity_user_occurred_idx on public.member_activity_events(user_id, occurred_at desc);
alter table public.member_activity_events enable row level security;
create policy member_activity_events_read_own on public.member_activity_events for select to authenticated using ((select auth.uid()) = user_id);
revoke all on public.member_activity_events from public;
grant select on public.member_activity_events to authenticated;

create or replace function public.record_member_activity(event_type_value text, dedupe_key_value text, source_value text default 'system', metadata_value jsonb default '{}'::jsonb)
returns uuid language plpgsql security definer set search_path='' as $$
declare uid uuid := (select auth.uid()); result_id uuid;
begin
  if uid is null then raise exception 'AUTH_REQUIRED'; end if;
  if event_type_value not in ('signup_completed','profile_updated','consent_changed','login','logout') then raise exception 'INVALID_ACTIVITY_TYPE'; end if;
  insert into public.member_activity_events(user_id,event_type,source,dedupe_key,metadata)
  values(uid,event_type_value,source_value,dedupe_key_value,coalesce(metadata_value,'{}'::jsonb))
  on conflict (user_id,dedupe_key) do nothing
  returning id into result_id;
  return result_id;
end;
$$;
revoke all on function public.record_member_activity(text,text,text,jsonb) from public;
grant execute on function public.record_member_activity(text,text,text,jsonb) to authenticated;
