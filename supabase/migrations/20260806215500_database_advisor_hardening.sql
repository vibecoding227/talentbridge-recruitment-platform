begin;

-- Cover foreign keys used by deletion checks and common ownership joins.
create index application_status_history_changed_by_idx
  on public.application_status_history (changed_by);
create index applications_cv_document_idx
  on public.applications (cv_document_id);
create index companies_created_by_idx
  on public.companies (created_by);
create index conversations_company_idx
  on public.conversations (company_id);
create index employer_notes_author_idx
  on public.employer_notes (author_id);
create index employer_notes_company_idx
  on public.employer_notes (company_id);
create index jobs_created_by_idx
  on public.jobs (created_by);
create index messages_sender_idx
  on public.messages (sender_id);

-- Keep a single permissive SELECT policy per role and table. This preserves the
-- read-only administrator view while avoiding repeated policy evaluation.
drop policy profiles_select_own on public.profiles;
drop policy profiles_admin_read on public.profiles;
create policy profiles_select_authorised on public.profiles
for select to authenticated
using (
  (select auth.uid()) = user_id
  or private.can_view_candidate(user_id)
  or private.is_admin()
);

drop policy companies_select_public on public.companies;
drop policy companies_admin_read on public.companies;
create policy companies_select_public on public.companies
for select to anon
using (is_public);
create policy companies_select_authorised on public.companies
for select to authenticated
using (is_public or private.is_company_owner(id) or private.is_admin());

drop policy jobs_select_visible on public.jobs;
drop policy jobs_admin_read on public.jobs;
create policy jobs_select_public on public.jobs
for select to anon
using (
  status = 'published'
  and moderation_status = 'approved'
  and exists (
    select 1 from public.companies c
    where c.id = company_id and c.is_public
  )
);
create policy jobs_select_authorised on public.jobs
for select to authenticated
using (
  (
    status = 'published'
    and moderation_status = 'approved'
    and exists (
      select 1 from public.companies c
      where c.id = company_id and c.is_public
    )
  )
  or private.is_company_owner(company_id)
  or private.is_job_applicant(id)
  or private.is_admin()
);

drop policy applications_select_authorised on public.applications;
drop policy applications_admin_read on public.applications;
create policy applications_select_authorised on public.applications
for select to authenticated
using (
  candidate_id = (select auth.uid())
  or private.can_view_application(id)
  or private.is_admin()
);

drop policy application_history_select_authorised on public.application_status_history;
drop policy application_history_admin_read on public.application_status_history;
create policy application_history_select_authorised on public.application_status_history
for select to authenticated
using (private.can_view_application(application_id) or private.is_admin());

drop policy reports_select_own on public.reports;
drop policy reports_admin_read on public.reports;
create policy reports_select_authorised on public.reports
for select to authenticated
using (reporter_id = (select auth.uid()) or private.is_admin());

commit;
