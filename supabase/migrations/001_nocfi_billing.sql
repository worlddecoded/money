-- NOCFI BILLING DATABASE

create extension if not exists pgcrypto;

-- PAYMENTS

create table if not exists public.payments (
    id uuid primary key default gen_random_uuid(),

    user_id uuid not null references auth.users(id) on delete restrict,

    provider text not null default 'flutterwave',

    reference text not null unique,

    flw_transaction_id text unique,

    amount numeric(12,2) not null,

    currency text not null default 'NGN',

    status text not null default 'pending',

    paid_at timestamptz,

    created_at timestamptz not null default now(),

    constraint valid_payment_status
    check (status in ('pending', 'successful', 'failed', 'cancelled')),

    constraint positive_payment_amount
    check (amount > 0)
);

-- SUBSCRIPTIONS

create table if not exists public.subscriptions (
    id uuid primary key default gen_random_uuid(),

    user_id uuid not null unique
    references auth.users(id) on delete restrict,

    plan_name text not null default 'monthly',

    amount numeric(12,2) not null default 750,

    currency text not null default 'NGN',

    status text not null default 'pending',

    billing_start timestamptz,

    billing_end timestamptz,

    grace_period_end timestamptz,

    last_payment_id uuid references public.payments(id),

    created_at timestamptz not null default now(),

    updated_at timestamptz not null default now(),

    constraint valid_subscription_status
    check (
      status in (
        'pending',
        'active',
        'grace_period',
        'expired',
        'cancelled'
      )
    )
);

-- PAYMENT WEBHOOK EVENTS

create table if not exists public.payment_events (
    id uuid primary key default gen_random_uuid(),

    event_key text not null unique,

    event_type text not null,

    payment_id uuid references public.payments(id),

    processed_at timestamptz not null default now()
);

-- ENABLE ROW LEVEL SECURITY

alter table public.payments enable row level security;

alter table public.subscriptions enable row level security;

alter table public.payment_events enable row level security;

-- USERS CAN READ THEIR OWN PAYMENTS

create policy "Users read own payments"
on public.payments
for select
to authenticated
using (auth.uid() = user_id);

-- USERS CAN READ THEIR OWN SUBSCRIPTIONS

create policy "Users read own subscriptions"
on public.subscriptions
for select
to authenticated
using (auth.uid() = user_id);

-- NO USER INSERT OR UPDATE POLICIES
-- Billing modifications are server-side only.

-- ATOMIC SUBSCRIPTION ACTIVATION

create or replace function public.activate_nocfi_subscription(
    p_payment_id uuid
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
    payment_record public.payments%rowtype;
    current_end timestamptz;
    new_start timestamptz;
    new_end timestamptz;
    grace_days integer;
begin

    select *
    into payment_record
    from public.payments
    where id = p_payment_id
    for update;

    if not found then
        raise exception 'Payment not found';
    end if;

    if payment_record.status <> 'successful' then
        raise exception 'Payment is not successful';
    end if;

    if payment_record.amount <> 750
       or payment_record.currency <> 'NGN' then
        raise exception 'Invalid subscription payment';
    end if;

    insert into public.subscriptions (
        user_id,
        plan_name,
        amount,
        currency,
        status
    )
    values (
        payment_record.user_id,
        'monthly',
        750,
        'NGN',
        'pending'
    )
    on conflict (user_id) do nothing;

    select billing_end
    into current_end
    from public.subscriptions
    where user_id = payment_record.user_id
    for update;

    new_start := greatest(
        now(),
        coalesce(current_end, now())
    );

    new_end := new_start + interval '1 month';

    grace_days := coalesce(
        nullif(current_setting('app.nocfi_grace_days', true), '')::integer,
        5
    );

    update public.subscriptions
    set
        status = 'active',
        billing_start = new_start,
        billing_end = new_end,
        grace_period_end = new_end + make_interval(days => grace_days),
        last_payment_id = payment_record.id,
        updated_at = now()
    where user_id = payment_record.user_id;

end;
$$;

-- ONLY SERVICE ROLE SHOULD EXECUTE THIS FUNCTION

revoke all on function public.activate_nocfi_subscription(uuid)
from public, anon, authenticated;

grant execute on function public.activate_nocfi_subscription(uuid)
to service_role;