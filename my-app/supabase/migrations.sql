-- Cyber Chautari - run once in the Supabase SQL editor
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Community member',
  role text not null default 'user' check (role in ('user','volunteer','admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  author_id uuid references auth.users(id) on delete set null,
  is_anonymous boolean not null default false,
  private_token uuid,
  title text not null,
  description text not null,
  scam_type text not null,
  scam_method text,
  scammer_identifiers jsonb not null default '{}'::jsonb,
  screenshot_url text,
  status text not null default 'open' check (status in ('open','verified','hidden','removed')),
  verified_by uuid references auth.users(id),
  verified_at timestamptz,
  me_too_count integer not null default 0,
  created_at timestamptz not null default now()
);
alter table public.reports add column if not exists private_token uuid;

create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  author_id uuid references auth.users(id) on delete set null,
  is_anonymous boolean not null default false,
  private_token uuid,
  title text not null,
  body text not null,
  status text not null default 'open',
  created_at timestamptz not null default now()
);

create table if not exists public.answers (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.questions(id) on delete cascade,
  author_id uuid references auth.users(id) on delete set null,
  is_anonymous boolean not null default false,
  body text not null,
  is_verified_answer boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.reports(id) on delete cascade,
  author_id uuid references auth.users(id) on delete set null,
  is_anonymous boolean not null default false,
  body text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.group_members (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.reports(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(report_id, user_id)
);

create table if not exists public.flags (
  id uuid primary key default gen_random_uuid(),
  target_type text not null,
  target_id uuid not null,
  reason text not null,
  created_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.report_reactions (
  report_id uuid not null references public.reports(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (report_id, user_id)
);

create index if not exists reports_scam_type_idx on public.reports(scam_type);
create index if not exists reports_created_at_idx on public.reports(created_at desc);
create index if not exists reports_identifiers_gin_idx on public.reports using gin (scammer_identifiers);
create index if not exists questions_created_at_idx on public.questions(created_at desc);

alter table public.profiles enable row level security;
alter table public.reports enable row level security;
alter table public.questions enable row level security;
alter table public.answers enable row level security;
alter table public.comments enable row level security;
alter table public.group_members enable row level security;
alter table public.flags enable row level security;
alter table public.report_reactions enable row level security;

create or replace function public.is_staff()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role in ('volunteer','admin'));
$$;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles(id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'display_name','Community member'))
  on conflict (id) do nothing;
  return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

-- Public reads exclude hidden and removed content.
do $$ begin
  create policy "public read profiles" on public.profiles for select using (true);
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "public read reports" on public.reports for select using (status in ('open','verified'));
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "public read questions" on public.questions for select using (true);
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "public read answers" on public.answers for select using (true);
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "public read comments" on public.comments for select using (true);
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "users read their report reactions" on public.report_reactions for select to authenticated
  using (user_id = auth.uid());
exception when duplicate_object then null; end $$;

do $$ begin
  create policy "authenticated insert reports" on public.reports for insert to authenticated
  with check (author_id is null or author_id = auth.uid());
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "authenticated insert questions" on public.questions for insert to authenticated
  with check (author_id is null or author_id = auth.uid());
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "authenticated insert answers" on public.answers for insert to authenticated
  with check (author_id is null or author_id = auth.uid());
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "authenticated insert comments" on public.comments for insert to authenticated
  with check (author_id is null or author_id = auth.uid());
exception when duplicate_object then null; end $$;

do $$ begin
  create policy "author or staff update reports" on public.reports for update to authenticated
  using (author_id = auth.uid() or public.is_staff())
  with check (author_id = auth.uid() or public.is_staff());
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "author or staff delete reports" on public.reports for delete to authenticated
  using (author_id = auth.uid() or public.is_staff());
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "author or staff update questions" on public.questions for update to authenticated
  using (author_id = auth.uid() or public.is_staff()) with check (author_id = auth.uid() or public.is_staff());
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "author or staff update answers" on public.answers for update to authenticated
  using (author_id = auth.uid() or public.is_staff()) with check (author_id = auth.uid() or public.is_staff());
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "author or staff delete comments" on public.comments for delete to authenticated
  using (author_id = auth.uid() or public.is_staff());
exception when duplicate_object then null; end $$;

do $$ begin
  create policy "members join groups" on public.group_members for insert to authenticated
  with check (user_id = auth.uid());
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "members leave groups" on public.group_members for delete to authenticated
  using (user_id = auth.uid() or public.is_staff());
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "affected users see display names" on public.group_members for select to authenticated
  using (exists (select 1 from public.group_members own where own.report_id = group_members.report_id and own.user_id = auth.uid()) or public.is_staff());
exception when duplicate_object then null; end $$;

do $$ begin
  create policy "authenticated create flags" on public.flags for insert to authenticated
  with check (created_by = auth.uid());
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "staff read flags" on public.flags for select to authenticated using (public.is_staff());
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "staff update flags" on public.flags for update to authenticated using (public.is_staff()) with check (public.is_staff());
exception when duplicate_object then null; end $$;

insert into storage.buckets (id, name, public)
values ('screenshots','screenshots',true)
on conflict (id) do update set public = true;
do $$ begin
  create policy "public screenshot read" on storage.objects for select using (bucket_id = 'screenshots');
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "authenticated screenshot upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'screenshots');
exception when duplicate_object then null; end $$;

create or replace function public.search_identifiers(query text)
returns setof public.reports language sql stable security definer set search_path = public as $$
  select * from public.reports
  where status in ('open','verified')
    and (coalesce(query,'') <> '' and (
      scammer_identifiers::text ilike '%' || query || '%'
      or title ilike '%' || query || '%'
      or description ilike '%' || query || '%'
    ))
  order by created_at desc;
$$;

create or replace function public.add_me_too(p_report_id uuid, p_details text)
returns void language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid();
begin
  if v_uid is null then raise exception 'Login required'; end if;
  insert into public.comments(report_id, author_id, body)
  values (p_report_id, v_uid, coalesce(p_details,'I experienced the same scam'));
  update public.reports set me_too_count = me_too_count + 1 where id = p_report_id;
end;
$$;

create or replace function public.toggle_report_reaction(p_report_id uuid)
returns table(reacted boolean, reaction_count integer)
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid();
begin
  if v_uid is null then raise exception 'Login required'; end if;

  if exists (
    select 1 from public.report_reactions
    where report_id = p_report_id and user_id = v_uid
  ) then
    delete from public.report_reactions
    where report_id = p_report_id and user_id = v_uid;
    update public.reports
      set me_too_count = greatest(coalesce(me_too_count, 0) - 1, 0)
      where id = p_report_id;
  else
    insert into public.report_reactions(report_id, user_id)
    values (p_report_id, v_uid)
    on conflict do nothing;
    update public.reports
      set me_too_count = coalesce(me_too_count, 0) + 1
      where id = p_report_id
        and exists (
          select 1 from public.report_reactions
          where report_id = p_report_id and user_id = v_uid
        );
  end if;

  return query
  select
    exists (
      select 1 from public.report_reactions
      where report_id = p_report_id and user_id = v_uid
    ),
    (select coalesce(me_too_count, 0) from public.reports where id = p_report_id)::integer;
end;
$$;

create or replace function public.manage_anonymous_report(p_report_id uuid, p_token uuid, p_action text)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  if p_action = 'remove' then
    update public.reports set status = 'removed'
    where id = p_report_id and is_anonymous = true and private_token = p_token;
  elsif p_action = 'hide_identifiers' then
    update public.reports set scammer_identifiers = '{}'::jsonb
    where id = p_report_id and is_anonymous = true and private_token = p_token;
  else
    return false;
  end if;
  return found;
end;
$$;

-- Seed five realistic Nepali and English demo reports.
insert into public.reports(id,is_anonymous,title,description,scam_type,scam_method,scammer_identifiers,status,me_too_count)
select gen_random_uuid(),true,
'Khalti-जस्तो भुक्तानी लिंक',
'एउटा अज्ञात नम्बरबाट "Khalti reward" भनी पैसा प्राप्त गर्ने लिंक आयो। लिंकमा OTP मागिएको थियो। यसलाई नखोल्नुहोस्। / A link said I won a Khalti reward and asked for my OTP.',
'phishing','SMS/IM/link','{"phones":["9800000001"],"urls":["khalti-reward.example"]}'::jsonb,'open',4
where not exists (select 1 from public.reports where title='Khalti-जस्तो भुक्तानी लिंक');

insert into public.reports(id,is_anonymous,title,description,scam_type,scam_method,scammer_identifiers,status,me_too_count)
select gen_random_uuid(),true,
'घरबसाइँ नोकरी ठगी',
'फेसबुकबाट पढ्न चाहिने र ३५ हजार तलब भएको नोकरीको प्रस्ताव आयो। काम दिनु अघि अग्रिम दर्ता शुल्क मागे। / A Facebook post promised easy work and required an advance registration fee.',
'fake job','Facebook/WhatsApp','{"phones":["9811111111"],"handles":["@quickjob_np"]}'::jsonb,'verified',7
where not exists (select 1 from public.reports where title='घरबसाइँ नोकरी ठगी');

insert into public.reports(id,is_anonymous,title,description,scam_type,scam_method,scammer_identifiers,status,me_too_count)
select gen_random_uuid(),true,
'ई-सेवा सस्तो सामान',
'सस्तो मोबाइल बेच्ने पेजले पहिलो आफ्नो खाता पठाउने हच्क्याएको देख्यो। पैसा तिरेपछि सामान आएन। / A social page sold a cheap phone, took advance payment, and disappeared.',
'online shopping','Social commerce','{"handles":["@dealhub_nepal"],"urls":["dealhub-nepal.example"]}'::jsonb,'open',12
where not exists (select 1 from public.reports where title='ई-सेवा सस्तो सामान');

insert into public.reports(id,is_anonymous,title,description,scam_type,scam_method,scammer_identifiers,status,me_too_count)
select gen_random_uuid(),true,
'तुरुन्त ऋण एप',
'नाम नभएका ऋण एपले बैंक विवरण मागेर व्यक्तिगत फोटोहरुलाई धम्की दिएको अनुभव भयो। / An instant-loan app demanded bank access and later used personal photos for threats.',
'loan app','Mobile app','{"phones":["9822222222"],"urls":["fastcash-app.example"]}'::jsonb,'verified',9
where not exists (select 1 from public.reports where title='तुरुन्त ऋण एप');

insert into public.reports(id,is_anonymous,title,description,scam_type,scam_method,scammer_identifiers,status,me_too_count)
select gen_random_uuid(),true,
'पुरस्कार जितेको भन्ने कल',
'कलरले लक्की ड्र पढायो र डेलिभरी शुल्कका लागि १० हजार भुक्तानी माग्यो। / A caller claimed I won an international lottery and demanded a delivery fee.',
'lottery','Phone call','{"phones":["9844444444"],"wallets":["9803333333"]}'::jsonb,'open',3
where not exists (select 1 from public.reports where title='पुरस्कार जितेको भन्ने कल');
