
create extension if not exists pgcrypto;

-- USER PROFILES
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  currency text not null default 'NGN',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- FINANCIAL ACCOUNTS
create table if not exists public.accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  type text not null default 'cash'
    check (type in ('cash', 'bank', 'savings', 'wallet', 'other')),
  opening_balance numeric(15,2) not null default 0,
  currency text not null default 'NGN',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

-- TRANSACTION CATEGORIES
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  name text not null,
  type text not null check (type in ('income', 'expense')),
  icon text,
  color text,
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

-- TRANSACTIONS
create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  account_id uuid not null references public.accounts(id),
  category_id uuid not null references public.categories(id),
  title text not null,
  amount numeric(15,2) not null check (amount > 0),
  type text not null check (type in ('income', 'expense')),
  transaction_date date not null default current_date,
  note text,
  device_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

-- BUDGETS
create table if not exists public.budgets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category_id uuid references public.categories(id),
  name text not null,
  amount numeric(15,2) not null check (amount > 0),
  period text not null default 'monthly'
    check (period in ('weekly', 'monthly', 'yearly')),
  start_date date not null,
  end_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

-- SAVINGS GOALS
create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  target_amount numeric(15,2) not null check (target_amount > 0),
  saved_amount numeric(15,2) not null default 0
    check (saved_amount >= 0),
  target_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

-- INDEXES
create index if not exists transactions_user_date_idx
  on public.transactions(user_id, transaction_date desc);

create index if not exists transactions_account_idx
  on public.transactions(account_id);

create index if not exists transactions_category_idx
  on public.transactions(category_id);

create index if not exists accounts_user_idx
  on public.accounts(user_id);

create index if not exists budgets_user_idx
  on public.budgets(user_id);

create index if not exists goals_user_idx
  on public.goals(user_id);

-- ROW LEVEL SECURITY
alter table public.profiles enable row level security;
alter table public.accounts enable row level security;
alter table public.categories enable row level security;
alter table public.transactions enable row level security;
alter table public.budgets enable row level security;
alter table public.goals enable row level security;

-- PROFILES
create policy "Users can read own profile"
on public.profiles for select
using (auth.uid() = id);

create policy "Users can insert own profile"
on public.profiles for insert
with check (auth.uid() = id);

create policy "Users can update own profile"
on public.profiles for update
using (auth.uid() = id)
with check (auth.uid() = id);

-- ACCOUNTS
create policy "Users manage own accounts"
on public.accounts for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

-- CATEGORIES
create policy "Users read default and own categories"
on public.categories for select
using (is_default = true or auth.uid() = user_id);

create policy "Users manage own categories"
on public.categories for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

-- TRANSACTIONS
create policy "Users manage own transactions"
on public.transactions for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

-- BUDGETS
create policy "Users manage own budgets"
on public.budgets for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

-- GOALS
create policy "Users manage own goals"
on public.goals for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

-- AUTOMATIC PROFILE CREATION
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', '')
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();
