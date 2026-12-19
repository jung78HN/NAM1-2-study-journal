begin;

create table if not exists public.study_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 80),
  category text not null check (category in ('HTML', 'CSS', 'JavaScript', 'React', '기타')),
  content text not null check (char_length(btrim(content)) between 1 and 2000),
  created_at timestamptz not null default now()
);

create index if not exists study_entries_owner_date
  on public.study_entries (user_id, created_at desc);

alter table public.study_entries enable row level security;
revoke all on table public.study_entries from public, anon, authenticated;
grant select, insert, update, delete on table public.study_entries to authenticated;

drop policy if exists study_entries_select_own on public.study_entries;
create policy study_entries_select_own on public.study_entries for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists study_entries_insert_own on public.study_entries;
create policy study_entries_insert_own on public.study_entries for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists study_entries_update_own on public.study_entries;
create policy study_entries_update_own on public.study_entries for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists study_entries_delete_own on public.study_entries;
create policy study_entries_delete_own on public.study_entries for delete to authenticated
  using ((select auth.uid()) = user_id);

commit;
