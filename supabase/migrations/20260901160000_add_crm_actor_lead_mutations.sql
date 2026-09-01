-- target-project-ref: gzmaxvukpgxkarenrdjy
-- Clean TEST only: minimal server-authoritative CRM lead mutation boundary.
begin;
create function public.create_crm_lead(customer_id_value uuid)
returns uuid language plpgsql security definer set search_path='' as $$
declare actor_id uuid := (select auth.uid()); lead_id_value uuid; stage_id uuid;
begin
  if actor_id is null then raise exception 'AUTH_REQUIRED'; end if;
  if not exists (select 1 from public.crm_customers where id=customer_id_value and user_id=actor_id) then raise exception 'CUSTOMER_NOT_FOUND'; end if;
  select id into stage_id from public.sales_pipeline_stages where owner_user_id is null and code='NEW' and status='active';
  if stage_id is null then raise exception 'PIPELINE_STAGE_NOT_FOUND'; end if;
  insert into public.crm_leads(user_id,customer_id,pipeline_stage_id) values(actor_id,customer_id_value,stage_id) returning id into lead_id_value;
  return lead_id_value;
end $$;
create function public.update_crm_lead_status(lead_id_value uuid, qualification_status_value text)
returns void language plpgsql security definer set search_path='' as $$
declare actor_id uuid := (select auth.uid());
begin
  if actor_id is null then raise exception 'AUTH_REQUIRED'; end if;
  if qualification_status_value not in ('new','contacted','qualified','unqualified','won','lost') then raise exception 'INVALID_LEAD_STATUS'; end if;
  update public.crm_leads set qualification_status=qualification_status_value where id=lead_id_value and user_id=actor_id;
  if not found then raise exception 'LEAD_NOT_FOUND'; end if;
end $$;
revoke all on function public.create_crm_lead(uuid) from public, anon;
revoke all on function public.update_crm_lead_status(uuid,text) from public, anon;
grant execute on function public.create_crm_lead(uuid) to authenticated;
grant execute on function public.update_crm_lead_status(uuid,text) to authenticated;
commit;
