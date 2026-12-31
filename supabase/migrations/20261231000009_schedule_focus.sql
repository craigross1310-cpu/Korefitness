-- =============================================================================
-- Session focus: a short label per weekly slot (e.g. "Upper Body One"),
-- shown on the timetable and in the member app. Edited by the owner in
-- Schedule. Safe to run more than once.
-- =============================================================================
alter table public.class_schedules
  add column if not exists focus text check (focus is null or char_length(focus) between 1 and 60);

-- Owner only. Kept separate from admin_update_schedule so its signature
-- (and existing grants) stay the same.
create or replace function public.admin_set_schedule_focus(p_schedule_id uuid, p_focus text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.assert_admin();
  update public.class_schedules
     set focus = nullif(btrim(p_focus), '')
   where id = p_schedule_id;
end;
$$;

revoke execute on function public.admin_set_schedule_focus(uuid, text) from public, anon;
grant execute on function public.admin_set_schedule_focus(uuid, text) to authenticated, service_role;

-- Kore's weekly focus, from the owner (31 December 2026).
update public.class_schedules
   set focus = case weekday
                 when 1 then 'Upper Body One'
                 when 2 then 'Lower Body One'
                 when 3 then 'Conditioning'
                 when 4 then 'Upper Body Two'
                 when 5 then 'Lower Body Two'
                 when 6 then 'Conditioning'
               end
 where is_active and weekday between 1 and 6 and focus is null;
