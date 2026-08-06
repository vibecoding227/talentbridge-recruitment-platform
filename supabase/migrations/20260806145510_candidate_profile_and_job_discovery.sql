begin;

create function public.save_candidate_profile(
  profile_payload jsonb,
  experience_payload jsonb default '[]'::jsonb,
  education_payload jsonb default '[]'::jsonb,
  skill_payload jsonb default '[]'::jsonb
)
returns void
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
declare
  current_user_id uuid := (select auth.uid());
begin
  if current_user_id is null or not exists (
    select 1 from public.profiles where user_id = current_user_id and account_role = 'candidate'
  ) then
    raise exception 'Candidate access required';
  end if;

  update public.profiles
  set
    full_name = profile_payload ->> 'full_name',
    phone = nullif(profile_payload ->> 'phone', ''),
    city = nullif(profile_payload ->> 'city', ''),
    country_code = nullif(profile_payload ->> 'country_code', ''),
    onboarding_completed = coalesce((profile_payload ->> 'onboarding_completed')::boolean, false)
  where user_id = current_user_id;

  update public.candidate_profiles
  set
    headline = nullif(profile_payload ->> 'headline', ''),
    professional_summary = nullif(profile_payload ->> 'professional_summary', ''),
    preferred_roles = array(select jsonb_array_elements_text(coalesce(profile_payload -> 'preferred_roles', '[]'::jsonb))),
    work_mode_preferences = array(
      select value::public.work_mode
      from jsonb_array_elements_text(coalesce(profile_payload -> 'work_mode_preferences', '[]'::jsonb)) value
    ),
    employment_preferences = array(
      select value::public.employment_type
      from jsonb_array_elements_text(coalesce(profile_payload -> 'employment_preferences', '[]'::jsonb)) value
    ),
    preferred_locations = array(select jsonb_array_elements_text(coalesce(profile_payload -> 'preferred_locations', '[]'::jsonb))),
    salary_expectation_min = nullif(profile_payload ->> 'salary_expectation_min', '')::integer,
    salary_currency = nullif(profile_payload ->> 'salary_currency', ''),
    languages = coalesce(profile_payload -> 'languages', '[]'::jsonb)
  where user_id = current_user_id;

  delete from public.work_experiences where candidate_id = current_user_id;
  insert into public.work_experiences (
    candidate_id, employer_name, job_title, city, country_code, started_on, ended_on, is_current, description
  )
  select
    current_user_id,
    item.employer_name,
    item.job_title,
    nullif(item.city, ''),
    nullif(item.country_code, ''),
    item.started_on,
    item.ended_on,
    coalesce(item.is_current, false),
    nullif(item.description, '')
  from jsonb_to_recordset(coalesce(experience_payload, '[]'::jsonb)) as item(
    employer_name text,
    job_title text,
    city text,
    country_code text,
    started_on date,
    ended_on date,
    is_current boolean,
    description text
  );

  delete from public.education_records where candidate_id = current_user_id;
  insert into public.education_records (
    candidate_id, institution, qualification, field_of_study, started_on, ended_on, description
  )
  select
    current_user_id,
    item.institution,
    item.qualification,
    nullif(item.field_of_study, ''),
    item.started_on,
    item.ended_on,
    nullif(item.description, '')
  from jsonb_to_recordset(coalesce(education_payload, '[]'::jsonb)) as item(
    institution text,
    qualification text,
    field_of_study text,
    started_on date,
    ended_on date,
    description text
  );

  delete from public.candidate_skills where candidate_id = current_user_id;
  insert into public.candidate_skills (candidate_id, skill_id, proficiency, years_experience)
  select
    current_user_id,
    (item ->> 'skill_id')::uuid,
    coalesce((item ->> 'proficiency')::public.proficiency_level, 'intermediate'),
    nullif(item ->> 'years_experience', '')::numeric
  from jsonb_array_elements(coalesce(skill_payload, '[]'::jsonb)) item;
end;
$$;

revoke all on function public.save_candidate_profile(jsonb, jsonb, jsonb, jsonb) from public, anon;
grant execute on function public.save_candidate_profile(jsonb, jsonb, jsonb, jsonb) to authenticated;

create function public.search_jobs(
  p_query text default null,
  p_location text default null,
  p_work_modes public.work_mode[] default null,
  p_employment_types public.employment_type[] default null,
  p_salary_min integer default null,
  p_currency char(3) default null,
  p_experience_levels public.experience_level[] default null,
  p_industries text[] default null,
  p_skill_slugs text[] default null,
  p_posted_within_days integer default null,
  p_company_slug text default null,
  p_sort text default 'newest',
  p_page integer default 1,
  p_page_size integer default 12
)
returns table (
  id uuid,
  slug text,
  title text,
  summary text,
  city text,
  country_code text,
  work_mode public.work_mode,
  employment_type public.employment_type,
  experience_level public.experience_level,
  industry text,
  salary_min integer,
  salary_max integer,
  salary_currency char(3),
  salary_visible boolean,
  published_at timestamptz,
  company_id uuid,
  company_name text,
  company_slug text,
  company_logo_path text,
  rank real,
  total_count bigint
)
language sql
stable
security invoker
set search_path = pg_catalog, public
as $$
  with filtered as (
    select
      j.id,
      j.slug,
      j.title,
      j.summary,
      j.city,
      j.country_code,
      j.work_mode,
      j.employment_type,
      j.experience_level,
      j.industry,
      j.salary_min,
      j.salary_max,
      j.salary_currency,
      j.salary_visible,
      j.published_at,
      c.id as company_id,
      c.name as company_name,
      c.slug as company_slug,
      c.logo_path as company_logo_path,
      case
        when nullif(btrim(p_query), '') is null then 0::real
        else ts_rank(j.search_document, websearch_to_tsquery('simple', p_query))
      end as rank
    from public.jobs j
    join public.companies c on c.id = j.company_id
    where
      j.status = 'published'
      and j.moderation_status = 'approved'
      and (j.closes_at is null or j.closes_at > now())
      and c.is_public
      and (
        nullif(btrim(p_query), '') is null
        or j.search_document @@ websearch_to_tsquery('simple', p_query)
        or c.name ilike '%' || p_query || '%'
      )
      and (nullif(btrim(p_location), '') is null or concat_ws(' ', j.city, j.country_code) ilike '%' || p_location || '%')
      and (p_work_modes is null or j.work_mode = any(p_work_modes))
      and (p_employment_types is null or j.employment_type = any(p_employment_types))
      and (p_salary_min is null or (j.salary_visible and j.salary_max >= p_salary_min))
      and (p_currency is null or j.salary_currency = p_currency)
      and (p_experience_levels is null or j.experience_level = any(p_experience_levels))
      and (p_industries is null or j.industry = any(p_industries))
      and (p_posted_within_days is null or j.published_at >= now() - make_interval(days => p_posted_within_days))
      and (p_company_slug is null or c.slug = p_company_slug)
      and (
        p_skill_slugs is null
        or not exists (
          select 1
          from unnest(p_skill_slugs) requested_slug
          where not exists (
            select 1
            from public.job_skills js
            join public.skills s on s.id = js.skill_id
            where js.job_id = j.id and s.slug = requested_slug
          )
        )
      )
  )
  select filtered.*, count(*) over() as total_count
  from filtered
  order by
    case when p_sort = 'relevance' then rank end desc,
    case when p_sort = 'salary' then salary_max end desc nulls last,
    published_at desc,
    id
  limit least(greatest(p_page_size, 1), 50)
  offset (greatest(p_page, 1) - 1) * least(greatest(p_page_size, 1), 50);
$$;

revoke all on function public.search_jobs(text, text, public.work_mode[], public.employment_type[], integer, char, public.experience_level[], text[], text[], integer, text, text, integer, integer) from public;
grant execute on function public.search_jobs(text, text, public.work_mode[], public.employment_type[], integer, char, public.experience_level[], text[], text[], integer, text, text, integer, integer) to anon, authenticated;

commit;
