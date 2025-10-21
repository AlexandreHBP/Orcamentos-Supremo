# 🚀 Guia de Configuração Rápida

## 1. Criar tabelas no Supabase

Acesse o **SQL Editor** no painel do Supabase e execute o arquivo:

**📁 `database/simple_setup.sql`**

Ou copie e cole este SQL:

```sql
-- Script SQL Simplificado para Setup Inicial
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Adicionar colunas faltantes na tabela users
ALTER TABLE users ADD COLUMN IF NOT EXISTS role TEXT DEFAULT 'user';
ALTER TABLE users ADD COLUMN IF NOT EXISTS password TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

-- Tabela de clientes
CREATE TABLE IF NOT EXISTS clients (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  document TEXT,
  address TEXT,
  city TEXT,
  state TEXT,
  postal_code TEXT,
  notes TEXT,
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de serviços/produtos
CREATE TABLE IF NOT EXISTS services (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT,
  price DECIMAL(10, 2) NOT NULL,
  unit TEXT DEFAULT 'un',
  category TEXT,
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de orçamentos
CREATE TABLE IF NOT EXISTS budgets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  budget_number TEXT UNIQUE NOT NULL,
  client_id UUID REFERENCES clients(id) ON DELETE SET NULL,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  status TEXT DEFAULT 'draft',
  valid_until DATE,
  discount_percentage DECIMAL(5, 2) DEFAULT 0,
  discount_amount DECIMAL(10, 2) DEFAULT 0,
  subtotal DECIMAL(10, 2) DEFAULT 0,
  total DECIMAL(10, 2) DEFAULT 0,
  notes TEXT,
  payment_terms TEXT,
  delivery_terms TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  sent_at TIMESTAMP WITH TIME ZONE,
  approved_at TIMESTAMP WITH TIME ZONE,
  rejected_at TIMESTAMP WITH TIME ZONE
);

-- Tabela de itens do orçamento
CREATE TABLE IF NOT EXISTS budget_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  budget_id UUID REFERENCES budgets(id) ON DELETE CASCADE,
  service_id UUID REFERENCES services(id) ON DELETE SET NULL,
  description TEXT NOT NULL,
  quantity DECIMAL(10, 2) NOT NULL,
  unit_price DECIMAL(10, 2) NOT NULL,
  discount_percentage DECIMAL(5, 2) DEFAULT 0,
  total DECIMAL(10, 2) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Inserir dados de exemplo
INSERT INTO clients (name, email, phone, document, city, state) VALUES 
  ('Empresa ABC Ltda', 'contato@empresaabc.com', '11999887766', '12.345.678/0001-90', 'São Paulo', 'SP'),
  ('João Silva MEI', 'joao@email.com', '11988776655', '123.456.789-00', 'Rio de Janeiro', 'RJ'),
  ('Maria Oliveira', 'maria@email.com', '21977665544', '987.654.321-00', 'Belo Horizonte', 'MG')
ON CONFLICT DO NOTHING;

INSERT INTO services (name, description, price, unit, category) VALUES 
  ('Consultoria em TI', 'Consultoria especializada em sistemas', 150.00, 'hora', 'Consultoria'),
  ('Desenvolvimento de Website', 'Criação de site institucional responsivo', 3500.00, 'projeto', 'Desenvolvimento'),
  ('Manutenção Mensal', 'Suporte e manutenção de sistemas', 1200.00, 'mês', 'Suporte'),
  ('Treinamento', 'Treinamento para equipe', 500.00, 'turma', 'Educação'),
  ('Licença de Software', 'Licença anual do sistema', 2400.00, 'ano', 'Licenciamento')
ON CONFLICT DO NOTHING;
```

## 2. Instalar dependências

```bash
# Na raiz do projeto
npm install
```

## 3. Executar o projeto

### Opção A: Rodar tudo junto (recomendado)
```bash
npm run dev
```

### Opção B: Rodar separadamente
```bash
# Terminal 1 - API
cd api
npm run start:dev

# Terminal 2 - Frontend  
cd frontend
npm run dev
```

## 4. Acessar a aplicação

- **Frontend**: http://localhost:5173
- **API**: http://localhost:3000

## ✅ Checklist de Verificação

- [ ] Tabela `users` criada no Supabase
- [ ] Dependências instaladas (`npm install`)
- [ ] API rodando na porta 3000
- [ ] Frontend rodando na porta 5173
- [ ] Consegue listar usuários
- [ ] Consegue criar novos usuários

## 🔧 Troubleshooting

### Erro de conexão com Supabase
- Verifique se as credenciais no `.env` estão corretas
- Confirme se a tabela foi criada no banco de dados

### Erro de CORS
- Certifique-se que a API está rodando na porta 3000
- Verifique se o CORS está habilitado no `main.ts` da API

### Frontend não conecta com API
- Confirme que a API está rodando
- Verifique a URL da API no arquivo `.env` do frontend