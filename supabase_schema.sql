-- Run this once in your Supabase project:
--   Dashboard → SQL Editor → New query → paste → Run
-- It creates the todos table, opens access for the publishable (anon) key,
-- and enables realtime so changes sync between devices live.

create table if not exists public.todos (
  id text primary key,
  sync_code text not null,
  title text not null,
  completed boolean not null default false,
  priority text not null default 'medium',
  date text not null,
  carried_over boolean not null default false,
  created_at bigint not null default 0,
  position integer not null default 0,
  updated_at timestamptz not null default now()
);

create index if not exists todos_sync_code_idx on public.todos (sync_code);

-- Row level security. NOTE: this permissive policy lets the public anon key
-- read/write any row, so your data is protected only by keeping your sync
-- code secret. Pick a code that is hard to guess.
alter table public.todos enable row level security;

drop policy if exists "public todos access" on public.todos;
create policy "public todos access" on public.todos
  for all
  to anon
  using (true)
  with check (true);

-- Enable realtime updates for the table (ignore an "already member" notice).
alter publication supabase_realtime add table public.todos;
