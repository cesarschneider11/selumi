begin;
alter table public.financial_sales add column if not exists plan jsonb;
revoke all on public.financial_sales, public.financial_expenses, public.orders from anon, authenticated, public;
drop policy if exists "Permitir acesso total expenses" on public.financial_expenses;
drop policy if exists "Permitir acesso total sales" on public.financial_sales;
commit;
