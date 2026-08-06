begin;

create function private.bootstrap_application()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  employer_user_id uuid;
  conversation_id uuid;
  job_title text;
  job_company_id uuid;
begin
  select j.title, j.company_id into job_title, job_company_id
  from public.jobs j where j.id = new.job_id;
  select cm.user_id into employer_user_id
  from public.company_members cm
  where cm.company_id = job_company_id and cm.member_role = 'owner'
  order by cm.created_at limit 1;

  insert into public.application_status_history(application_id, from_stage, to_stage, changed_by)
  values (new.id, null, 'submitted', new.candidate_id);

  insert into public.notifications(user_id, notification_type, title, body, resource_type, resource_id)
  values
    (new.candidate_id, 'application_submitted', 'Application submitted', 'Your application for ' || job_title || ' was submitted.', 'application', new.id),
    (employer_user_id, 'new_application', 'New application', 'A candidate applied for ' || job_title || '.', 'application', new.id);

  insert into public.conversations(application_id, company_id)
  values (new.id, job_company_id) returning id into conversation_id;
  insert into public.conversation_participants(conversation_id, user_id)
  values (conversation_id, new.candidate_id), (conversation_id, employer_user_id);
  return new;
end;
$$;
revoke all on function private.bootstrap_application() from public, anon, authenticated;

create trigger applications_bootstrap
after insert on public.applications
for each row execute function private.bootstrap_application();

create function public.submit_application(
  p_job_id uuid,
  p_cv_document_id uuid,
  p_cover_message text,
  p_screening_answers jsonb,
  p_shared_profile_snapshot jsonb,
  p_snapshot_schema_version smallint,
  p_privacy_notice_version text,
  p_privacy_acknowledged_at timestamptz
)
returns uuid
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
declare
  application_id uuid;
begin
  insert into public.applications(
    job_id, candidate_id, cv_document_id, cover_message, screening_answers,
    shared_profile_snapshot, snapshot_schema_version, privacy_notice_version,
    privacy_acknowledged_at
  ) values (
    p_job_id, (select auth.uid()), p_cv_document_id, p_cover_message,
    p_screening_answers, p_shared_profile_snapshot, p_snapshot_schema_version,
    p_privacy_notice_version, p_privacy_acknowledged_at
  ) returning id into application_id;
  return application_id;
end;
$$;
revoke all on function public.submit_application(uuid, uuid, text, jsonb, jsonb, smallint, text, timestamptz) from public, anon;
grant execute on function public.submit_application(uuid, uuid, text, jsonb, jsonb, smallint, text, timestamptz) to authenticated;

create function private.is_valid_employer_transition(
  from_stage public.application_stage,
  to_stage public.application_stage
)
returns boolean
language sql
immutable
set search_path = pg_catalog
as $$
  select case from_stage
    when 'submitted' then to_stage in ('reviewing', 'shortlisted', 'rejected')
    when 'reviewing' then to_stage in ('shortlisted', 'interview', 'rejected')
    when 'shortlisted' then to_stage in ('interview', 'rejected')
    when 'interview' then to_stage in ('offer', 'rejected')
    when 'offer' then to_stage in ('hired', 'rejected')
    else false
  end;
$$;
revoke all on function private.is_valid_employer_transition(public.application_stage, public.application_stage) from public, anon, authenticated;

create function public.change_application_stage(
  p_application_id uuid,
  p_stage public.application_stage,
  p_note text default null
)
returns void
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  current_application public.applications%rowtype;
begin
  if (select auth.uid()) is null then raise exception 'Authentication required'; end if;
  select * into current_application from public.applications where id = p_application_id for update;
  if current_application.id is null or not private.can_view_application(p_application_id) then
    raise exception 'Application not found or not authorised';
  end if;
  if current_application.candidate_id = (select auth.uid()) then
    raise exception 'Candidates cannot set employer stages';
  end if;
  if not private.is_valid_employer_transition(current_application.current_stage, p_stage) then
    raise exception 'Invalid application stage transition';
  end if;

  update public.applications set current_stage = p_stage where id = p_application_id;
  insert into public.application_status_history(application_id, from_stage, to_stage, changed_by, note)
  values (p_application_id, current_application.current_stage, p_stage, (select auth.uid()), nullif(btrim(p_note), ''));
  insert into public.notifications(user_id, notification_type, title, body, resource_type, resource_id)
  values (current_application.candidate_id, 'application_status_changed', 'Application status updated', 'Your application moved to ' || replace(p_stage::text, '_', ' ') || '.', 'application', p_application_id);
end;
$$;
revoke all on function public.change_application_stage(uuid, public.application_stage, text) from public, anon;
grant execute on function public.change_application_stage(uuid, public.application_stage, text) to authenticated;

create function public.withdraw_application(p_application_id uuid)
returns void
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  current_application public.applications%rowtype;
  employer_user_id uuid;
begin
  select * into current_application from public.applications where id = p_application_id for update;
  if current_application.id is null or current_application.candidate_id <> (select auth.uid()) then
    raise exception 'Application not found or not authorised';
  end if;
  if current_application.current_stage in ('hired', 'rejected', 'withdrawn') then
    raise exception 'This application can no longer be withdrawn';
  end if;
  update public.applications set current_stage = 'withdrawn', withdrawn_at = now() where id = p_application_id;
  insert into public.application_status_history(application_id, from_stage, to_stage, changed_by)
  values (p_application_id, current_application.current_stage, 'withdrawn', (select auth.uid()));
  select cm.user_id into employer_user_id
  from public.jobs j
  join public.company_members cm on cm.company_id = j.company_id and cm.member_role = 'owner'
  where j.id = current_application.job_id
  order by cm.created_at limit 1;
  insert into public.notifications(user_id, notification_type, title, body, resource_type, resource_id)
  values (employer_user_id, 'application_status_changed', 'Application withdrawn', 'A candidate withdrew an application.', 'application', p_application_id);
end;
$$;
revoke all on function public.withdraw_application(uuid) from public, anon;
grant execute on function public.withdraw_application(uuid) to authenticated;

commit;
