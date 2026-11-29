-- ==========================================================
-- SELUMI: Tabelas de Gestão Financeira no Supabase
-- Execute este script no SQL Editor do seu projeto Supabase:
-- https://supabase.com/dashboard/project/zeiamfjspnbinkghjjbb/sql
-- ==========================================================

-- 1. Tabela de Compras de Insumos e Matérias-Primas (Despesas)
CREATE TABLE IF NOT EXISTS public.financial_expenses (
  id TEXT PRIMARY KEY,
  description TEXT NOT NULL,
  category TEXT NOT NULL,
  amount NUMERIC NOT NULL DEFAULT 0,
  quantity NUMERIC NOT NULL DEFAULT 1,
  unit TEXT,
  date TEXT NOT NULL,
  supplier TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Tabela de Vendas de Velas (Receitas Externas / Manuais)
CREATE TABLE IF NOT EXISTS public.financial_sales (
  id TEXT PRIMARY KEY,
  product_name TEXT NOT NULL,
  product_id TEXT,
  scent_name TEXT,
  quantity NUMERIC NOT NULL DEFAULT 1,
  unit_price NUMERIC NOT NULL DEFAULT 0,
  total_amount NUMERIC NOT NULL DEFAULT 0,
  date TEXT NOT NULL,
  channel TEXT NOT NULL DEFAULT 'whatsapp',
  payment_method TEXT NOT NULL DEFAULT 'pix',
  customer_name TEXT,
  customer_phone TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Habilitar Row Level Security (RLS) e Políticas de Acesso
ALTER TABLE public.financial_expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.financial_sales ENABLE ROW LEVEL SECURITY;

-- Política de acesso livre para a chave de serviço (Service Role) e anon
DROP POLICY IF EXISTS "Permitir acesso total expenses" ON public.financial_expenses;
CREATE POLICY "Permitir acesso total expenses" ON public.financial_expenses FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Permitir acesso total sales" ON public.financial_sales;
CREATE POLICY "Permitir acesso total sales" ON public.financial_sales FOR ALL USING (true) WITH CHECK (true);
