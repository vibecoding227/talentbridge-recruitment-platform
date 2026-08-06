begin;

create extension if not exists pgcrypto with schema extensions;
create extension if not exists citext with schema extensions;

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create type public.account_role as enum ('candidate', 'employer');
create type public.work_mode as enum ('remote', 'hybrid', 'on_site');
create type public.employment_type as enum ('full_time', 'part_time', 'contract', 'temporary', 'internship');
create type public.experience_level as enum ('entry', 'mid', 'senior', 'lead', 'executive');
create type public.proficiency_level as enum ('beginner', 'intermediate', 'advanced', 'expert');
create type public.job_status as enum ('draft', 'published', 'paused', 'closed');
create type public.moderation_status as enum ('pending_review', 'approved', 'rejected');
create type public.skill_requirement as enum ('required', 'preferred');
create type public.application_stage as enum ('submitted', 'reviewing', 'shortlisted', 'interview', 'offer', 'hired', 'rejected', 'withdrawn');
create type public.notification_type as enum ('job_saved', 'application_submitted', 'application_status_changed', 'new_application', 'new_message');
create type public.report_target as enum ('job', 'company', 'profile', 'message');
create type public.report_status as enum ('open', 'reviewed', 'dismissed');

create table public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  account_role public.account_role not null,
  full_name text not null check (char_length(full_name) between 2 and 100),
  phone text check (phone is null or char_length(phone) <= 40),
  city text check (city is null or char_length(city) <= 100),
  country_code text check (country_code is null or country_code ~ '^[A-Z]{2}$'),
  onboarding_completed boolean not null default false,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index profiles_account_role_idx on public.profiles(account_role);

create table public.candidate_profiles (
  user_id uuid primary key references public.profiles(user_id) on delete cascade,
  headline text check (headline is null or char_length(headline) <= 140),
  professional_summary text check (professional_summary is null or char_length(professional_summary) <= 3000),
  preferred_roles text[] not null default '{}',
  work_mode_preferences public.work_mode[] not null default '{}',
  employment_preferences public.employment_type[] not null default '{}',
  preferred_locations text[] not null default '{}',
  salary_expectation_min integer check (salary_expectation_min is null or salary_expectation_min >= 0),
  salary_currency char(3) check (salary_currency is null or salary_currency ~ '^[A-Z]{3}$'),
  languages jsonb not null default '[]'::jsonb check (jsonb_typeof(languages) = 'array'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.work_experiences (
  id uuid primary key default gen_random_uuid(),
  candidate_id uuid not null references public.candidate_profiles(user_id) on delete cascade,
  employer_name text not null check (char_length(employer_name) between 1 and 140),
  job_title text not null check (char_length(job_title) between 1 and 140),
  city text check (city is null or char_length(city) <= 100),
  country_code text check (country_code is null or country_code ~ '^[A-Z]{2}$'),
  started_on date not null,
  ended_on date,
  is_current boolean not null default false,
  description text check (description is null or char_length(description) <= 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ended_on is null or ended_on >= started_on),
  check (not is_current or ended_on is null)
);
create index work_experiences_candidate_started_idx on public.work_experiences(candidate_id, started_on desc);

create table public.education_records (
  id uuid primary key default gen_random_uuid(),
  candidate_id uuid not null references public.candidate_profiles(user_id) on delete cascade,
  institution text not null check (char_length(institution) between 1 and 180),
  qualification text not null check (char_length(qualification) between 1 and 180),
  field_of_study text check (field_of_study is null or char_length(field_of_study) <= 180),
  started_on date,
  ended_on date,
  description text check (description is null or char_length(description) <= 1500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ended_on is null or started_on is null or ended_on >= started_on)
);
create index education_records_candidate_idx on public.education_records(candidate_id, ended_on desc nulls first);

create table public.skills (
  id uuid primary key default gen_random_uuid(),
  name extensions.citext not null unique check (char_length(name::text) between 1 and 80),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  created_at timestamptz not null default now()
);

create table public.candidate_skills (
  candidate_id uuid not null references public.candidate_profiles(user_id) on delete cascade,
  skill_id uuid not null references public.skills(id) on delete restrict,
  proficiency public.proficiency_level not null default 'intermediate',
  years_experience numeric(4,1) check (years_experience is null or years_experience between 0 and 60),
  created_at timestamptz not null default now(),
  primary key (candidate_id, skill_id)
);
create index candidate_skills_skill_idx on public.candidate_skills(skill_id, proficiency);

create table public.employer_profiles (
  user_id uuid primary key references public.profiles(user_id) on delete cascade,
  job_title text check (job_title is null or char_length(job_title) <= 140),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.companies (
  id uuid primary key default gen_random_uuid(),
  created_by uuid not null references public.profiles(user_id) on delete restrict,
  name text not null check (char_length(name) between 2 and 160),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  tagline text check (tagline is null or char_length(tagline) <= 180),
  description text check (description is null or char_length(description) <= 5000),
  industry text not null check (char_length(industry) between 2 and 100),
  company_size text check (company_size in ('1-10', '11-50', '51-200', '201-500', '501-1000', '1000+')),
  website_url text check (website_url is null or char_length(website_url) <= 500),
  city text check (city is null or char_length(city) <= 100),
  country_code text check (country_code is null or country_code ~ '^[A-Z]{2}$'),
  logo_path text check (logo_path is null or logo_path !~ '^https?://'),
  is_public boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index companies_public_industry_idx on public.companies(is_public, industry, country_code);

create table public.company_members (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  user_id uuid not null references public.profiles(user_id) on delete cascade,
  member_role text not null default 'owner' check (member_role in ('owner', 'recruiter')),
  created_at timestamptz not null default now(),
  unique (company_id, user_id)
);
create index company_members_user_idx on public.company_members(user_id, company_id);

create table public.jobs (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  created_by uuid not null references public.profiles(user_id) on delete restrict,
  slug text not null check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  title text not null check (char_length(title) between 2 and 160),
  summary text not null check (char_length(summary) between 20 and 400),
  description text not null check (char_length(description) between 100 and 12000),
  responsibilities text[] not null default '{}',
  requirements text[] not null default '{}',
  city text check (city is null or char_length(city) <= 100),
  country_code text check (country_code is null or country_code ~ '^[A-Z]{2}$'),
  work_mode public.work_mode not null,
  employment_type public.employment_type not null,
  experience_level public.experience_level not null,
  industry text not null check (char_length(industry) between 2 and 100),
  salary_min integer check (salary_min is null or salary_min >= 0),
  salary_max integer check (salary_max is null or salary_max >= 0),
  salary_currency char(3) check (salary_currency is null or salary_currency ~ '^[A-Z]{3}$'),
  salary_visible boolean not null default true,
  screening_questions jsonb not null default '[]'::jsonb check (jsonb_typeof(screening_questions) = 'array'),
  status public.job_status not null default 'draft',
  moderation_status public.moderation_status not null default 'pending_review',
  published_at timestamptz,
  closes_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  search_document tsvector generated always as (
    setweight(to_tsvector('simple', coalesce(title, '')), 'A') ||
    setweight(to_tsvector('simple', coalesce(summary, '')), 'B') ||
    setweight(to_tsvector('simple', coalesce(description, '')), 'C') ||
    setweight(to_tsvector('simple', coalesce(city, '') || ' ' || coalesce(country_code, '')), 'B')
  ) stored,
  unique (slug),
  check (salary_max is null or salary_min is null or salary_max >= salary_min)
);
create index jobs_public_listing_idx on public.jobs(status, moderation_status, published_at desc);
create index jobs_company_status_idx on public.jobs(company_id, status, updated_at desc);
create index jobs_filters_idx on public.jobs(work_mode, employment_type, experience_level, industry);
create index jobs_search_document_idx on public.jobs using gin(search_document);

create table public.job_skills (
  job_id uuid not null references public.jobs(id) on delete cascade,
  skill_id uuid not null references public.skills(id) on delete restrict,
  requirement_type public.skill_requirement not null default 'required',
  minimum_proficiency public.proficiency_level,
  created_at timestamptz not null default now(),
  primary key (job_id, skill_id)
);
create index job_skills_skill_requirement_idx on public.job_skills(skill_id, requirement_type);

create table public.saved_jobs (
  candidate_id uuid not null references public.candidate_profiles(user_id) on delete cascade,
  job_id uuid not null references public.jobs(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (candidate_id, job_id)
);
create index saved_jobs_job_idx on public.saved_jobs(job_id, created_at desc);

create table public.uploaded_documents (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.candidate_profiles(user_id) on delete cascade,
  document_type text not null default 'cv' check (document_type = 'cv'),
  storage_path text not null unique check (storage_path !~ '^https?://'),
  original_name text not null check (char_length(original_name) between 1 and 255),
  mime_type text not null check (mime_type in ('application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document')),
  byte_size integer not null check (byte_size between 1 and 5242880),
  checksum_sha256 text check (checksum_sha256 is null or checksum_sha256 ~ '^[a-f0-9]{64}$'),
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);
create index uploaded_documents_owner_idx on public.uploaded_documents(owner_id, created_at desc);
create unique index uploaded_documents_one_default_idx on public.uploaded_documents(owner_id) where is_default;

create table public.applications (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs(id) on delete restrict,
  candidate_id uuid not null references public.candidate_profiles(user_id) on delete restrict,
  cv_document_id uuid not null references public.uploaded_documents(id) on delete restrict,
  cover_message text not null check (char_length(cover_message) between 20 and 3000),
  screening_answers jsonb not null default '[]'::jsonb check (jsonb_typeof(screening_answers) = 'array'),
  shared_profile_snapshot jsonb not null check (jsonb_typeof(shared_profile_snapshot) = 'object'),
  snapshot_schema_version smallint not null default 1 check (snapshot_schema_version > 0),
  privacy_notice_version text not null check (char_length(privacy_notice_version) between 1 and 40),
  privacy_acknowledged_at timestamptz not null,
  submitted_at timestamptz not null default now(),
  current_stage public.application_stage not null default 'submitted',
  withdrawn_at timestamptz,
  updated_at timestamptz not null default now(),
  unique (candidate_id, job_id),
  check ((current_stage = 'withdrawn') = (withdrawn_at is not null))
);
create index applications_candidate_idx on public.applications(candidate_id, submitted_at desc);
create index applications_job_stage_idx on public.applications(job_id, current_stage, submitted_at desc);

create table public.application_status_history (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications(id) on delete cascade,
  from_stage public.application_stage,
  to_stage public.application_stage not null,
  changed_by uuid references public.profiles(user_id) on delete set null,
  note text check (note is null or char_length(note) <= 500),
  created_at timestamptz not null default now()
);
create index application_status_history_application_idx on public.application_status_history(application_id, created_at);

create table public.employer_notes (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications(id) on delete cascade,
  company_id uuid not null references public.companies(id) on delete cascade,
  author_id uuid not null references public.profiles(user_id) on delete restrict,
  body text not null check (char_length(body) between 1 and 3000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index employer_notes_application_idx on public.employer_notes(application_id, created_at desc);

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null unique references public.applications(id) on delete cascade,
  company_id uuid not null references public.companies(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.conversation_participants (
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  user_id uuid not null references public.profiles(user_id) on delete cascade,
  last_read_at timestamptz,
  joined_at timestamptz not null default now(),
  primary key (conversation_id, user_id)
);
create index conversation_participants_user_idx on public.conversation_participants(user_id, last_read_at);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references public.profiles(user_id) on delete restrict,
  body text not null check (char_length(btrim(body)) between 1 and 5000),
  created_at timestamptz not null default now()
);
create index messages_conversation_created_idx on public.messages(conversation_id, created_at desc);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(user_id) on delete cascade,
  notification_type public.notification_type not null,
  title text not null check (char_length(title) between 1 and 160),
  body text not null check (char_length(body) between 1 and 500),
  resource_type text not null check (resource_type in ('job', 'application', 'conversation')),
  resource_id uuid not null,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index notifications_user_unread_idx on public.notifications(user_id, read_at, created_at desc);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(user_id) on delete cascade,
  target_type public.report_target not null,
  target_id uuid not null,
  reason text not null check (char_length(reason) between 3 and 120),
  details text check (details is null or char_length(details) <= 2000),
  status public.report_status not null default 'open',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index reports_status_created_idx on public.reports(status, created_at desc);
create index reports_reporter_idx on public.reports(reporter_id, created_at desc);

create table private.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  is_demo boolean not null default false,
  disabled_at timestamptz,
  created_at timestamptz not null default now()
);
alter table private.admin_users enable row level security;

create function private.set_updated_at()
returns trigger
language plpgsql
set search_path = pg_catalog
as $$
begin
  new.updated_at = statement_timestamp();
  return new;
end;
$$;
revoke all on function private.set_updated_at() from public, anon, authenticated;

create function private.prevent_profile_role_change()
returns trigger
language plpgsql
set search_path = pg_catalog
as $$
begin
  if old.account_role is distinct from new.account_role then
    raise exception 'Account role is immutable';
  end if;
  return new;
end;
$$;
revoke all on function private.prevent_profile_role_change() from public, anon, authenticated;

create function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  selected_role public.account_role;
  selected_name text;
begin
  selected_role := case new.raw_user_meta_data ->> 'account_role'
    when 'employer' then 'employer'::public.account_role
    else 'candidate'::public.account_role
  end;
  selected_name := left(coalesce(nullif(btrim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(new.email, '@', 1)), 100);

  insert into public.profiles(user_id, account_role, full_name)
  values (new.id, selected_role, selected_name);

  if selected_role = 'candidate' then
    insert into public.candidate_profiles(user_id) values (new.id);
  else
    insert into public.employer_profiles(user_id) values (new.id);
  end if;
  return new;
end;
$$;
revoke all on function private.handle_new_user() from public, anon, authenticated;

create trigger profiles_prevent_role_change before update on public.profiles
for each row execute function private.prevent_profile_role_change();
create trigger on_auth_user_created after insert on auth.users
for each row execute function private.handle_new_user();

do $$
declare table_name text;
begin
  foreach table_name in array array[
    'profiles','candidate_profiles','work_experiences','education_records','employer_profiles',
    'companies','jobs','applications','employer_notes','conversations','reports'
  ] loop
    execute format('create trigger %I_set_updated_at before update on public.%I for each row execute function private.set_updated_at()', table_name, table_name);
  end loop;
end $$;

create function private.is_company_owner(target_company_id uuid)
returns boolean
language sql
stable
security definer
set search_path = pg_catalog, public
as $$
  select exists (
    select 1 from public.company_members
    where company_id = target_company_id
      and user_id = (select auth.uid())
      and member_role = 'owner'
  );
$$;

create function private.can_view_application(target_application_id uuid)
returns boolean
language sql
stable
security definer
set search_path = pg_catalog, public
as $$
  select exists (
    select 1
    from public.applications a
    join public.jobs j on j.id = a.job_id
    where a.id = target_application_id
      and (
        a.candidate_id = (select auth.uid())
        or private.is_company_owner(j.company_id)
      )
  );
$$;

create function private.can_view_candidate(target_candidate_id uuid)
returns boolean
language sql
stable
security definer
set search_path = pg_catalog, public
as $$
  select target_candidate_id = (select auth.uid()) or exists (
    select 1
    from public.applications a
    join public.jobs j on j.id = a.job_id
    where a.candidate_id = target_candidate_id
      and a.current_stage <> 'withdrawn'
      and private.is_company_owner(j.company_id)
  );
$$;

create function private.is_conversation_participant(target_conversation_id uuid)
returns boolean
language sql
stable
security definer
set search_path = pg_catalog, public
as $$
  select exists (
    select 1 from public.conversation_participants
    where conversation_id = target_conversation_id
      and user_id = (select auth.uid())
  );
$$;

revoke all on function private.is_company_owner(uuid) from public, anon;
revoke all on function private.can_view_application(uuid) from public, anon;
revoke all on function private.can_view_candidate(uuid) from public, anon;
revoke all on function private.is_conversation_participant(uuid) from public, anon;
grant usage on schema private to authenticated;
grant execute on function private.is_company_owner(uuid) to authenticated;
grant execute on function private.can_view_application(uuid) to authenticated;
grant execute on function private.can_view_candidate(uuid) to authenticated;
grant execute on function private.is_conversation_participant(uuid) to authenticated;

alter table public.profiles enable row level security;
alter table public.candidate_profiles enable row level security;
alter table public.work_experiences enable row level security;
alter table public.education_records enable row level security;
alter table public.skills enable row level security;
alter table public.candidate_skills enable row level security;
alter table public.employer_profiles enable row level security;
alter table public.companies enable row level security;
alter table public.company_members enable row level security;
alter table public.jobs enable row level security;
alter table public.job_skills enable row level security;
alter table public.saved_jobs enable row level security;
alter table public.uploaded_documents enable row level security;
alter table public.applications enable row level security;
alter table public.application_status_history enable row level security;
alter table public.employer_notes enable row level security;
alter table public.conversations enable row level security;
alter table public.conversation_participants enable row level security;
alter table public.messages enable row level security;
alter table public.notifications enable row level security;
alter table public.reports enable row level security;

grant select on public.skills, public.companies, public.jobs, public.job_skills to anon;
grant select on all tables in schema public to authenticated;
grant update (full_name, phone, city, country_code, onboarding_completed) on public.profiles to authenticated;
grant insert, update, delete on public.candidate_profiles, public.work_experiences, public.education_records, public.candidate_skills to authenticated;
grant insert, update, delete on public.employer_profiles, public.companies, public.jobs, public.job_skills to authenticated;
grant insert, delete on public.saved_jobs, public.uploaded_documents to authenticated;
grant update (is_default) on public.uploaded_documents to authenticated;
grant insert on public.applications to authenticated;
grant insert, update, delete on public.employer_notes to authenticated;
grant insert on public.messages, public.reports to authenticated;
grant update (last_read_at) on public.conversation_participants to authenticated;
grant update (read_at) on public.notifications to authenticated;

create policy profiles_select_own on public.profiles for select to authenticated
using ((select auth.uid()) = user_id or private.can_view_candidate(user_id));
create policy profiles_update_own on public.profiles for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy candidate_profiles_select_authorised on public.candidate_profiles for select to authenticated
using (private.can_view_candidate(user_id));
create policy candidate_profiles_insert_own on public.candidate_profiles for insert to authenticated
with check ((select auth.uid()) = user_id and exists (select 1 from public.profiles p where p.user_id = (select auth.uid()) and p.account_role = 'candidate'));
create policy candidate_profiles_update_own on public.candidate_profiles for update to authenticated
using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy candidate_profiles_delete_own on public.candidate_profiles for delete to authenticated
using ((select auth.uid()) = user_id);

create policy work_experiences_select_authorised on public.work_experiences for select to authenticated
using (private.can_view_candidate(candidate_id));
create policy work_experiences_insert_own on public.work_experiences for insert to authenticated
with check ((select auth.uid()) = candidate_id);
create policy work_experiences_update_own on public.work_experiences for update to authenticated
using ((select auth.uid()) = candidate_id) with check ((select auth.uid()) = candidate_id);
create policy work_experiences_delete_own on public.work_experiences for delete to authenticated
using ((select auth.uid()) = candidate_id);

create policy education_records_select_authorised on public.education_records for select to authenticated
using (private.can_view_candidate(candidate_id));
create policy education_records_insert_own on public.education_records for insert to authenticated
with check ((select auth.uid()) = candidate_id);
create policy education_records_update_own on public.education_records for update to authenticated
using ((select auth.uid()) = candidate_id) with check ((select auth.uid()) = candidate_id);
create policy education_records_delete_own on public.education_records for delete to authenticated
using ((select auth.uid()) = candidate_id);

create policy skills_read_all on public.skills for select to anon, authenticated using (true);
create policy candidate_skills_select_authorised on public.candidate_skills for select to authenticated
using (private.can_view_candidate(candidate_id));
create policy candidate_skills_insert_own on public.candidate_skills for insert to authenticated
with check ((select auth.uid()) = candidate_id);
create policy candidate_skills_update_own on public.candidate_skills for update to authenticated
using ((select auth.uid()) = candidate_id) with check ((select auth.uid()) = candidate_id);
create policy candidate_skills_delete_own on public.candidate_skills for delete to authenticated
using ((select auth.uid()) = candidate_id);

create policy employer_profiles_select_own on public.employer_profiles for select to authenticated
using ((select auth.uid()) = user_id);
create policy employer_profiles_insert_own on public.employer_profiles for insert to authenticated
with check ((select auth.uid()) = user_id and exists (select 1 from public.profiles p where p.user_id = (select auth.uid()) and p.account_role = 'employer'));
create policy employer_profiles_update_own on public.employer_profiles for update to authenticated
using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy companies_select_public on public.companies for select to anon, authenticated
using (is_public or private.is_company_owner(id));
create policy companies_insert_creator on public.companies for insert to authenticated
with check (created_by = (select auth.uid()) and exists (select 1 from public.profiles p where p.user_id = (select auth.uid()) and p.account_role = 'employer'));
create policy companies_update_owner on public.companies for update to authenticated
using (private.is_company_owner(id)) with check (private.is_company_owner(id));

create policy company_members_select_related on public.company_members for select to authenticated
using (user_id = (select auth.uid()) or private.is_company_owner(company_id));

create policy jobs_select_visible on public.jobs for select to anon, authenticated
using (
  (status = 'published' and moderation_status = 'approved' and exists (select 1 from public.companies c where c.id = company_id and c.is_public))
  or private.is_company_owner(company_id)
);
create policy jobs_insert_owner on public.jobs for insert to authenticated
with check (created_by = (select auth.uid()) and private.is_company_owner(company_id));
create policy jobs_update_owner on public.jobs for update to authenticated
using (private.is_company_owner(company_id)) with check (private.is_company_owner(company_id));
create policy jobs_delete_owner_draft on public.jobs for delete to authenticated
using (private.is_company_owner(company_id) and status = 'draft');

create policy job_skills_select_visible on public.job_skills for select to anon, authenticated
using (exists (select 1 from public.jobs j where j.id = job_id));
create policy job_skills_insert_owner on public.job_skills for insert to authenticated
with check (exists (select 1 from public.jobs j where j.id = job_id and private.is_company_owner(j.company_id)));
create policy job_skills_update_owner on public.job_skills for update to authenticated
using (exists (select 1 from public.jobs j where j.id = job_id and private.is_company_owner(j.company_id)))
with check (exists (select 1 from public.jobs j where j.id = job_id and private.is_company_owner(j.company_id)));
create policy job_skills_delete_owner on public.job_skills for delete to authenticated
using (exists (select 1 from public.jobs j where j.id = job_id and private.is_company_owner(j.company_id)));

create policy saved_jobs_own on public.saved_jobs for select to authenticated using ((select auth.uid()) = candidate_id);
create policy saved_jobs_insert_own on public.saved_jobs for insert to authenticated with check ((select auth.uid()) = candidate_id);
create policy saved_jobs_delete_own on public.saved_jobs for delete to authenticated using ((select auth.uid()) = candidate_id);

create policy uploaded_documents_select_authorised on public.uploaded_documents for select to authenticated
using (
  owner_id = (select auth.uid()) or exists (
    select 1 from public.applications a
    join public.jobs j on j.id = a.job_id
    where a.cv_document_id = uploaded_documents.id
      and a.current_stage <> 'withdrawn'
      and private.is_company_owner(j.company_id)
  )
);
create policy uploaded_documents_insert_own on public.uploaded_documents for insert to authenticated
with check (owner_id = (select auth.uid()) and split_part(storage_path, '/', 1) = (select auth.uid())::text);
create policy uploaded_documents_update_own on public.uploaded_documents for update to authenticated
using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy uploaded_documents_delete_own_unreferenced on public.uploaded_documents for delete to authenticated
using (
  owner_id = (select auth.uid())
  and not exists (
    select 1 from public.applications a
    where a.cv_document_id = uploaded_documents.id
      and a.current_stage <> 'withdrawn'
  )
);

create policy applications_select_authorised on public.applications for select to authenticated
using (candidate_id = (select auth.uid()) or private.can_view_application(id));
create policy applications_insert_candidate on public.applications for insert to authenticated
with check (
  candidate_id = (select auth.uid())
  and current_stage = 'submitted'
  and exists (select 1 from public.uploaded_documents d where d.id = cv_document_id and d.owner_id = (select auth.uid()))
  and exists (
    select 1 from public.jobs j
    where j.id = job_id
      and j.status = 'published'
      and j.moderation_status = 'approved'
      and (j.closes_at is null or j.closes_at > now())
  )
);

create policy application_history_select_authorised on public.application_status_history for select to authenticated
using (private.can_view_application(application_id));

create policy employer_notes_select_owner on public.employer_notes for select to authenticated
using (
  private.is_company_owner(company_id)
  and exists (
    select 1 from public.applications a
    join public.jobs j on j.id = a.job_id
    where a.id = employer_notes.application_id
      and j.company_id = employer_notes.company_id
  )
);
create policy employer_notes_insert_owner on public.employer_notes for insert to authenticated
with check (
  author_id = (select auth.uid())
  and private.is_company_owner(company_id)
  and exists (
    select 1 from public.applications a
    join public.jobs j on j.id = a.job_id
    where a.id = employer_notes.application_id
      and j.company_id = employer_notes.company_id
  )
);
create policy employer_notes_update_owner on public.employer_notes for update to authenticated
using (
  author_id = (select auth.uid())
  and private.is_company_owner(company_id)
  and exists (
    select 1 from public.applications a
    join public.jobs j on j.id = a.job_id
    where a.id = employer_notes.application_id
      and j.company_id = employer_notes.company_id
  )
)
with check (
  author_id = (select auth.uid())
  and private.is_company_owner(company_id)
  and exists (
    select 1 from public.applications a
    join public.jobs j on j.id = a.job_id
    where a.id = employer_notes.application_id
      and j.company_id = employer_notes.company_id
  )
);
create policy employer_notes_delete_owner on public.employer_notes for delete to authenticated
using (
  author_id = (select auth.uid())
  and private.is_company_owner(company_id)
  and exists (
    select 1 from public.applications a
    join public.jobs j on j.id = a.job_id
    where a.id = employer_notes.application_id
      and j.company_id = employer_notes.company_id
  )
);

create policy conversations_select_participant on public.conversations for select to authenticated
using (private.is_conversation_participant(id));
create policy conversation_participants_select_participant on public.conversation_participants for select to authenticated
using (private.is_conversation_participant(conversation_id));
create policy conversation_participants_update_self on public.conversation_participants for update to authenticated
using (user_id = (select auth.uid()) and private.is_conversation_participant(conversation_id))
with check (user_id = (select auth.uid()) and private.is_conversation_participant(conversation_id));
create policy messages_select_participant on public.messages for select to authenticated
using (private.is_conversation_participant(conversation_id));
create policy messages_insert_participant on public.messages for insert to authenticated
with check (sender_id = (select auth.uid()) and private.is_conversation_participant(conversation_id));

create policy notifications_select_own on public.notifications for select to authenticated
using (user_id = (select auth.uid()));
create policy notifications_update_own on public.notifications for update to authenticated
using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy reports_select_own on public.reports for select to authenticated
using (reporter_id = (select auth.uid()));
create policy reports_insert_own on public.reports for insert to authenticated
with check (reporter_id = (select auth.uid()) and status = 'open');

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('candidate-cvs', 'candidate-cvs', false, 5242880, array['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']),
  ('company-assets', 'company-assets', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy candidate_cvs_insert_own on storage.objects for insert to authenticated
with check (bucket_id = 'candidate-cvs' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy candidate_cvs_select_authorised on storage.objects for select to authenticated
using (
  bucket_id = 'candidate-cvs' and (
    owner_id = (select auth.uid())::text or exists (
      select 1 from public.uploaded_documents d
      join public.applications a on a.cv_document_id = d.id
      join public.jobs j on j.id = a.job_id
      where d.storage_path = name and a.current_stage <> 'withdrawn' and private.is_company_owner(j.company_id)
    )
  )
);
create policy candidate_cvs_delete_own on storage.objects for delete to authenticated
using (
  bucket_id = 'candidate-cvs'
  and owner_id = (select auth.uid())::text
  and not exists (
    select 1
    from public.uploaded_documents d
    join public.applications a on a.cv_document_id = d.id
    where d.storage_path = name and a.current_stage <> 'withdrawn'
  )
);
create policy company_assets_insert_owner on storage.objects for insert to authenticated
with check (bucket_id = 'company-assets' and private.is_company_owner(((storage.foldername(name))[1])::uuid));
create policy company_assets_update_owner on storage.objects for update to authenticated
using (bucket_id = 'company-assets' and private.is_company_owner(((storage.foldername(name))[1])::uuid))
with check (bucket_id = 'company-assets' and private.is_company_owner(((storage.foldername(name))[1])::uuid));
create policy company_assets_delete_owner on storage.objects for delete to authenticated
using (bucket_id = 'company-assets' and private.is_company_owner(((storage.foldername(name))[1])::uuid));

commit;
