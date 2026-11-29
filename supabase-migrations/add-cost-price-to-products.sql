-- Migração: Adicionar coluna cost_price na tabela products
-- Execute este SQL no Supabase SQL Editor

ALTER TABLE products 
ADD COLUMN IF NOT EXISTS cost_price numeric(10,2);

-- Índice opcional para queries de custo
CREATE INDEX IF NOT EXISTS idx_products_cost_price ON products(cost_price);

-- Comentário para documentação
COMMENT ON COLUMN products.cost_price IS 'Custo unitário de produção da vela (matéria-prima, embalagem, mão de obra direta). Usado para cálculo de margem, ROI e preço sugerido.';