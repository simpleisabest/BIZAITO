-- A scheduled campaign must have an explicit time; draft campaigns may omit it.
alter table public.communication_campaigns add constraint communication_campaigns_schedule_check
  check (status <> 'scheduled' or scheduled_at is not null);
