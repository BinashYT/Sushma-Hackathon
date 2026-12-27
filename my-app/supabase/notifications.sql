create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null,
  title text not null,
  body text not null default '',
  href text,
  metadata jsonb not null default '{}'::jsonb,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists notifications_user_created_idx
  on public.notifications(user_id, created_at desc);
create index if not exists notifications_unread_idx
  on public.notifications(user_id, read_at);

alter table public.notifications enable row level security;

do $$ begin
  create policy "users read their notifications" on public.notifications
  for select to authenticated using (user_id = auth.uid());
exception when duplicate_object then null; end $$;

do $$ begin
  create policy "users update their notifications" on public.notifications
  for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());
exception when duplicate_object then null; end $$;

create or replace function public.create_notification(
  p_user_id uuid,
  p_type text,
  p_title text,
  p_body text,
  p_href text,
  p_metadata jsonb default '{}'::jsonb
) returns uuid language plpgsql security definer set search_path = public as $$
declare v_id uuid;
begin
  if p_user_id is null then return null; end if;
  insert into public.notifications(user_id,type,title,body,href,metadata)
  values(p_user_id,p_type,p_title,coalesce(p_body,''),p_href,coalesce(p_metadata,'{}'::jsonb))
  returning id into v_id;
  return v_id;
end;
$$;

create or replace function public.notify_answer()
returns trigger language plpgsql security definer set search_path = public as $$
declare v_question public.questions%rowtype;
begin
  select * into v_question from public.questions where id = new.question_id;
  if v_question.author_id is not null and v_question.author_id is distinct from new.author_id then
    perform public.create_notification(
      v_question.author_id,
      'answer',
      'New answer to your question',
      v_question.title,
      '/ask/' || v_question.id::text,
      jsonb_build_object('answer_id',new.id,'question_id',v_question.id)
    );
  end if;
  return new;
end;
$$;

drop trigger if exists on_answer_created on public.answers;
create trigger on_answer_created after insert on public.answers
for each row execute function public.notify_answer();

create or replace function public.notify_answer_verified()
returns trigger language plpgsql security definer set search_path = public as $$
declare v_question public.questions%rowtype;
begin
  if new.is_verified_answer and not old.is_verified_answer and new.author_id is not null then
    select * into v_question from public.questions where id = new.question_id;
    perform public.create_notification(
      new.author_id,
      'verified_answer',
      'Your answer was verified',
      v_question.title,
      '/ask/' || v_question.id::text,
      jsonb_build_object('answer_id',new.id,'question_id',v_question.id)
    );
  end if;
  return new;
end;
$$;

drop trigger if exists on_answer_verified on public.answers;
create trigger on_answer_verified after update of is_verified_answer on public.answers
for each row execute function public.notify_answer_verified();

create or replace function public.notify_comment()
returns trigger language plpgsql security definer set search_path = public as $$
declare v_report public.reports%rowtype;
begin
  select * into v_report from public.reports where id = new.report_id;
  if v_report.author_id is not null and v_report.author_id is distinct from new.author_id then
    perform public.create_notification(
      v_report.author_id,
      'comment',
      'New comment on your report',
      v_report.title,
      '/report/' || v_report.id::text,
      jsonb_build_object('comment_id',new.id,'report_id',v_report.id)
    );
  end if;
  return new;
end;
$$;

drop trigger if exists on_comment_created on public.comments;
create trigger on_comment_created after insert on public.comments
for each row execute function public.notify_comment();

create or replace function public.notify_report_status()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.status is distinct from old.status and new.author_id is not null then
    perform public.create_notification(
      new.author_id,
      'report_status',
      'Your report status changed',
      new.title,
      '/report/' || new.id::text,
      jsonb_build_object('report_id',new.id,'status',new.status)
    );
  end if;
  return new;
end;
$$;

drop trigger if exists on_report_status_changed on public.reports;
create trigger on_report_status_changed after update of status on public.reports
for each row execute function public.notify_report_status();

create or replace function public.notify_group_join()
returns trigger language plpgsql security definer set search_path = public as $$
declare v_report public.reports%rowtype;
begin
  select * into v_report from public.reports where id = new.report_id;
  if v_report.author_id is not null and v_report.author_id is distinct from new.user_id then
    perform public.create_notification(
      v_report.author_id,
      'group_join',
      'Someone joined the affected group',
      v_report.title,
      '/report/' || v_report.id::text,
      jsonb_build_object('report_id',v_report.id)
    );
  end if;
  return new;
end;
$$;

drop trigger if exists on_group_member_joined on public.group_members;
create trigger on_group_member_joined after insert on public.group_members
for each row execute function public.notify_group_join();

do $$ begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'notifications'
  ) then
    alter publication supabase_realtime add table public.notifications;
  end if;
end $$;
