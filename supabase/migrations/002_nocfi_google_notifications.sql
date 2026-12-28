-- Google connection metadata and in-app notifications.
create table if not exists public.google_connections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  google_email text,
  spreadsheet_id text,
  refresh_token_encrypted text,
  is_connected boolean not null default false,
  last_synced_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.notification_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  message text not null,
  type text not null default 'info',
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists notification_logs_user_idx
  on public.notification_logs(user_id, created_at desc);

-- No client policies on google_connections: only the server (service role) may read tokens.
alter table public.google_connections enable row level security;
alter table public.notification_logs enable row level security;

drop policy if exists "Users read own notifications" on public.notification_logs;
create policy "Users read own notifications"
on public.notification_logs for select
to authenticated
using (auth.uid() = user_id);
