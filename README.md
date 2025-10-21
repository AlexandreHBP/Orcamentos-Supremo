# Orçamentos Supremo Work

Sistema de gerenciamento de usuários desenvolvido em monorepo com API NestJS e Frontend React.

## 🚀 Tecnologias

### Backend (API)
- **Node.js** com **NestJS**
- **TypeScript**
- **Supabase** (PostgreSQL hospedado)
- **Class Validator** para validação

### Frontend
- **React** + **TypeScript**
- **TailwindCSS** para estilização
- **Axios** para requisições HTTP
- **React Router DOM** para navegação
- **Vite** como bundler

## 📦 Estrutura do Projeto

```
monorepo/
├── api/                # Backend NestJS
│   └── src/
│       ├── users/     # Módulo de usuários
│       └── supabase/  # Configuração Supabase
├── frontend/          # Frontend React
│   └── src/
│       ├── components/
│       ├── pages/
│       └── services/
└── package.json       # Configuração do monorepo
```

## 🔧 Configuração

### 1. Configurar Supabase

1. Crie um projeto no [Supabase](https://supabase.com)
2. Execute o SQL para criar a tabela de usuários:

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  created_at TIMESTAMP DEFAULT now()
);
```

### 2. Variáveis de Ambiente

#### API (.env em /api)
```env
SUPABASE_URL=https://YOUR_PROJECT_URL.supabase.co
SUPABASE_KEY=YOUR_SERVICE_ROLE_KEY
DATABASE_URL=postgresql://USER:PASSWORD@db.supabase.co:5432/YOUR_DB_NAME
PORT=3000
```

#### Frontend (.env em /frontend)
```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_URL.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_ANON_KEY
VITE_API_URL=http://localhost:3000
```

## 📝 Instalação

### 1. Instalar dependências
```bash
# Na raiz do projeto
npm install

# Instalar dependências de todos os workspaces
cd api && npm install
cd ../frontend && npm install
```

### 2. Executar em desenvolvimento

#### Opção 1: Executar ambos simultaneamente (na raiz)
```bash
npm run dev
```

#### Opção 2: Executar separadamente
```bash
# Terminal 1 - API
cd api
npm run start:dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

## 🌐 Acessar

- **Frontend**: http://localhost:5173
- **API**: http://localhost:3000
- **API Endpoints**: 
  - GET /users
  - POST /users
  - GET /users/:id
  - PATCH /users/:id
  - DELETE /users/:id

## 🛠️ Scripts Disponíveis

### Monorepo (raiz)
- `npm run dev` - Executa API e Frontend simultaneamente
- `npm run build` - Compila ambos os projetos

### API
- `npm run start:dev` - Modo desenvolvimento com hot-reload
- `npm run build` - Compila para produção
- `npm run start:prod` - Executa versão compilada

### Frontend
- `npm run dev` - Servidor de desenvolvimento
- `npm run build` - Compila para produção
- `npm run preview` - Visualiza build de produção

## 📚 Funcionalidades

- ✅ Listar usuários
- ✅ Criar novo usuário
- ✅ Editar usuário
- ✅ Deletar usuário
- ✅ Validação de dados
- ✅ Tratamento de erros
- ✅ Interface responsiva
- ✅ Integração com Supabase

## 🔒 Segurança

- Use `service_role_key` apenas no backend
- Use `anon_key` apenas no frontend
- Configure Row Level Security (RLS) no Supabase
- Mantenha as chaves em variáveis de ambiente
- Nunca commite arquivos `.env`

## 📄 Licença

ISC