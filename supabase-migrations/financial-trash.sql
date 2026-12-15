-- Execute depois de financial-plans.sql no editor SQL do Supabase.
begin;
alter table public.financial_sales add column if not exists deleted_at timestamptz;
alter table public.financial_expenses add column if not exists deleted_at timestamptz;
create table if not exists public.archived_clients (
  id text primary key,
  created_at timestamptz not null default now()
);
alter table public.archived_clients enable row level security;
revoke all on public.archived_clients from anon, authenticated, public;
grant select, insert, delete on public.archived_clients to service_role;
notify pgrst, 'reload schema';
commit;
