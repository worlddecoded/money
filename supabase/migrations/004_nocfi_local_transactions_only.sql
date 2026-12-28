-- NOCFI transaction records belong on the user's device and their own Google Sheet.
-- This migration deliberately does not copy, move, or delete any existing records.
-- Stop using public.transactions in application code. The table is retained for
-- backwards compatibility until an explicit, separately approved data-retention plan.
alter table if exists public.google_connections
  add column if not exists last_synced_at timestamptz;
-- Remove the former client policy that allowed transaction table CRUD.
-- Existing rows are intentionally preserved; no destructive data migration occurs.
drop policy if exists "Users manage own transactions" on public.transactions;
