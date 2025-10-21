-- Criar extensão UUID se não existir
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Criar tabela de usuários
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Criar índice no email para melhor performance
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- Inserir alguns usuários de exemplo (opcional)
INSERT INTO users (name, email) VALUES 
  ('João Silva', 'joao@example.com'),
  ('Maria Santos', 'maria@example.com'),
  ('Pedro Oliveira', 'pedro@example.com')
ON CONFLICT (email) DO NOTHING;