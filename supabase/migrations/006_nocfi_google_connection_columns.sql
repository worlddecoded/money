-- The Google OAuth callback writes these columns, but migration 002 never created them.
-- Safe to run on any database: it only adds columns that are missing and changes no data.
alter table public.google_connections
  add column if not exists access_token_encrypted text,
  add column if not exists token_expires_at timestamptz,
  add column if not exists scopes text[] not null default '{}';
