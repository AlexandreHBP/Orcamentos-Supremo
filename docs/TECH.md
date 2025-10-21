Perfeito ✅
Aqui está uma **nova documentação em markdown**, focada exclusivamente na **integração detalhada com o Supabase**, desde a configuração do projeto até o uso no backend (NestJS) e frontend (React).

---

````{"variant":"standard","title":"Integração Detalhada com o Supabase","id":"19482"}
# 🧩 Integração Detalhada com o Supabase

Esta documentação descreve passo a passo como conectar e utilizar o **Supabase** em um projeto monorepo com **NestJS (API)** e **React (Frontend)**.

---

## 🔧 1. Criação e Configuração do Projeto no Supabase

### 1.1 Criar o projeto

1. Acesse [https://supabase.com](https://supabase.com).
2. Faça login com sua conta (ou crie uma).
3. Clique em **"New Project"**.
4. Configure:
   - **Project name:** nome da sua aplicação  
   - **Database password:** defina uma senha segura  
   - **Region:** escolha a mais próxima de você (ex: São Paulo)
5. Após criado, copie:
   - `Project URL`
   - `anon key`
   - `service_role key`

Essas chaves serão usadas no `.env` da API e no frontend.

---

## 🗃️ 2. Configuração do Banco de Dados

### 2.1 Criar a tabela `users`

No painel do Supabase, acesse **SQL Editor** → crie a tabela:

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  created_at TIMESTAMP DEFAULT now()
);
```

Execute o script e confirme se a tabela aparece em **Table Editor**.

---

## 🔐 3. Integração com a API (NestJS)

### 3.1 Instalar dependências

Dentro da pasta `api/`, rode:

```bash
npm install @supabase/supabase-js
npm install dotenv
```

### 3.2 Criar variáveis de ambiente

Crie um arquivo `.env` na raiz da pasta `api/`:

```env
SUPABASE_URL=https://YOUR_PROJECT_URL.supabase.co
SUPABASE_KEY=YOUR_SERVICE_ROLE_KEY
DATABASE_URL=postgresql://USER:PASSWORD@db.supabase.co:5432/YOUR_DB_NAME
```

> ⚠️ Use a **service_role_key** para a API, pois ela possui permissões completas de escrita e leitura.

### 3.3 Criar módulo Supabase

Dentro de `src/supabase/`, crie `supabase.module.ts`:

```ts
import { Module, Global } from '@nestjs/common';
import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
dotenv.config();

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_KEY!
);

@Global()
@Module({
  providers: [
    {
      provide: 'SUPABASE_CLIENT',
      useValue: supabase,
    },
  ],
  exports: ['SUPABASE_CLIENT'],
})
export class SupabaseModule {}
```

### 3.4 Injetar o cliente Supabase em um serviço

Exemplo em `users.service.ts`:

```ts
import { Inject, Injectable } from '@nestjs/common';
import { PostgrestSingleResponse } from '@supabase/supabase-js';

@Injectable()
export class UsersService {
  constructor(@Inject('SUPABASE_CLIENT') private readonly supabase) {}

  async findAll() {
    const { data, error } = await this.supabase.from('users').select('*');
    if (error) throw new Error(error.message);
    return data;
  }

  async create(user: { name: string; email: string }) {
    const { data, error } = await this.supabase.from('users').insert([user]).select();
    if (error) throw new Error(error.message);
    return data;
  }
}
```

Agora, toda a lógica de CRUD usa diretamente o Supabase, sem precisar configurar manualmente o ORM.

---

## 🌐 4. Integração com o Frontend (React)

### 4.1 Instalar dependência

No diretório `frontend/`:

```bash
npm install @supabase/supabase-js
```

### 4.2 Criar o cliente Supabase

Crie `src/lib/supabaseClient.ts`:

```ts
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL!;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY!;

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
```

Adicione no `.env` do frontend:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_URL.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_ANON_KEY
```

### 4.3 Consumindo dados

No componente `HomePage.tsx`:

```tsx
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";

export function HomePage() {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    const fetchUsers = async () => {
      const { data, error } = await supabase.from("users").select("*");
      if (!error) setUsers(data || []);
    };
    fetchUsers();
  }, []);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Lista de Usuários</h1>
      <ul>
        {users.map((u: any) => (
          <li key={u.id} className="border-b py-2">
            {u.name} — {u.email}
          </li>
        ))}
      </ul>
    </div>
  );
}
```

---

## 🧭 5. Realtime e Subscrição de Dados

Supabase permite **escutar alterações** na tabela `users` em tempo real.

### Na API (opcional):
```ts
this.supabase
  .channel('users-changes')
  .on('postgres_changes', { event: '*', schema: 'public', table: 'users' }, (payload) => {
    console.log('Mudança detectada:', payload);
  })
  .subscribe();
```

### No Frontend:
```tsx
useEffect(() => {
  const channel = supabase
    .channel("realtime:users")
    .on("postgres_changes", { event: "*", schema: "public", table: "users" }, (payload) => {
      setUsers((prev) => [...prev, payload.new]);
    })
    .subscribe();

  return () => supabase.removeChannel(channel);
}, []);
```

---

## 🔐 6. Autenticação (Opcional)

Se desejar adicionar login e cadastro:

### Na API:
```ts
const { data, error } = await this.supabase.auth.signUp({
  email: user.email,
  password: user.password,
});
```

### No Frontend:
```tsx
await supabase.auth.signInWithPassword({
  email: 'usuario@exemplo.com',
  password: '123456'
});
```

Supabase gerencia automaticamente tokens JWT e sessões.

---

## 🧠 7. Boas Práticas

- Sempre **use variáveis de ambiente** — nunca exponha a `service_role_key` no frontend.
- Utilize **`anon key`** no React (somente leitura e autenticação pública).
- No NestJS, utilize **`service_role_key`** para operações administrativas.
- Configure **Row Level Security (RLS)** no Supabase para controlar permissões.

---

## ✅ 8. Teste Final da Integração

1. Rodar a API:
   ```bash
   cd api
   npm run start:dev
   ```
2. Rodar o frontend:
   ```bash
   cd frontend
   npm run dev
   ```
3. Acessar:  
   ```
   http://localhost:5173
   ```
4. Verificar se:
   - O frontend lista usuários do Supabase.
   - A criação via formulário adiciona novos registros no banco.

---

## 📘 Conclusão

Com essa integração:
- O Supabase substitui um banco local tradicional (PostgreSQL).
- A API se conecta diretamente ao Supabase para CRUD e autenticação.
- O frontend consome dados com segurança via `anon key`.
- É possível escutar eventos em tempo real e autenticar usuários facilmente.

> 🔗 O Supabase age como uma camada completa de **Backend-as-a-Service (BaaS)**, simplificando o desenvolvimento fullstack dentro do monorepo.
````
