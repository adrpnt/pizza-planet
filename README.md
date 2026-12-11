# Pizza Planet

Sistema de gerenciamento para pizzaria: cadastro de usuários da equipe, categorias, produtos (com imagem) e pedidos de mesa, do rascunho até a finalização na cozinha.

O repositório é dividido em duas aplicações independentes:

| Pasta                    | Descrição                                     | Porta padrão |
| ------------------------ | --------------------------------------------- | ------------ |
| [`backend/`](backend/)   | API REST em Node.js + Express + Prisma        | `3333`       |
| [`frontend/`](frontend/) | Interface web em Next.js (App Router)         | `3000`       |

## Stack

**Backend**

- Node.js `>= 24`, rodando TypeScript direto com `--experimental-strip-types` (sem etapa de build em desenvolvimento)
- Express `v5`
- Prisma `v7` com `@prisma/adapter-pg` sobre PostgreSQL
- Zod `v4` para validação de payloads
- JWT (`jsonwebtoken`) + `bcryptjs` para autenticação
- `multer` + Cloudinary para upload de imagens de produtos
- `express-rate-limit` no login
- OpenAPI 3.1 gerado a partir dos schemas Zod (`zod-openapi`) e servido via Swagger UI

**Frontend**

- Next.js `v16` (App Router, Turbopack)
- React `v19`
- Tailwind CSS `v4`
- TypeScript

## Funcionalidades

- **Autenticação:** cadastro de usuário, login com JWT e consulta do usuário logado. Usuários têm o papel `STAFF` (padrão) ou `ADMIN`.
- **Categorias:** criação (somente `ADMIN`) e listagem.
- **Produtos:** criação com upload de imagem (somente `ADMIN`), listagem geral, listagem por categoria e desativação (soft delete).
- **Pedidos:** criação por mesa, inclusão e remoção de itens, envio para a cozinha, finalização e exclusão de rascunhos.

### Ciclo de vida do pedido

```text
POST   /orders                    → rascunho  (draft = true,  status = false)
POST   /orders/:id/items          ┐
DELETE /orders/:id/items/:item_id ├ permitido só enquanto for rascunho
DELETE /orders/:id                ┘
PATCH  /orders/:id/send           → enviado   (draft = false, status = false), exige ao menos 1 item
PATCH  /orders/:id/finish         → pronto    (draft = false, status = true)
```

## Como rodar

### Pré-requisitos

- Node.js `>= 24` (backend) e `>= 20.9` (frontend)
- Docker (opcional, para subir o PostgreSQL) ou um PostgreSQL acessível
- Conta no [Cloudinary](https://cloudinary.com/) para o upload de imagens de produtos

### Backend

```bash
cd backend
npm install
cp .env.example .env          # preencha JWT_SECRET e as credenciais do Cloudinary
docker compose up -d          # sobe o PostgreSQL usando as variáveis do .env
npx prisma migrate dev        # aplica as migrations e gera o Prisma Client
npm run dev                   # API em http://localhost:3333
```

Com `NODE_ENV="development"`, a documentação interativa da API fica disponível em:

- Swagger UI: http://localhost:3333/docs
- Especificação OpenAPI (JSON): http://localhost:3333/docs.json

#### Variáveis de ambiente

| Variável                                                             | Descrição                                                         |
| -------------------------------------------------------------------- | ----------------------------------------------------------------- |
| `NODE_ENV`                                                           | `development` habilita o Swagger e o stack trace nos erros        |
| `PORT`                                                               | Porta da API (padrão `3333`)                                      |
| `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`, `POSTGRES_PORT` | Usadas pelo `docker-compose.yml`; mantenha em sincronia com a URL |
| `DATABASE_URL`                                                       | String de conexão do PostgreSQL usada pelo Prisma                 |
| `JWT_SECRET`                                                         | Segredo para assinar os tokens JWT                                |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Credenciais do Cloudinary                                       |

#### Scripts

```bash
npm run dev           # servidor com reload automático (node --watch)
npm run lint          # ESLint
npm run lint:fix      # ESLint com correção automática
npm run format        # Prettier
npm run format:check  # verifica a formatação
```

### Frontend

```bash
cd frontend
npm install
npm run dev           # http://localhost:3000
```

Outros scripts: `npm run build`, `npm run start` e `npm run lint`.

## Estrutura do repositório

```text
pizza-planet/
├── backend/
│   ├── prisma/              # schema e migrations
│   ├── src/
│   │   ├── configs/         # multer e Cloudinary
│   │   ├── controllers/     # recebem a requisição e devolvem a resposta
│   │   ├── docs/            # documento OpenAPI
│   │   ├── errors/          # AppError
│   │   ├── middlewares/     # autenticação, autorização, validação e rate limit
│   │   ├── models/          # regra de negócio e acesso ao banco
│   │   ├── schemas/         # schemas Zod
│   │   ├── routes.ts
│   │   └── server.ts
│   ├── CONTEXT.md           # documentação técnica detalhada do backend
│   ├── ENDPOINTS.md         # lista de endpoints
│   └── docker-compose.yml   # PostgreSQL
└── frontend/
    └── src/
        ├── app/             # rotas (App Router)
        └── components/
```

## Documentação adicional

- [backend/CONTEXT.md](backend/CONTEXT.md): arquitetura, modelagem do banco, detalhes de cada endpoint, middlewares e tratamento de erros.
- [backend/ENDPOINTS.md](backend/ENDPOINTS.md): resumo dos endpoints disponíveis.
- [frontend/README.md](frontend/README.md): stack, scripts e estrutura do frontend.

## Estado atual

- Backend com autenticação, categorias, produtos e o fluxo completo de pedidos implementados.
- Frontend em estágio inicial, com a tela de login.
- Ainda não há suíte de testes automatizados.
