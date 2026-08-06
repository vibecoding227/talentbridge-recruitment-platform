begin;

alter table public.companies
  add constraint companies_one_created_company_per_employer unique (created_by);

create function private.attach_company_owner()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
begin
  insert into public.company_members(company_id, user_id, member_role)
  values (new.id, new.created_by, 'owner');
  return new;
end;
$$;
revoke all on function private.attach_company_owner() from public, anon, authenticated;

create trigger companies_attach_owner
after insert on public.companies
for each row execute function private.attach_company_owner();

create function public.save_employer_job(
  p_job_id uuid,
  p_company_id uuid,
  p_job jsonb,
  p_skills jsonb
)
returns uuid
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
declare
  saved_id uuid;
begin
  if not private.is_company_owner(p_company_id) then
    raise exception 'Not authorised for this company';
  end if;

  if p_job_id is null then
    insert into public.jobs (
      company_id, created_by, slug, title, summary, description,
      responsibilities, requirements, city, country_code, work_mode,
      employment_type, experience_level, industry, salary_min, salary_max,
      salary_currency, salary_visible, screening_questions
    ) values (
      p_company_id, (select auth.uid()), p_job ->> 'slug', p_job ->> 'title',
      p_job ->> 'summary', p_job ->> 'description',
      coalesce(array(select jsonb_array_elements_text(p_job -> 'responsibilities')), '{}'),
      coalesce(array(select jsonb_array_elements_text(p_job -> 'requirements')), '{}'),
      nullif(p_job ->> 'city', ''), nullif(p_job ->> 'country_code', ''),
      (p_job ->> 'work_mode')::public.work_mode,
      (p_job ->> 'employment_type')::public.employment_type,
      (p_job ->> 'experience_level')::public.experience_level,
      p_job ->> 'industry', nullif(p_job ->> 'salary_min', '')::integer,
      nullif(p_job ->> 'salary_max', '')::integer,
      nullif(p_job ->> 'salary_currency', '')::char(3),
      coalesce((p_job ->> 'salary_visible')::boolean, true),
      coalesce(p_job -> 'screening_questions', '[]'::jsonb)
    ) returning id into saved_id;
  else
    update public.jobs set
      slug = p_job ->> 'slug',
      title = p_job ->> 'title',
      summary = p_job ->> 'summary',
      description = p_job ->> 'description',
      responsibilities = coalesce(array(select jsonb_array_elements_text(p_job -> 'responsibilities')), '{}'),
      requirements = coalesce(array(select jsonb_array_elements_text(p_job -> 'requirements')), '{}'),
      city = nullif(p_job ->> 'city', ''),
      country_code = nullif(p_job ->> 'country_code', ''),
      work_mode = (p_job ->> 'work_mode')::public.work_mode,
      employment_type = (p_job ->> 'employment_type')::public.employment_type,
      experience_level = (p_job ->> 'experience_level')::public.experience_level,
      industry = p_job ->> 'industry',
      salary_min = nullif(p_job ->> 'salary_min', '')::integer,
      salary_max = nullif(p_job ->> 'salary_max', '')::integer,
      salary_currency = nullif(p_job ->> 'salary_currency', '')::char(3),
      salary_visible = coalesce((p_job ->> 'salary_visible')::boolean, true),
      screening_questions = coalesce(p_job -> 'screening_questions', '[]'::jsonb),
      moderation_status = case when status = 'published' then 'pending_review' else moderation_status end
    where id = p_job_id and company_id = p_company_id
    returning id into saved_id;

    if saved_id is null then
      raise exception 'Job not found or not authorised';
    end if;
    delete from public.job_skills where job_id = saved_id;
  end if;

  insert into public.job_skills(job_id, skill_id, requirement_type, minimum_proficiency)
  select
    saved_id,
    (item ->> 'skill_id')::uuid,
    coalesce((item ->> 'requirement_type')::public.skill_requirement, 'required'),
    nullif(item ->> 'minimum_proficiency', '')::public.proficiency_level
  from jsonb_array_elements(coalesce(p_skills, '[]'::jsonb)) item;

  return saved_id;
end;
$$;
revoke all on function public.save_employer_job(uuid, uuid, jsonb, jsonb) from public, anon;
grant execute on function public.save_employer_job(uuid, uuid, jsonb, jsonb) to authenticated;

create function public.change_job_status(p_job_id uuid, p_status public.job_status)
returns void
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
declare
  current_job public.jobs%rowtype;
begin
  select * into current_job from public.jobs where id = p_job_id for update;
  if current_job.id is null or not private.is_company_owner(current_job.company_id) then
    raise exception 'Job not found or not authorised';
  end if;
  if not (
    (current_job.status = 'draft' and p_status in ('published', 'closed')) or
    (current_job.status = 'published' and p_status in ('paused', 'closed')) or
    (current_job.status = 'paused' and p_status in ('published', 'closed')) or
    current_job.status = p_status
  ) then
    raise exception 'Invalid job status transition';
  end if;

  update public.jobs set
    status = p_status,
    moderation_status = case when p_status = 'published' then 'pending_review' else moderation_status end,
    published_at = case when p_status = 'published' then coalesce(published_at, now()) else published_at end
  where id = p_job_id;
end;
$$;
revoke all on function public.change_job_status(uuid, public.job_status) from public, anon;
grant execute on function public.change_job_status(uuid, public.job_status) to authenticated;

commit;
