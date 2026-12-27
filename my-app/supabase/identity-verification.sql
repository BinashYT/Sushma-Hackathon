create table if not exists public.identity_verifications (
  user_id uuid primary key references auth.users(id) on delete cascade,
  document_type text not null check (document_type in ('birth_certificate','citizenship','license')),
  document_path text not null,
  document_back_path text,
  original_filename text,
  status text not null default 'pending'
    check (status in ('pending','verified','rejected')),
  verified_full_name text,
  verified_date_of_birth text,
  verified_document_number text,
  verified_nationality text,
  rejection_reason text,
  reviewed_by uuid references auth.users(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.identity_verifications
  alter column verified_date_of_birth type text
  using case
    when verified_date_of_birth is null then null
    else verified_date_of_birth::text
  end;

alter table public.identity_verifications
  add column if not exists document_back_path text;

create index if not exists identity_verifications_status_idx
  on public.identity_verifications(status, created_at desc);

alter table public.identity_verifications enable row level security;

drop policy if exists "users read own identity verification" on public.identity_verifications;
drop policy if exists "users submit own identity verification" on public.identity_verifications;
drop policy if exists "users replace own pending identity verification" on public.identity_verifications;
drop policy if exists "users replace own unverified identity verification" on public.identity_verifications;

do $$ begin
  create policy "admins read identity verifications"
  on public.identity_verifications for select to authenticated
  using (public.is_admin());
exception when duplicate_object then null; end $$;

do $$ begin
  create policy "admins review identity verifications"
  on public.identity_verifications for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());
exception when duplicate_object then null; end $$;

-- Remove the older overload that used a Gregorian date column.
drop function if exists public.review_identity_verification(
  uuid,
  text,
  text,
  date,
  text,
  text,
  text
);

create or replace function public.review_identity_verification(
  p_user_id uuid,
  p_status text,
  p_full_name text default null,
  p_date_of_birth text default null,
  p_document_number text default null,
  p_nationality text default null,
  p_rejection_reason text default null
) returns void language plpgsql security definer set search_path = public as $$
declare v_admin uuid := auth.uid();
declare v_effective_status text := p_status;
declare v_rejection_reason text := p_rejection_reason;
begin
  if not public.is_admin() then
    raise exception 'Admin access required';
  end if;
  if p_status not in ('verified','rejected','pending') then
    raise exception 'Invalid verification status';
  end if;
  if p_status = 'verified' and (
    nullif(trim(coalesce(p_full_name,'')), '') is null
    or p_date_of_birth is null
    or nullif(trim(coalesce(p_document_number,'')), '') is null
    or nullif(trim(coalesce(p_nationality,'')), '') is null
  ) then
    raise exception 'All identity verification fields are required';
  end if;
  if p_status = 'verified'
     and p_date_of_birth !~ '^(20[0-9]{2})-(0[1-9]|1[0-2])-((0[1-9])|([12][0-9])|(3[0-2]))$' then
    raise exception 'Date of birth must use Bikram Sambat YYYY-MM-DD format';
  end if;
  if p_status = 'rejected'
     and nullif(trim(coalesce(p_rejection_reason,'')), '') is null then
    raise exception 'Rejection reason is required';
  end if;
  if p_status = 'verified'
     and substr(p_date_of_birth, 1, 4)::integer > 2080 then
    v_effective_status := 'rejected';
    v_rejection_reason := 'A guardian must complete registration. Standalone registration is not allowed for birth dates after BS 2080.';
  end if;

  update public.identity_verifications
  set status = v_effective_status,
      verified_full_name = nullif(trim(coalesce(p_full_name,'')),
        ''),
      verified_date_of_birth = p_date_of_birth,
      verified_document_number = nullif(trim(coalesce(p_document_number,'')),
        ''),
      verified_nationality = nullif(trim(coalesce(p_nationality,'')),
        ''),
      rejection_reason = case when v_effective_status = 'rejected'
        then nullif(trim(coalesce(v_rejection_reason,'')), '')
        else null end,
      reviewed_by = v_admin,
      reviewed_at = now(),
      updated_at = now()
  where user_id = p_user_id;

  if v_effective_status = 'verified' then
    update public.profiles
    set setup_completed = true,
        updated_at = now()
    where id = p_user_id;
  end if;

end;
$$;

grant execute on function public.review_identity_verification(uuid,text,text,text,text,text,text) to authenticated;

create or replace function public.submit_identity_verification(
  p_document_type text,
  p_document_path text,
  p_document_back_path text,
  p_original_filename text
) returns jsonb language plpgsql security definer set search_path = public as $$
declare v_user_id uuid := auth.uid();
declare v_current_status text;
begin
  if v_user_id is null then raise exception 'Login required'; end if;
  if p_document_type not in ('birth_certificate','citizenship','license') then
    raise exception 'Invalid document type';
  end if;
  if p_document_path is null or p_document_path = '' then
    raise exception 'Document path required';
  end if;
  if (storage.foldername(p_document_path))[1] <> v_user_id::text then
    raise exception 'Invalid document path';
  end if;
  if p_document_back_path is not null
     and (storage.foldername(p_document_back_path))[1] <> v_user_id::text then
    raise exception 'Invalid back-document path';
  end if;
  if p_document_type in ('citizenship','license') and p_document_back_path is null then
    raise exception 'Both document sides required';
  end if;
  if p_document_type = 'birth_certificate' and p_document_back_path is not null then
    raise exception 'Birth certificates require one document';
  end if;

  select status into v_current_status
  from public.identity_verifications
  where user_id = v_user_id;

  if v_current_status = 'verified' then
    raise exception 'Identity is already verified';
  end if;

  insert into public.identity_verifications(
    user_id,document_type,document_path,document_back_path,
    original_filename,status,rejection_reason,reviewed_by,reviewed_at
  )
  values(
    v_user_id,p_document_type,p_document_path,p_document_back_path,
    p_original_filename,'pending',null,null,null
  )
  on conflict(user_id) do update set
    document_type = excluded.document_type,
    document_path = excluded.document_path,
    document_back_path = excluded.document_back_path,
    original_filename = excluded.original_filename,
    status = 'pending',
    rejection_reason = null,
    reviewed_by = null,
    reviewed_at = null,
    updated_at = now();

  return jsonb_build_object(
    'status','pending',
    'document_type',p_document_type
  );
end;
$$;

create or replace function public.get_own_identity_status()
returns table(
  document_type text,
  status text,
  rejection_reason text,
  created_at timestamptz,
  updated_at timestamptz
) language sql stable security definer set search_path = public as $$
  select
    i.document_type,
    i.status,
    i.rejection_reason,
    i.created_at,
    i.updated_at
  from public.identity_verifications i
  where i.user_id = auth.uid();
$$;

grant execute on function public.submit_identity_verification(text,text,text,text) to authenticated;
grant execute on function public.get_own_identity_status() to authenticated;

insert into storage.buckets (id, name, public)
values ('identity-documents', 'identity-documents', false)
on conflict (id) do update set public = false;

do $$ begin
  create policy "users upload own identity document"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'identity-documents'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
exception when duplicate_object then null; end $$;

drop policy if exists "users read own identity document" on storage.objects;

do $$ begin
  create policy "admins read identity documents"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'identity-documents'
    and public.is_admin()
  );
exception when duplicate_object then null; end $$;

drop policy if exists "users replace own identity document" on storage.objects;
drop policy if exists "users delete own identity document" on storage.objects;

create or replace function public.notify_identity_verification_status()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.status is distinct from old.status then
    if new.status = 'verified' then
      insert into public.notifications(
        user_id,type,title,body,href,metadata
      ) values (
        new.user_id,
        'identity_verified',
        'Identity verified',
        'Your identity documents were reviewed and approved.',
        '/profile/setup',
        jsonb_build_object(
          'status','verified',
          'document_type',new.document_type
        )
      );
    elsif new.status = 'rejected' then
      insert into public.notifications(
        user_id,type,title,body,href,metadata
      ) values (
        new.user_id,
        'identity_rejected',
        'Identity verification rejected',
        coalesce(new.rejection_reason,'Your identity document could not be verified.'),
        '/profile/setup',
        jsonb_build_object(
          'status','rejected',
          'document_type',new.document_type
        )
      );
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists on_identity_verification_status_changed
  on public.identity_verifications;
create trigger on_identity_verification_status_changed
after update of status on public.identity_verifications
for each row execute function public.notify_identity_verification_status();

-- Existing approvals missing any required identity field must be reviewed again.
update public.identity_verifications
set status = 'pending',
    rejection_reason = null,
    reviewed_by = null,
    reviewed_at = null,
    updated_at = now()
where status = 'verified'
  and (
    nullif(trim(coalesce(verified_full_name,'')), '') is null
    or verified_date_of_birth is null
    or verified_date_of_birth !~ '^(20[0-9]{2})-(0[1-9]|1[0-2])-((0[1-9])|([12][0-9])|(3[0-2]))$'
    or nullif(trim(coalesce(verified_document_number,'')), '') is null
    or nullif(trim(coalesce(verified_nationality,'')), '') is null
  );

-- Standalone registration is not allowed for users born after BS 2080.
update public.identity_verifications
set status = 'rejected',
    rejection_reason = 'A guardian must complete registration. Standalone registration is not allowed for birth dates after BS 2080.',
    reviewed_by = null,
    reviewed_at = now(),
    updated_at = now()
where status = 'verified'
  and substr(trim(coalesce(verified_date_of_birth,'')), 1, 4) ~ '^[0-9]{4}$'
  and substr(trim(verified_date_of_birth), 1, 4)::integer > 2080;

update public.profiles p
set setup_completed = false,
    updated_at = now()
from public.identity_verifications i
where i.user_id = p.id
  and i.status = 'rejected';
