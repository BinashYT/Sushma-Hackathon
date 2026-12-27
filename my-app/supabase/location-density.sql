create table if not exists public.report_locations (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.reports(id) on delete cascade,
  latitude double precision not null,
  longitude double precision not null,
  accuracy_m double precision,
  location_source text not null default 'browser',
  created_at timestamptz not null default now(),
  unique(report_id)
);

create index if not exists report_locations_coordinates_idx
  on public.report_locations(latitude, longitude);

alter table public.report_locations enable row level security;

do $$ begin
  create policy "staff read report locations" on public.report_locations
  for select to authenticated using (public.is_staff());
exception when duplicate_object then null; end $$;

create or replace function public.add_report_location(
  p_report_id uuid,
  p_private_token uuid,
  p_latitude double precision,
  p_longitude double precision,
  p_accuracy_m double precision default null
) returns boolean language plpgsql security definer set search_path = public as $$
declare v_report public.reports%rowtype;
begin
  select * into v_report from public.reports where id = p_report_id;
  if v_report.id is null then return false; end if;

  if v_report.author_id is not null then
    if v_report.author_id is distinct from auth.uid() then return false; end if;
  elsif not (v_report.is_anonymous and v_report.private_token = p_private_token) then
    return false;
  end if;

  if p_latitude < -90 or p_latitude > 90 or p_longitude < -180 or p_longitude > 180 then
    return false;
  end if;

  insert into public.report_locations(report_id,latitude,longitude,accuracy_m)
  values (
    p_report_id,
    round(p_latitude::numeric, 2)::double precision,
    round(p_longitude::numeric, 2)::double precision,
    greatest(0, least(coalesce(p_accuracy_m, 5000), 5000))
  )
  on conflict(report_id) do update set
    latitude = excluded.latitude,
    longitude = excluded.longitude,
    accuracy_m = excluded.accuracy_m,
    created_at = now();
  return true;
end;
$$;
