-- ==============================================================================
-- 1. CONFIGURAÇÃO INICIAL
-- ==============================================================================

-- Habilita a extensão para gerar IDs únicos (UUID)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ==============================================================================
-- 2. CRIAÇÃO DAS TABELAS
-- ==============================================================================

-- TABELA: CATEGORIAS
CREATE TABLE categories (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  icon TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- TABELA: PRODUTOS
CREATE TABLE products (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  category_id UUID REFERENCES categories(id),
  name TEXT NOT NULL,
  description TEXT,
  price NUMERIC(10,2) NOT NULL,
  images TEXT[],
  stock_quantity INTEGER DEFAULT 0,
  weight_g NUMERIC(10,2),
  is_featured BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- TABELA: CLIENTES
CREATE TABLE customers (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id),
  full_name TEXT NOT NULL,
  cpf TEXT UNIQUE,
  phone TEXT,
  whatsapp TEXT,
  email TEXT,
  address_zip TEXT,
  address_street TEXT,
  address_number TEXT,
  address_comp TEXT,
  address_district TEXT,
  address_city TEXT,
  address_state TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- TABELA: PEDIDOS
CREATE TABLE orders (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  customer_id UUID REFERENCES customers(id) NOT NULL,
  status TEXT CHECK (status IN ('pending', 'paid', 'processing', 'shipped', 'delivered', 'cancelled')) DEFAULT 'pending',
  total_amount NUMERIC(10,2) NOT NULL,
  payment_method TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- TABELA: ITENS DO PEDIDO
CREATE TABLE order_items (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE NOT NULL,
  product_id UUID REFERENCES products(id) NOT NULL,
  quantity INTEGER NOT NULL,
  unit_price NUMERIC(10,2) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- TABELA: PAGAMENTOS
CREATE TABLE payments (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
  amount NUMERIC(10,2) NOT NULL,
  payment_date TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
  payment_method TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- NOVA TABELA: CONFIGURAÇÕES DA LOJA
-- ID fixo em 1 para garantir que só exista uma configuração global
CREATE TABLE store_settings (
  id INTEGER PRIMARY KEY DEFAULT 1,
  banner_home_url TEXT,
  banner_home_title TEXT,
  banner_home_subtitle TEXT,
  promo_active BOOLEAN DEFAULT true,
  promo_text TEXT,
  logo_url TEXT,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  CONSTRAINT single_row_const CHECK (id = 1)
);

-- ==============================================================================
-- 3. SEGURANÇA (ROW LEVEL SECURITY - RLS)
-- ==============================================================================

ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE store_settings ENABLE ROW LEVEL SECURITY;

-- POLÍTICAS
CREATE POLICY "Public Read Categories" ON categories FOR SELECT USING (true);
CREATE POLICY "Admin Write Categories" ON categories FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Public Read Products" ON products FOR SELECT USING (true);
CREATE POLICY "Admin Write Products" ON products FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated Full Access Customers" ON customers FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated Full Access Orders" ON orders FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated Full Access Items" ON order_items FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated Full Access Payments" ON payments FOR ALL USING (auth.role() = 'authenticated');

-- Configurações: Público lê, Admin edita
CREATE POLICY "Public Read Settings" ON store_settings FOR SELECT USING (true);
CREATE POLICY "Admin Write Settings" ON store_settings FOR ALL USING (auth.role() = 'authenticated');

-- ==============================================================================
-- 4. VIEW FINANCEIRA
-- ==============================================================================
CREATE OR REPLACE VIEW customer_financial_summary AS
SELECT 
  c.id as customer_id,
  c.full_name,
  c.email,
  c.phone,
  COUNT(DISTINCT o.id) as total_orders,
  COALESCE(SUM(o.total_amount), 0) as total_purchased,
  COALESCE(SUM(p.amount), 0) as total_paid,
  (COALESCE(SUM(o.total_amount), 0) - COALESCE(SUM(p.amount), 0)) as balance_due
FROM customers c
LEFT JOIN orders o ON c.id = o.customer_id
LEFT JOIN payments p ON o.id = p.order_id
GROUP BY c.id, c.full_name, c.email, c.phone;

-- ==============================================================================
-- 5. DADOS DE EXEMPLO (SEED DATA)
-- ==============================================================================

INSERT INTO categories (name, icon) VALUES ('Colares', 'sparkles'), ('Anéis', 'circle'), ('Brincos', 'star'), ('Pulseiras', 'link');

-- Configuração padrão inicial
INSERT INTO store_settings (id, banner_home_url, banner_home_title, banner_home_subtitle, promo_active, promo_text)
VALUES (
  1, 
  'https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?auto=format&fit=crop&q=80&w=2000',
  'Prata 925\nLegítima & Eterna',
  'Design minimalista e acabamento impecável para quem busca sofisticação sem excessos.',
  true,
  'Frete Grátis para compras acima de R$ 299'
) ON CONFLICT (id) DO NOTHING;
