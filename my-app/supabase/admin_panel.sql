-- Cyber Chautari admin panel support
-- Run once after migrations.sql and profile_setup.sql.

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

create or replace function public.set_user_role(target_user_id uuid, new_role text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then
    raise exception 'Admin access required';
  end if;

  if new_role not in ('user', 'volunteer', 'admin') then
    raise exception 'Invalid role';
  end if;

  perform set_config('app.allow_profile_role_change', 'true', true);

  update public.profiles
  set role = new_role, updated_at = now()
  where id = target_user_id;
end;
$$;

-- Staff can read reports in every moderation state.
do $$ begin
  create policy "staff read all reports" on public.reports
  for select to authenticated
  using (public.is_staff());
exception when duplicate_object then null; end $$;

grant execute on function public.is_admin() to authenticated;
grant execute on function public.set_user_role(uuid, text) to authenticated;
