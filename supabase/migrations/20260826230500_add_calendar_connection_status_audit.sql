create or replace function public.set_calendar_connection_status(provider_value text,status_value text,error_code_value text default null)
returns void language plpgsql security definer set search_path='' as $$
declare uid uuid:=(select auth.uid());
begin
 if uid is null then raise exception 'AUTH_REQUIRED'; end if;
 if status_value not in ('not_connected','connecting','connected','token_expired','permission_required','error','not_supported') then raise exception 'INVALID_CONNECTION_STATUS'; end if;
 update public.calendar_connections set status=status_value,last_error_code=nullif(btrim(error_code_value),'') where user_id=uid and provider=provider_value;
 if found then insert into public.calendar_connector_audit(user_id,connection_id,provider,action,outcome,error_code) select uid,id,provider_value,'status_change',case when status_value in ('error','token_expired','permission_required') then 'failure' else 'success' end,nullif(btrim(error_code_value),'') from public.calendar_connections where user_id=uid and provider=provider_value; end if;
end $$;
revoke all on function public.set_calendar_connection_status(text,text,text) from public;
grant execute on function public.set_calendar_connection_status(text,text,text) to authenticated;
