begin;

create function private.is_job_applicant(target_job_id uuid)
returns boolean
language sql
stable
security definer
set search_path = pg_catalog, public
as $$
  select exists (
    select 1 from public.applications
    where job_id = target_job_id and candidate_id = (select auth.uid())
  );
$$;
revoke all on function private.is_job_applicant(uuid) from public, anon;
grant execute on function private.is_job_applicant(uuid) to authenticated;

drop policy jobs_select_visible on public.jobs;
create policy jobs_select_visible on public.jobs for select to anon, authenticated
using (
  (status = 'published' and moderation_status = 'approved' and exists (select 1 from public.companies c where c.id = company_id and c.is_public))
  or private.is_company_owner(company_id)
  or private.is_job_applicant(id)
);

create function private.notify_saved_job()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare job_title text;
begin
  select title into job_title from public.jobs where id = new.job_id;
  insert into public.notifications(user_id, notification_type, title, body, resource_type, resource_id)
  values (new.candidate_id, 'job_saved', 'Job saved', job_title || ' was added to your saved jobs.', 'job', new.job_id);
  return new;
end;
$$;
revoke all on function private.notify_saved_job() from public, anon, authenticated;
create trigger saved_jobs_notify after insert on public.saved_jobs
for each row execute function private.notify_saved_job();

create function private.after_message_insert()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare recipient_id uuid;
begin
  update public.conversations set updated_at = now() where id = new.conversation_id;
  select cp.user_id into recipient_id
  from public.conversation_participants cp
  where cp.conversation_id = new.conversation_id and cp.user_id <> new.sender_id
  order by cp.joined_at limit 1;
  if recipient_id is not null then
    insert into public.notifications(user_id, notification_type, title, body, resource_type, resource_id)
    values (recipient_id, 'new_message', 'New message', left(new.body, 180), 'conversation', new.conversation_id);
  end if;
  return new;
end;
$$;
revoke all on function private.after_message_insert() from public, anon, authenticated;
create trigger messages_notify after insert on public.messages
for each row execute function private.after_message_insert();

create function public.get_unread_message_count()
returns bigint
language sql
stable
security invoker
set search_path = pg_catalog, public
as $$
  select count(*)
  from public.conversation_participants cp
  join public.messages m on m.conversation_id = cp.conversation_id
  where cp.user_id = (select auth.uid())
    and m.sender_id <> (select auth.uid())
    and m.created_at > coalesce(cp.last_read_at, '-infinity'::timestamptz);
$$;
revoke all on function public.get_unread_message_count() from public, anon;
grant execute on function public.get_unread_message_count() to authenticated;

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'messages'
  ) then alter publication supabase_realtime add table public.messages; end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'notifications'
  ) then alter publication supabase_realtime add table public.notifications; end if;
end $$;

commit;
