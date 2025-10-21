Perfeito 👌
Com base no diagrama que você enviou, aqui está uma documentação em Markdown descrevendo os prompts para uma IA implementar o projeto dentro de um monorepo, com as pastas api/ e frontend/, conforme sua arquitetura (Supabase → NestJS → React + Tailwind + TypeScript).

Escrita
🧠 Prompts para Implementação Automática do Projeto (Monorepo)
📁 Estrutura Geral do Projeto
/monorepo
│
├── api/                # Backend com Node.js + NestJS + ORM
│   ├── src/
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/           # Frontend com React + TailwindCSS + Typescript
│   ├── src/
│   ├── package.json
│   └── tsconfig.json
│
├── .gitignore
├── README.md
└── package.json        # Gerencia dependências do monorepo

🧩 Prompt 1 — Criação do Monorepo



Objetivo: Criar o monorepo base com api e frontend.

Crie um monorepo usando npm workspaces com duas pastas: `api` e `frontend`.
Cada uma deve conter seu próprio `package.json`.
Adicione um `package.json` raiz com os workspaces configurados.
Configure o repositório para ser versionado com Git.

⚙️ Prompt 2 — Configuração da API



Objetivo: Criar uma API em NestJS conectada ao Supabase.

Na pasta `api/`, inicialize um projeto NestJS com TypeScript.
Configure o ambiente usando as variáveis:
  - SUPABASE_URL
  - SUPABASE_KEY

Implemente a conexão ao banco de dados Supabase com ORM (TypeORM ou Prisma).
Crie uma entidade exemplo chamada `User` com os campos:
  - id (UUID)
  - name (string)
  - email (string)
  - created_at (timestamp)

Implemente um módulo REST `/users` com rotas:
  - GET /users (listar)
  - POST /users (criar)
  - GET /users/:id (buscar por ID)
  - PUT /users/:id (editar)
  - DELETE /users/:id (excluir)

A API deve retornar respostas JSON e estar pronta para integração com o frontend.

🗄️ Prompt 3 — Configuração do Banco de Dados (Supabase)



Objetivo: Criar e conectar o banco Supabase.

Crie um projeto no Supabase.
Adicione a tabela "users" com os campos:
  - id: uuid (primary key)
  - name: text
  - email: text (unique)
  - created_at: timestamp (default now())

Habilite a API REST do Supabase.
Forneça a URL e chave para integração no .env da API.
Teste a conexão executando uma requisição GET /users.

💅 Prompt 4 — Criação do Frontend



Objetivo: Criar a interface React com TailwindCSS e TypeScript.

Na pasta `frontend/`, inicialize um projeto React com Vite e TypeScript.
Configure o TailwindCSS com o tema padrão.

Crie páginas:
  - HomePage: exibe uma lista de usuários (consome GET /users)
  - CreateUserPage: formulário para criar novo usuário (POST /users)

Crie componentes:
  - UserCard (para exibir cada usuário)
  - Navbar (menu de navegação)

Implemente hooks personalizados com axios/fetch para se comunicar com a API.
Garanta que as requisições sejam feitas para `http://localhost:3000` (porta padrão do NestJS).

🧠 Prompt 5 — Integração Frontend + API



Objetivo: Conectar as duas aplicações localmente.

Configure o CORS no NestJS para permitir requisições do frontend.
No frontend, crie um serviço `api.ts` que define o endpoint base e funções:
  - getUsers()
  - createUser(data)
  - deleteUser(id)

Teste a integração executando ambos os servidores:
  - API: `npm run start:dev` em `/api`
  - Frontend: `npm run dev` em `/frontend`

🚀 Prompt 6 — Versionamento com Git



Objetivo: Manter o controle do projeto.

Inicialize o repositório Git na raiz do monorepo.
Adicione `.gitignore` com:
  - node_modules/
  - dist/
  - .env

Crie commits iniciais:
  - "chore: initialize monorepo"
  - "feat(api): setup NestJS API with Supabase ORM"
  - "feat(frontend): setup React + TailwindCSS interface"

✅ Prompt 7 — Teste e Documentação



Objetivo: Garantir qualidade e documentação.

Na API, adicione testes unitários com Jest para o módulo Users.
No frontend, adicione testes simples com Vitest.

Gere documentação Swagger para a API em `/api/docs`.

Atualize o README.md com:
  - instruções de instalação
  - como rodar o projeto localmente
  - tecnologias utilizadas (Node.js, NestJS, React, TailwindCSS, Supabase, TypeScript)

📦 Tecnologias Definidas no Diagrama
Camada	Tecnologias Principais
Banco de Dados	Supabase + SQL + ORM
API	Node.js + NestJS + REST
Frontend	React + TailwindCSS + TypeScript
Controle de Versão	Git
💡 Observação Final



Cada prompt deve ser executado em sequência pela IA para construir o sistema completo dentro do monorepo, garantindo que a API e o frontend funcionem de forma integrada e versionada.