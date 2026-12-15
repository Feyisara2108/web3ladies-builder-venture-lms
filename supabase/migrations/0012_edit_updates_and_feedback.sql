-- Students can edit/delete their own progress updates; mentors can
-- edit/delete their own feedback.

alter table public.progress_updates add column if not exists updated_at timestamptz;
alter table public.mentor_comments add column if not exists updated_at timestamptz;

-- Deleting an update keeps the mentor feedback on it (it becomes general
-- project feedback) instead of deleting it too.
alter table public.mentor_comments
  drop constraint if exists mentor_comments_progress_update_id_fkey;
alter table public.mentor_comments
  add constraint mentor_comments_progress_update_id_fkey
  foreign key (progress_update_id) references public.progress_updates (id) on delete set null;

-- progress_updates: students update/delete their own.
drop policy if exists "progress_update_self" on public.progress_updates;
create policy "progress_update_self" on public.progress_updates
  for update using (student_id = auth.uid())
  with check (student_id = auth.uid());

drop policy if exists "progress_delete_self" on public.progress_updates;
create policy "progress_delete_self" on public.progress_updates
  for delete using (student_id = auth.uid());

-- mentor_comments: mentors update/delete their own.
drop policy if exists "comments_update_own" on public.mentor_comments;
create policy "comments_update_own" on public.mentor_comments
  for update using (mentor_id = auth.uid() and public.current_user_role() in ('mentor', 'admin'))
  with check (mentor_id = auth.uid() and public.current_user_role() in ('mentor', 'admin'));

drop policy if exists "comments_delete_own" on public.mentor_comments;
create policy "comments_delete_own" on public.mentor_comments
  for delete using (mentor_id = auth.uid() and public.current_user_role() in ('mentor', 'admin'));

-- Editing may change the text, never who or what it belongs to.
create or replace function public.protect_progress_update_owner()
returns trigger
language plpgsql
as $$
begin
  if public.current_user_role() <> 'admin' and (
    new.student_id is distinct from old.student_id
    or new.project_id is distinct from old.project_id
    or new.created_at is distinct from old.created_at
  ) then
    raise exception 'You can only edit the text of your update';
  end if;
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists protect_progress_update_owner on public.progress_updates;
create trigger protect_progress_update_owner
  before update on public.progress_updates
  for each row execute function public.protect_progress_update_owner();

create or replace function public.protect_mentor_comment_owner()
returns trigger
language plpgsql
as $$
begin
  -- progress_update_id may be cleared by the on-delete-set-null above.
  if public.current_user_role() <> 'admin' and (
    new.mentor_id is distinct from old.mentor_id
    or new.student_id is distinct from old.student_id
    or new.project_id is distinct from old.project_id
    or new.created_at is distinct from old.created_at
    or (new.progress_update_id is not null
        and new.progress_update_id is distinct from old.progress_update_id)
  ) then
    raise exception 'You can only edit the text of your feedback';
  end if;
  if new.comment is distinct from old.comment or new.rating is distinct from old.rating then
    new.updated_at := now();
  end if;
  return new;
end;
$$;

drop trigger if exists protect_mentor_comment_owner on public.mentor_comments;
create trigger protect_mentor_comment_owner
  before update on public.mentor_comments
  for each row execute function public.protect_mentor_comment_owner();
