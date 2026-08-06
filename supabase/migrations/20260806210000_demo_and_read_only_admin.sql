begin;

create function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = pg_catalog, private
as $$
  select exists (
    select 1 from private.admin_users
    where user_id = (select auth.uid()) and disabled_at is null
  );
$$;
revoke all on function private.is_admin() from public, anon;
grant execute on function private.is_admin() to authenticated;

create function public.is_current_user_admin()
returns boolean
language sql
stable
security definer
set search_path = pg_catalog, private
as $$ select private.is_admin(); $$;
revoke all on function public.is_current_user_admin() from public, anon;
grant execute on function public.is_current_user_admin() to authenticated;

create policy profiles_admin_read on public.profiles for select to authenticated using (private.is_admin());
create policy companies_admin_read on public.companies for select to authenticated using (private.is_admin());
create policy jobs_admin_read on public.jobs for select to authenticated using (private.is_admin());
create policy applications_admin_read on public.applications for select to authenticated using (private.is_admin());
create policy application_history_admin_read on public.application_status_history for select to authenticated using (private.is_admin());
create policy reports_admin_read on public.reports for select to authenticated using (private.is_admin());

create function public.provision_demo_accounts(
  p_candidate_id uuid,
  p_employer_id uuid,
  p_admin_id uuid
)
returns void
language plpgsql
security invoker
set search_path = pg_catalog, public, private
as $$
declare
  demo_company_id uuid;
  demo_job_id uuid;
  typescript_skill_id uuid;
begin
  update public.profiles set is_demo = true where user_id in (p_candidate_id, p_employer_id, p_admin_id);
  update public.profiles set full_name = 'Sofia Martin', onboarding_completed = true, city = 'Luxembourg', country_code = 'LU' where user_id = p_candidate_id;
  update public.candidate_profiles set
    headline = 'Product-minded frontend engineer',
    professional_summary = 'Frontend engineer focused on reliable, accessible product experiences for European teams.',
    preferred_roles = array['Frontend Engineer', 'Product Engineer'],
    work_mode_preferences = array['remote', 'hybrid']::public.work_mode[],
    employment_preferences = array['full_time']::public.employment_type[],
    preferred_locations = array['Luxembourg', 'Remote Europe'],
    languages = '[{"name":"English","proficiency":"professional"},{"name":"French","proficiency":"conversational"}]'::jsonb
  where user_id = p_candidate_id;
  update public.profiles set full_name = 'Lukas Weber', onboarding_completed = true, city = 'Berlin', country_code = 'DE' where user_id = p_employer_id;
  update public.employer_profiles set job_title = 'Talent Lead' where user_id = p_employer_id;
  update public.profiles set full_name = 'Admin Demonstration', onboarding_completed = true where user_id = p_admin_id;
  insert into private.admin_users(user_id, is_demo) values (p_admin_id, true)
  on conflict (user_id) do update set is_demo = true, disabled_at = null;

  select id into demo_company_id from public.companies where created_by = p_employer_id order by created_at limit 1;
  if demo_company_id is null then
    insert into public.companies(created_by, name, slug, tagline, description, industry, company_size, city, country_code, is_public)
    values (p_employer_id, 'Aurora Works', 'aurora-works-' || left(p_employer_id::text, 6), 'Practical software for resilient European teams.', 'Aurora Works is a fictional demonstration company used to explore TalentBridge employer workflows safely.', 'Software', '51-200', 'Berlin', 'DE', true)
    returning id into demo_company_id;
  end if;

  select id into demo_job_id from public.jobs where created_by = p_employer_id order by created_at limit 1;
  if demo_job_id is null then
    insert into public.jobs(company_id, created_by, slug, title, summary, description, responsibilities, requirements, city, country_code, work_mode, employment_type, experience_level, industry, salary_min, salary_max, salary_currency, status, moderation_status, published_at)
    values (demo_company_id, p_employer_id, 'demo-product-engineer-' || left(p_employer_id::text, 6), 'Demo Product Engineer', 'Build dependable product experiences for distributed teams across Europe.', 'This fictional role gives portfolio visitors a safe way to explore job discovery, applications and employer workflows without representing a real vacancy or company.', array['Build accessible product features', 'Collaborate with design and engineering'], array['Strong TypeScript fundamentals', 'Commercial React experience'], 'Berlin', 'DE', 'hybrid', 'full_time', 'mid', 'Software', 65000, 82000, 'EUR', 'published', 'approved', now())
    returning id into demo_job_id;
  end if;
  select id into typescript_skill_id from public.skills where slug = 'typescript';
  if typescript_skill_id is not null then
    insert into public.job_skills(job_id, skill_id, requirement_type, minimum_proficiency)
    values (demo_job_id, typescript_skill_id, 'required', 'intermediate')
    on conflict (job_id, skill_id) do nothing;
    insert into public.candidate_skills(candidate_id, skill_id, proficiency, years_experience)
    values (p_candidate_id, typescript_skill_id, 'advanced', 4)
    on conflict (candidate_id, skill_id) do update set proficiency = excluded.proficiency, years_experience = excluded.years_experience;
  end if;
end;
$$;
revoke all on function public.provision_demo_accounts(uuid, uuid, uuid) from public, anon, authenticated;
grant execute on function public.provision_demo_accounts(uuid, uuid, uuid) to service_role;

create function public.reset_demo_data(p_user_id uuid)
returns void
language plpgsql
security invoker
set search_path = pg_catalog, public, private
as $$
declare
  current_role public.account_role;
  demo_user boolean;
  demo_company_id uuid;
  demo_job_id uuid;
  typescript_skill_id uuid;
  canonical_job_slug text := 'demo-product-engineer-' || left(p_user_id::text, 6);
begin
  select account_role, is_demo into current_role, demo_user
  from public.profiles where user_id = p_user_id;
  if p_user_id is null or not coalesce(demo_user, false) then
    raise exception 'Demo account required';
  end if;

  delete from public.notifications where user_id = p_user_id;
  delete from public.employer_notes where author_id = p_user_id;
  delete from public.messages where sender_id = p_user_id;

  if current_role = 'candidate' then
    delete from public.notifications n
    where n.resource_type = 'application'
      and exists (
        select 1 from public.applications a
        where a.id = n.resource_id and a.candidate_id = p_user_id
      );
    delete from public.applications where candidate_id = p_user_id;
    delete from public.saved_jobs where candidate_id = p_user_id;
    delete from public.uploaded_documents where owner_id = p_user_id;
    delete from public.work_experiences where candidate_id = p_user_id;
    delete from public.education_records where candidate_id = p_user_id;
    delete from public.candidate_skills where candidate_id = p_user_id;
    update public.profiles set full_name = 'Sofia Martin', phone = null, city = 'Luxembourg', country_code = 'LU', onboarding_completed = true where user_id = p_user_id;
    update public.candidate_profiles set headline = 'Product-minded frontend engineer', professional_summary = 'Frontend engineer focused on reliable, accessible product experiences for European teams.', preferred_roles = array['Frontend Engineer', 'Product Engineer'], work_mode_preferences = array['remote', 'hybrid']::public.work_mode[], employment_preferences = array['full_time']::public.employment_type[], preferred_locations = array['Luxembourg', 'Remote Europe'], salary_expectation_min = 60000, salary_currency = 'EUR', languages = '[{"name":"English","proficiency":"professional"},{"name":"French","proficiency":"conversational"}]'::jsonb where user_id = p_user_id;
    select id into typescript_skill_id from public.skills where slug = 'typescript';
    if typescript_skill_id is not null then
      insert into public.candidate_skills(candidate_id, skill_id, proficiency, years_experience)
      values (p_user_id, typescript_skill_id, 'advanced', 4);
    end if;
  elsif current_role = 'employer' then
    select company_id into demo_company_id
    from public.company_members
    where user_id = p_user_id and member_role = 'owner'
    order by created_at limit 1;
    if demo_company_id is not null then
      delete from public.notifications n
      where n.resource_type = 'application'
        and exists (
          select 1
          from public.applications a
          join public.jobs j on j.id = a.job_id
          join public.profiles p on p.user_id = a.candidate_id
          where n.resource_id = a.id
            and j.company_id = demo_company_id
            and p.is_demo
        );
      delete from public.applications a
      using public.jobs j, public.profiles p
      where a.job_id = j.id
        and a.candidate_id = p.user_id
        and j.company_id = demo_company_id
        and p.is_demo;
      delete from public.saved_jobs s
      using public.jobs j, public.profiles p
      where s.job_id = j.id
        and s.candidate_id = p.user_id
        and j.company_id = demo_company_id
        and p.is_demo;
      delete from public.notifications n
      where n.resource_type = 'job'
        and exists (
          select 1 from public.jobs j
          where j.id = n.resource_id
            and j.company_id = demo_company_id
            and j.slug <> canonical_job_slug
            and not exists (select 1 from public.applications a where a.job_id = j.id)
            and not exists (select 1 from public.saved_jobs s where s.job_id = j.id)
        );
      delete from public.jobs j
      where j.company_id = demo_company_id
        and j.slug <> canonical_job_slug
        and not exists (select 1 from public.applications a where a.job_id = j.id)
        and not exists (select 1 from public.saved_jobs s where s.job_id = j.id);
      update public.jobs
      set status = 'closed'
      where company_id = demo_company_id and slug <> canonical_job_slug;
      update public.companies set name = 'Aurora Works', tagline = 'Practical software for resilient European teams.', description = 'Aurora Works is a fictional demonstration company used to explore TalentBridge employer workflows safely.', industry = 'Software', company_size = '51-200', city = 'Berlin', country_code = 'DE', is_public = true where id = demo_company_id;
      select id into demo_job_id from public.jobs
      where company_id = demo_company_id and slug = canonical_job_slug;
      if demo_job_id is null then
        insert into public.jobs(company_id, created_by, slug, title, summary, description, responsibilities, requirements, city, country_code, work_mode, employment_type, experience_level, industry, salary_min, salary_max, salary_currency, status, moderation_status, published_at)
        values (demo_company_id, p_user_id, canonical_job_slug, 'Demo Product Engineer', 'Build dependable product experiences for distributed teams across Europe.', 'This fictional role gives portfolio visitors a safe way to explore job discovery, applications and employer workflows without representing a real vacancy or company.', array['Build accessible product features', 'Collaborate with design and engineering'], array['Strong TypeScript fundamentals', 'Commercial React experience'], 'Berlin', 'DE', 'hybrid', 'full_time', 'mid', 'Software', 65000, 82000, 'EUR', 'published', 'approved', now())
        returning id into demo_job_id;
      else
        update public.jobs set title = 'Demo Product Engineer', summary = 'Build dependable product experiences for distributed teams across Europe.', description = 'This fictional role gives portfolio visitors a safe way to explore job discovery, applications and employer workflows without representing a real vacancy or company.', responsibilities = array['Build accessible product features', 'Collaborate with design and engineering'], requirements = array['Strong TypeScript fundamentals', 'Commercial React experience'], city = 'Berlin', country_code = 'DE', work_mode = 'hybrid', employment_type = 'full_time', experience_level = 'mid', industry = 'Software', salary_min = 65000, salary_max = 82000, salary_currency = 'EUR', status = 'published', moderation_status = 'approved', published_at = coalesce(published_at, now()) where id = demo_job_id;
        delete from public.job_skills where job_id = demo_job_id;
      end if;
      select id into typescript_skill_id from public.skills where slug = 'typescript';
      if typescript_skill_id is not null then insert into public.job_skills(job_id, skill_id, requirement_type, minimum_proficiency) values (demo_job_id, typescript_skill_id, 'required', 'intermediate'); end if;
    end if;
  end if;
end;
$$;
revoke all on function public.reset_demo_data(uuid) from public, anon, authenticated;
grant execute on function public.reset_demo_data(uuid) to service_role;

commit;
