# Pizza Planet — Documento de Contexto do Projeto (Backend)

> Documento vivo de especificação técnica do backend. Última atualização: 2026-12-11.

Sistema de gerenciamento para pizzaria (cadastro de usuários/staff, categorias, produtos e pedidos de mesa). Este documento cobre **apenas o backend** (`/backend`). O repositório também contém `/frontend`, fora do escopo deste documento.

---

## 1. Stack e Arquitetura

### 1.1 Visão geral

- **Runtime:** Node.js `v24.17.0` (usa `--experimental-strip-types` para rodar TypeScript diretamente, sem build em desenvolvimento).
- **Linguagem:** TypeScript (ESM puro — `"type": "module"` no `package.json`; imports usam extensão explícita `.ts`).
- **Framework HTTP:** Express `v5`.
- **ORM:** Prisma `v7` com driver adapter `@prisma/adapter-pg` sobre `pg`.
- **Banco de dados:** PostgreSQL.
- **Validação:** Zod `v4` (via middleware genérico).
- **Autenticação:** JWT (`jsonwebtoken`) + hashing de senha com `bcryptjs`.
- **Rate limiting:** `express-rate-limit`.
- **Upload de imagens:** `multer` (parsing multipart, `memoryStorage`) + `cloudinary` (armazenamento/CDN da imagem).
- **Documentação da API:** OpenAPI 3.1 gerado a partir dos schemas Zod com `zod-openapi`, servido pelo `swagger-ui-express` em `/docs` (somente em desenvolvimento).

### 1.2 Fluxo de uma requisição

```text
Request
  → Middlewares globais (express.json, cors)
  → Router (src/routes.ts)
  → Middlewares de rota (rate limiter → isAuthenticated → isAdmin → upload (multer) → validateSchema)
  → Controller  (recebe req/res, extrai dados do body/params/query)
  → Model       (regra de negócio + acesso ao banco via Prisma Client)
  → Controller  (formata e retorna a resposta JSON)
  → Middleware de tratamento de erros (caso algo lance)
Response
```

**Camadas e responsabilidades:**

| Camada          | Pasta                        | Responsabilidade                                                                                                                                                  |
| --------------- | ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Rotas**       | `src/routes.ts`              | Declara os endpoints, encadeia middlewares e aponta para o método do controller.                                                                                  |
| **Middlewares** | `src/middlewares/`           | Autenticação, autorização, validação de schema e rate limiting. Executam antes do controller.                                                                     |
| **Controllers** | `src/controllers/`           | Recebem a requisição, extraem os dados de `req` (body/params/query), delegam a lógica para os Models e devolvem a resposta HTTP. Não acessam o banco diretamente. |
| **Models**      | `src/models/`                | Concentram a regra de negócio e toda a comunicação com o banco através do Prisma Client. Lançam `AppError` em casos de erro de domínio.                           |
| **Schemas**     | `src/schemas/`               | Definições Zod usadas pelo middleware `validateSchema` para validar o payload.                                                                                    |
| **Errors**      | `src/errors/`                | Classe `AppError` (erro operacional com `statusCode`).                                                                                                            |
| **Prisma**      | `src/prisma/`                | Instância única (singleton) do Prisma Client configurada com o adapter Postgres.                                                                                  |
| **Configs**     | `src/configs/`               | Configuração de serviços/libs de infraestrutura (upload multer, SDK do Cloudinary).                                                                               |
| **Docs**        | `src/docs/`                  | Documento OpenAPI (`openapi.ts`) e schemas Zod de resposta usados só na documentação (`responseSchemas.ts`).                                                      |
| **Types**       | `src/types/` e `src/@types/` | Tipagens de domínio (DTOs de entrada dos Models) e augmentation do `Express.Request`.                                                                             |

> **Observação:** o padrão de Model aqui não é o "Active Record" do Prisma diretamente — cada entidade tem uma classe wrapper (`class User`, `class Category`) que encapsula as chamadas ao `prismaClient` e a validação de regras (duplicidade, existência, senha, etc.).

---

## 2. Organização de Pastas

```text
backend/
├── .env                      # Variáveis de ambiente (NÃO versionado)
├── .gitignore
├── .prettierignore
├── .prettierrc.json          # Config Prettier
├── eslint.config.js          # Config ESLint (flat config)
├── prisma.config.ts          # Config do Prisma CLI (schema + migrations + datasource)
├── tsconfig.json
├── package.json
├── ENDPOINTS.md              # Checklist de endpoints (planejado vs implementado)
├── CONTEXT.md                # Este documento
│
├── prisma/
│   ├── schema.prisma         # Modelagem do banco
│   └── migrations/
│       ├── migration_lock.toml
│       └── 20260728100459_create_tables/
│           └── migration.sql
│
└── src/
    ├── server.ts             # Bootstrap do Express, middlewares globais e error handler
    ├── routes.ts             # Definição central das rotas
    │
    ├── @types/
    │   └── express/
    │       └── index.d.ts    # Augmentation: adiciona `userId?: string` ao Request
    │
    ├── controllers/
    │   ├── UserController.ts
    │   ├── CategoryController.ts
    │   ├── ProductController.ts
    │   └── OrderController.ts
    │
    ├── models/
    │   ├── User.ts
    │   ├── Category.ts
    │   ├── Product.ts
    │   └── Order.ts
    │
    ├── middlewares/
    │   ├── isAuthenticated.ts
    │   ├── isAdmin.ts
    │   ├── sessionRateLimiter.ts
    │   └── validateSchema.ts
    │
    ├── schemas/
    │   ├── userSchema.ts
    │   ├── categorySchema.ts
    │   ├── productSchema.ts
    │   └── orderSchema.ts
    │
    ├── errors/
    │   └── AppError.ts
    │
    ├── types/
    │   ├── AuthType.ts
    │   ├── UserType.ts
    │   ├── CategoryType.ts
    │   ├── ProductType.ts
    │   └── OrderType.ts
    │
    ├── prisma/
    │   └── index.ts          # Singleton do Prisma Client
    │
    ├── configs/
    │   ├── multer.ts         # Opções do multer (memoryStorage, limite 4mb, fileFilter)
    │   └── cloudinary.ts     # Configuração/instância do SDK do Cloudinary
    │
    ├── docs/
    │   ├── openapi.ts        # Documento OpenAPI (rotas, params, bodies, respostas)
    │   └── responseSchemas.ts # Schemas Zod das respostas, só para documentação
    │
    └── generated/
        └── prisma/           # Prisma Client gerado (NÃO versionado, ignorado no ESLint)
```

### 2.1 Convenções

- **Nomenclatura de arquivos:** Controllers e Models em `PascalCase` (`UserController.ts`); middlewares, schemas e types em `camelCase` / sufixo descritivo.
- **Imports:** sempre com extensão explícita `.ts` (exigência do `nodenext` + `allowImportingTsExtensions`).
- **Classes exportadas** via `export { Nome }` no fim do arquivo.
- **Colunas de FK no banco:** `snake_case` (`category_id`, `order_id`, `product_id`); demais campos em `camelCase`.
- **Tabelas:** nomes no plural via `@@map` (`users`, `categories`, `products`, `orders`, `items`).

---

## 3. Versões das Bibliotecas

Extraído de `package.json` (ranges com `^`). Node `24.17.0`.

### 3.1 Dependencies

| Pacote               | Versão    | Uso                                                             |
| -------------------- | --------- | --------------------------------------------------------------- |
| `express`            | `^5.2.1`  | Framework HTTP.                                                 |
| `@prisma/client`     | `^7.9.1`  | Cliente ORM (runtime).                                          |
| `@prisma/adapter-pg` | `^7.9.1`  | Driver adapter Prisma ↔ Postgres.                               |
| `pg`                 | `^8.22.0` | Driver PostgreSQL nativo.                                       |
| `zod`                | `^4.4.3`  | Validação de schema.                                            |
| `jsonwebtoken`       | `^9.0.3`  | Geração/verificação de JWT.                                     |
| `bcryptjs`           | `^3.0.3`  | Hash de senha.                                                  |
| `cors`               | `^2.8.6`  | CORS.                                                           |
| `express-rate-limit` | `^8.6.2`  | Rate limiting por IP.                                           |
| `dotenv`             | `^17.4.2` | Carregamento de `.env` (`import "dotenv/config"`).              |
| `multer`             | `^2.3.0`  | Parsing de `multipart/form-data` (upload de imagem em memória). |
| `cloudinary`         | `^2.11.0` | SDK do Cloudinary — armazenamento/CDN das imagens de produto.   |
| `zod-openapi`        | `^6.0.3`  | Gera o documento OpenAPI 3.1 a partir dos schemas Zod.          |
| `swagger-ui-express` | `^5.0.1`  | Serve o Swagger UI em `/docs`.                                  |

### 3.2 DevDependencies

| Pacote                      | Versão                               | Uso                                        |
| --------------------------- | ------------------------------------ | ------------------------------------------ |
| `prisma`                    | `^7.9.1`                             | Prisma CLI (migrate/generate).             |
| `typescript`                | `npm:@typescript/typescript6@^6.0.2` | Compilador TS (alias para a linha 6.x).    |
| `@typescript/native`        | `npm:typescript@^7.0.2`              | Pacote auxiliar do toolchain TS.           |
| `typescript-eslint`         | `^8.66.0`                            | Integração ESLint + TS.                    |
| `eslint`                    | `^10.8.0`                            | Linter.                                    |
| `@eslint/js`                | `^10.0.1`                            | Regras JS recomendadas.                    |
| `eslint-config-prettier`    | `^10.1.8`                            | Desativa regras conflitantes com Prettier. |
| `prettier`                  | `^3.9.6`                             | Formatador.                                |
| `@types/node`               | `^26.1.2`                            | Tipos do Node.                             |
| `@types/express`            | `^5.0.6`                             | Tipos do Express.                          |
| `@types/cors`               | `^2.8.19`                            | Tipos do cors.                             |
| `@types/jsonwebtoken`       | `^9.0.10`                            | Tipos do jsonwebtoken.                     |
| `@types/pg`                 | `^8.20.0`                            | Tipos do pg.                               |
| `@types/multer`             | `^2.2.0`                             | Tipos do multer.                           |
| `@types/swagger-ui-express` | `^4.1.8`                             | Tipos do swagger-ui-express.               |

### 3.3 Scripts npm

| Script         | Comando                                                 | Descrição                                            |
| -------------- | ------------------------------------------------------- | ---------------------------------------------------- |
| `dev`          | `node --watch --experimental-strip-types src/server.ts` | Sobe o servidor em modo watch, executando TS direto. |
| `lint`         | `eslint .`                                              | Roda o linter.                                       |
| `lint:fix`     | `eslint . --fix`                                        | Linter com auto-fix.                                 |
| `format`       | `prettier --write .`                                    | Formata o projeto.                                   |
| `format:check` | `prettier --check .`                                    | Verifica formatação.                                 |
| `test`         | _(não configurado)_                                     | Placeholder — nenhum framework de teste ainda.       |

---

## 4. Configurações

### 4.1 Variáveis de ambiente (`.env`)

| Variável                | Exemplo                                                        | Uso                                                                                            |
| ----------------------- | -------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `NODE_ENV`              | `development`                                                  | Controla exibição de stack trace nos erros e, com `development`, expõe `/docs` e `/docs.json`. |
| `PORT`                  | `3333`                                                         | Porta do servidor (fallback `3333`).                                                           |
| `DATABASE_URL`          | `postgresql://user:pass@localhost:5432/pizzaria?schema=public` | String de conexão Postgres (usada pelo adapter e pelo Prisma CLI).                             |
| `JWT_SECRET`            | _(hex string)_                                                 | Segredo para assinar/verificar tokens JWT.                                                     |
| `CLOUDINARY_CLOUD_NAME` | _(string)_                                                     | Nome da conta/cloud no Cloudinary.                                                             |
| `CLOUDINARY_API_KEY`    | _(string)_                                                     | API key do Cloudinary.                                                                         |
| `CLOUDINARY_API_SECRET` | _(string)_                                                     | API secret do Cloudinary.                                                                      |

> `.env` está no `.gitignore`. Recomenda-se criar um `.env.example` (permitido pelo gitignore) com as chaves acima sem valores sensíveis.

### 4.2 TypeScript (`tsconfig.json`)

- `target`/`lib`: `esnext`; `module`/`moduleResolution`: `nodenext`.
- `rootDir: ./src`, `outDir: ./dist`.
- `strict: true` + todas as checagens adicionais ligadas: `noUnusedLocals`, `noUnusedParameters`, `noImplicitReturns`, `noFallthroughCasesInSwitch`, `noUncheckedIndexedAccess`, `noImplicitOverride`.
- `allowImportingTsExtensions: true`, `rewriteRelativeImportExtensions: true` — por isso os imports usam `.ts`.
- `noEmitOnError: true`, `sourceMap: true`, `removeComments: true`.
- `types: ["node"]`, `skipLibCheck: true`.
- `exclude`: `node_modules`, `**/*.spec.ts`, `**/*.test.ts`.

### 4.3 ESLint (`eslint.config.js`, flat config)

- Base: `@eslint/js` recommended + `typescript-eslint` recommended + `eslint-config-prettier`.
- Ignora: `dist`, `src/generated`.
- Regra custom: `@typescript-eslint/no-unused-vars` como `warn`, ignorando args com prefixo `_`.

### 4.4 Prettier (`.prettierrc.json`)

`semi: true`, `singleQuote: false`, `trailingComma: "all"`, `printWidth: 80`, `tabWidth: 2`.

### 4.5 Prisma (`prisma.config.ts`)

- `schema: prisma/schema.prisma`
- `migrations.path: prisma/migrations`
- `datasource.url: process.env.DATABASE_URL`
- Generator: `prisma-client` (novo gerador), output em `src/generated/prisma` (não versionado).

---

## 5. Modelagem do Banco de Dados

Fonte: `prisma/schema.prisma` + migration `20260728100459_create_tables`.

### 5.1 Enum

```prisma
enum Role {
  STAFF
  ADMIN
}
```

### 5.2 Entidades

#### `users` (model `User`)

| Campo       | Tipo       | Restrições / Default   |
| ----------- | ---------- | ---------------------- |
| `id`        | `String`   | PK, `@default(uuid())` |
| `name`      | `String`   | —                      |
| `email`     | `String`   | `@unique`              |
| `password`  | `String`   | hash bcrypt (cost 8)   |
| `role`      | `Role`     | `@default(STAFF)`      |
| `createdAt` | `DateTime` | `@default(now())`      |
| `updatedAt` | `DateTime` | `@updatedAt`           |

#### `categories` (model `Category`)

| Campo       | Tipo        | Restrições / Default                            |
| ----------- | ----------- | ----------------------------------------------- |
| `id`        | `String`    | PK, `@default(uuid())`                          |
| `name`      | `String`    | — (unicidade validada em código, não no schema) |
| `createdAt` | `DateTime`  | `@default(now())`                               |
| `updatedAt` | `DateTime`  | `@updatedAt`                                    |
| `products`  | `Product[]` | Relação 1:N                                     |

#### `products` (model `Product`)

| Campo         | Tipo       | Restrições / Default                      |
| ------------- | ---------- | ----------------------------------------- |
| `id`          | `String`   | PK, `@default(uuid())`                    |
| `name`        | `String`   | —                                         |
| `price`       | `Int`      | valor em **centavos**                     |
| `description` | `String`   | —                                         |
| `banner`      | `String`   | caminho/URL da imagem                     |
| `disabled`    | `Boolean`  | `@default(false)`                         |
| `category_id` | `String`   | FK → `categories.id`, `onDelete: Cascade` |
| `createdAt`   | `DateTime` | `@default(now())`                         |
| `updatedAt`   | `DateTime` | `@updatedAt`                              |
| `items`       | `Item[]`   | Relação 1:N                               |

#### `orders` (model `Order`)

| Campo       | Tipo       | Restrições / Default                                              |
| ----------- | ---------- | ----------------------------------------------------------------- |
| `id`        | `String`   | PK, `@default(uuid())`                                            |
| `table`     | `Int`      | número da mesa                                                    |
| `status`    | `Boolean`  | `@default(false)` — `false` = Pendente, `true` = Pronto           |
| `draft`     | `Boolean`  | `@default(true)` — `true` = rascunho, `false` = enviado à cozinha |
| `name`      | `String?`  | opcional (nome do cliente/identificação)                          |
| `createdAt` | `DateTime` | `@default(now())`                                                 |
| `updatedAt` | `DateTime` | `@updatedAt`                                                      |
| `items`     | `Item[]`   | Relação 1:N                                                       |

#### `items` (model `Item`)

| Campo        | Tipo       | Restrições / Default                    |
| ------------ | ---------- | --------------------------------------- |
| `id`         | `String`   | PK, `@default(uuid())`                  |
| `amount`     | `Int`      | quantidade                              |
| `order_id`   | `String`   | FK → `orders.id`, `onDelete: Cascade`   |
| `product_id` | `String`   | FK → `products.id`, `onDelete: Cascade` |
| `createdAt`  | `DateTime` | `@default(now())`                       |
| `updatedAt`  | `DateTime` | `@updatedAt`                            |

### 5.3 Diagrama de relacionamentos

```text
Category 1 ──< N Product 1 ──< N Item N >── 1 Order

User  (sem relações)
```

- `Category` → `Product`: 1:N, delete em cascata.
- `Product` → `Item`: 1:N, delete em cascata.
- `Order` → `Item`: 1:N, delete em cascata.
- Todas as FKs: `ON DELETE CASCADE ON UPDATE CASCADE`.

### 5.4 Índices

- `users_email_key` — índice único em `users(email)`.

### 5.5 Comandos Prisma

```bash
npx prisma migrate dev --name <nome>   # cria e aplica migration em dev
npx prisma migrate deploy              # aplica migrations em produção
npx prisma generate                    # regenera o client em src/generated/prisma
npx prisma studio                      # UI de inspeção
```

---

## 6. Endpoints

Base URL: `http://localhost:3333`

**Documentação interativa (Swagger UI):** com `NODE_ENV=development`, acesse `http://localhost:3333/docs`. O documento OpenAPI em JSON fica em `/docs.json` (dá para importar no Insomnia ou no Postman). Para testar rotas protegidas, faça login em `POST /session` e cole o token no botão **Authorize**. Em qualquer outro `NODE_ENV`, as duas rotas não existem (404).

- Body, params e query de cada rota vêm dos mesmos schemas Zod usados no `validateSchema` (`createOrderSchema.shape.body`, `orderParamsSchema.shape.params` etc.), então mudanças de validação aparecem na documentação automaticamente.
- As respostas são descritas por schemas Zod próprios em `src/docs/responseSchemas.ts`, que **não** validam nada em runtime: ao mudar o `select` de um Model, atualize o schema de resposta correspondente.
- **Ao criar ou alterar uma rota em `routes.ts`, registre-a também em `src/docs/openapi.ts`.**

Formato de resposta de sucesso (padrão atual):

```json
{ "message": "<descrição>", "data": <payload> }
```

### 6.1 Implementados

| Método   | Rota                                | Auth           | Middlewares (ordem)                                                                              | Descrição                                                                                                                                                                                                |
| -------- | ----------------------------------- | -------------- | ------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `POST`   | `/users`                            | 🔓 Pública     | `validateSchema(createUserSchema)`                                                               | Cria usuário (role `STAFF` por padrão). Retorna `{ id, name, email, role, createdAt }`.                                                                                                                  |
| `POST`   | `/session`                          | 🔓 Pública     | `sessionRateLimiter` → `validateSchema(authUserSchema)`                                          | Login. Retorna `{ id, name, email, role, token }` (JWT válido por 30 dias).                                                                                                                              |
| `GET`    | `/me`                               | 🔒 JWT         | `isAuthenticated`                                                                                | Dados do usuário autenticado (`{ id, name, email, role, createdAt }`).                                                                                                                                   |
| `GET`    | `/categories`                       | 🔒 JWT         | `isAuthenticated`                                                                                | Lista todas as categorias, ordenadas por `name` (asc). Retorna `[{ id, name, createdAt }]`.                                                                                                              |
| `POST`   | `/categories`                       | 🔒 JWT + ADMIN | `isAuthenticated` → `isAdmin` → `validateSchema(createCategorySchema)`                           | Cria categoria. Valida duplicidade de nome. Retorna `{ id, name, createdAt }`.                                                                                                                           |
| `GET`    | `/products`                         | 🔒 JWT         | `isAuthenticated` → `validateSchema(listProductsSchema)`                                         | Lista todos os produtos por padrão; filtra por `disabled` apenas se a query `?disabled=true\|false` for enviada. Retorna `[{ id, name, price, description, banner, disabled, category_id, createdAt }]`. |
| `POST`   | `/products`                         | 🔒 JWT + ADMIN | `isAuthenticated` → `isAdmin` → `upload.single("image")` → `validateSchema(createProductSchema)` | Cria produto com upload de imagem (Cloudinary). Retorna `{ id, name, price, description, banner, category_id, createdAt }`.                                                                              |
| `DELETE` | `/products/:product_id`             | 🔒 JWT + ADMIN | `isAuthenticated` → `isAdmin` → `validateSchema(disableProductSchema)`                           | **Soft delete**: não remove o registro, apenas atualiza `disabled` para `true`. Retorna `{ id, name, price, description, banner, disabled, category_id, createdAt }`.                                    |
| `GET`    | `/categories/:category_id/products` | 🔒 JWT         | `isAuthenticated` → `validateSchema(listProductsByCategorySchema)`                               | Lista todos os produtos de uma categoria (`category_id` como parâmetro de rota). Retorna `[{ id, name, price, description, banner, disabled, category_id, createdAt }]`.                                 |
| `POST`   | `/orders`                           | 🔒 JWT         | `isAuthenticated` → `validateSchema(createOrderSchema)`                                          | Cria pedido de mesa (nasce como rascunho: `draft = true`, `status = false`). Retorna `{ id, table, name, status, draft, createdAt }`.                                                                    |
| `GET`    | `/orders`                           | 🔒 JWT         | `isAuthenticated` → `validateSchema(listOrdersSchema)`                                           | Lista pedidos com itens e produtos. Filtra por `draft` (padrão: `false`, ou seja, pedidos já enviados).                                                                                                  |
| `GET`    | `/orders/:order_id`                 | 🔒 JWT         | `isAuthenticated` → `validateSchema(orderParamsSchema)`                                          | Detalhes de um pedido, com itens e produtos.                                                                                                                                                             |
| `POST`   | `/orders/:order_id/items`           | 🔒 JWT         | `isAuthenticated` → `validateSchema(addItemSchema)`                                              | Adiciona item a um pedido em rascunho. Produto repetido soma a quantidade no item existente.                                                                                                             |
| `DELETE` | `/orders/:order_id/items/:item_id`  | 🔒 JWT         | `isAuthenticated` → `validateSchema(removeItemSchema)`                                           | Remove um item de um pedido em rascunho.                                                                                                                                                                 |
| `PATCH`  | `/orders/:order_id/send`            | 🔒 JWT         | `isAuthenticated` → `validateSchema(orderParamsSchema)`                                          | Envia o pedido para a cozinha (`draft = false`). Exige rascunho com pelo menos 1 item.                                                                                                                   |
| `PATCH`  | `/orders/:order_id/finish`          | 🔒 JWT         | `isAuthenticated` → `validateSchema(orderParamsSchema)`                                          | Finaliza o pedido (`status = true`). Exige pedido já enviado e ainda pendente.                                                                                                                           |
| `DELETE` | `/orders/:order_id`                 | 🔒 JWT         | `isAuthenticated` → `validateSchema(orderParamsSchema)`                                          | Deleta um pedido em rascunho (itens removidos em cascata).                                                                                                                                               |

#### Detalhes por endpoint

**`POST /users`**

- Body: `{ name, email, password }`.
- Erros: `409 User already exists` (email duplicado).

**`POST /session`**

- Body: `{ email, password }`.
- Erros: `404 User not exists`, `401 Wrong password`, `429` (rate limit: 10 tentativas / 15 min por IP).
- Token JWT: payload `{ name, email }`, `subject = user.id`, `expiresIn: "30d"`.

**`GET /me`**

- Header: `Authorization: Bearer <token>`.
- Erros: `401 Token not provided`, `401 Invalid token`, `404 User not exists`.

**`GET /categories`**

- Header: `Authorization: Bearer <token>` (qualquer usuário autenticado — `STAFF` ou `ADMIN`).
- Sem body/params/query.
- Retorna array (possivelmente vazio) de `{ id, name, createdAt }`, ordenado por `name` (asc).
- Erros: `401 Token not provided`, `401 Invalid token`.

**`POST /categories`**

- Header: `Authorization: Bearer <token>` (usuário com `role = ADMIN`).
- Body: `{ name }` (mín. 3 caracteres).
- Erros: `401`, `403 Access denied` (não-admin), `409 Category already exists`.

**`GET /products`**

- Header: `Authorization: Bearer <token>` (qualquer usuário autenticado — `STAFF` ou `ADMIN`).
- Query: `?disabled=true|false` (**opcional**). Sem o query param, lista **todos** os produtos (habilitados e desabilitados); se enviado, filtra exatamente pelo valor de `disabled`.
- `validateSchema(listProductsSchema)` só valida o **formato** do query param, quando presente (precisa ser a string `"true"` ou `"false"`); a leitura/condicional (`req.query.disabled === undefined` → `undefined`, senão `=== "true"`) fica no `ProductController.index`, e o `Product.list` monta o `where` do Prisma condicionalmente (`disabled === undefined ? {} : { disabled }`).
- Retorna array (possivelmente vazio) de `{ id, name, price, description, banner, disabled, category_id, createdAt }`, ordenado por `name` (asc).
- Erros: `401 Token not provided`, `401 Invalid token`, `400` (query `disabled` com valor diferente de `"true"`/`"false"`).

**`POST /products`**

- Header: `Authorization: Bearer <token>` (usuário com `role = ADMIN`).
- Body: `multipart/form-data` com os campos `name`, `price`, `description`, `category_id` + arquivo no campo `image`.
  - `price` chega como string no multipart e é convertido com `parseInt` no controller antes de ir ao Model (é armazenado em **centavos**, como o restante do domínio de `Product`).
- Fluxo: `multer` (`upload.single("image")`) recebe o arquivo em memória (`req.file.buffer`) → `validateSchema(createProductSchema)` valida os campos de texto do body → `ProductController.store` exige a presença do arquivo → `Product.create` confere se `category_id` existe, sobe a imagem para o Cloudinary (pasta `products`, `public_id` = `<timestamp>-<nome original sem extensão>`) e só então persiste o produto com a `banner` = `secure_url` retornada.
- Erros: `401`, `403 Access denied` (não-admin), `400 Image file is required` (sem arquivo), `400` erro de validação Zod, `400 Invalid file format, please use only JPG, JPEG, or PNG.` (`fileFilter` do multer, mimetypes aceitos: `image/jpeg`, `image/jpg`, `image/png`), `404 Category does not exist`, `500 Error uploading image` (falha no upload ao Cloudinary).
- Limite de tamanho do arquivo: 4 MB (`configs/multer.ts`).

**`DELETE /products/:product_id`**

- Header: `Authorization: Bearer <token>` (usuário com `role = ADMIN`).
- Params: `product_id` (uuid do produto).
- **Não deleta o registro** — é um soft delete: `Product.disable` confere se o produto existe e, em caso positivo, atualiza apenas `disabled` para `true` (`prismaClient.product.update`). O registro (e seu histórico em `items`) permanece no banco.
- Erros: `401`, `403 Access denied` (não-admin), `404 Product not exists`, `400` (validação de schema, ex.: `product_id` ausente).

**`GET /categories/:category_id/products`**

- Header: `Authorization: Bearer <token>` (qualquer usuário autenticado — `STAFF` ou `ADMIN`).
- Params: `category_id` (uuid da categoria).
- `Product.listByCategory` confere se a categoria existe (`prismaClient.category.findUnique`) antes de listar; não filtra por `disabled` — retorna todos os produtos da categoria, habilitados ou não.
- Retorna array (possivelmente vazio) de `{ id, name, price, description, banner, disabled, category_id, createdAt }`, ordenado por `name` (asc).
- Erros: `401 Token not provided`, `401 Invalid token`, `400` (`category_id` ausente/inválido no schema), `404 Category does not exist`.

**`POST /orders`**

- Header: `Authorization: Bearer <token>` (qualquer usuário autenticado, `STAFF` ou `ADMIN`).
- Body (JSON): `{ table, name }`. `table` é o número da mesa (inteiro > 0) e `name` o nome do cliente.
- `Order.create` persiste o pedido com os defaults do schema (`draft = true`, `status = false`); não há checagem de mesa já ocupada.
- Retorna `{ id, table, name, status, draft, createdAt }`.
- Erros: `401 Token not provided`, `401 Invalid token`, `400` (validação de schema: `table` ausente/não inteiro/≤ 0, `name` ausente/vazio).

**`GET /orders`**

- Header: `Authorization: Bearer <token>` (qualquer usuário autenticado).
- Query: `?draft=true|false` (opcional). Sem o query param, lista os pedidos **enviados** (`draft = false`).
- Retorna array de `{ id, table, name, status, draft, createdAt, items: [{ id, amount, product: { id, name, description, price, banner } }] }`, ordenado por `createdAt` (desc).
- Erros: `401`, `400` (`draft` com valor diferente de `"true"`/`"false"`).

#### Ciclo de vida do pedido

```text
POST /orders            → rascunho  (draft = true,  status = false)
  POST   .../items          ┐
  DELETE .../items/:item_id ├ só enquanto for rascunho
  DELETE /orders/:order_id  ┘
PATCH .../send          → enviado   (draft = false, status = false)  exige ao menos 1 item
PATCH .../finish        → pronto    (draft = false, status = true)
```

Todos os endpoints abaixo recebem os IDs como parâmetros de rota (mesmo padrão de `DELETE /products/:product_id`), exigem `Authorization: Bearer <token>` (`STAFF` ou `ADMIN`) e retornam `401` sem token ou com token inválido. Os modelos de resposta usam o mesmo `select` de `GET /orders`.

**`GET /orders/:order_id`**

- Retorna `{ id, table, name, status, draft, createdAt, items: [...] }`, com os itens ordenados por `createdAt` (asc).
- Erros: `404 Order not exists`.

**`POST /orders/:order_id/items`**

- Body (JSON): `{ product_id, amount }`. `amount` é inteiro > 0.
- Se o produto já está no pedido, soma `amount` ao item existente (`increment`) em vez de criar outra linha em `items`.
- Retorna o item: `{ id, amount, product: { id, name, description, price, banner } }`.
- Erros: `404 Order not exists`, `400 Order already sent`, `404 Product not exists`, `400 Product is disabled`, `400` (validação de schema).

**`DELETE /orders/:order_id/items/:item_id`**

- Remove o item inteiro (independente de `amount`). O item precisa pertencer ao pedido informado.
- Retorna o item removido.
- Erros: `404 Order not exists`, `400 Order already sent`, `404 Item not exists`.

**`PATCH /orders/:order_id/send`**

- Atualiza `draft` para `false`.
- Retorna `{ id, table, name, status, draft, createdAt }`.
- Erros: `404 Order not exists`, `400 Order already sent`, `400 Order has no items`.

**`PATCH /orders/:order_id/finish`**

- Atualiza `status` para `true`.
- Retorna `{ id, table, name, status, draft, createdAt }`.
- Erros: `404 Order not exists`, `400 Order has not been sent yet`, `400 Order already finished`.

**`DELETE /orders/:order_id`**

- Remove o pedido do banco (hard delete); os itens saem junto pelo `onDelete: Cascade`.
- Retorna o pedido removido `{ id, table, name, status, draft, createdAt }`.
- Erros: `404 Order not exists`, `400 Order already sent` (pedido enviado não pode ser deletado).

---

## 7. Middlewares

### 7.1 Globais (`src/server.ts`)

| Middleware                 | Função                                                                                                                                                                                                                        |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `express.json()`           | Parse de body JSON.                                                                                                                                                                                                           |
| `cors()`                   | CORS liberado para todas as origens (sem configuração restritiva ainda).                                                                                                                                                      |
| **Error handler** (4 args) | Último middleware. Se `res.headersSent`, delega. Define `statusCode` = `error.statusCode` quando `error instanceof AppError`, senão `500`. Retorna `{ message, stack }` — `stack` apenas quando `NODE_ENV === "development"`. |

### 7.2 De rota (`src/middlewares/`)

#### `isAuthenticated`

- Lê `Authorization: Bearer <token>`.
- `verify(token, JWT_SECRET)` → extrai `sub` e grava em `req.userId`.
- Falhas: `401 Token not provided` (sem header), `401 Invalid token` (verify lança).
- Não é `async` (retorna direto).

#### `isAdmin`

- Requer `req.userId` já populado (deve vir **depois** de `isAuthenticated`).
- Carrega o usuário via `new User().get(userId)`.
- Falhas: `401 User not authenticated`, `404 User not found`, `403 Access denied` (se `role !== "ADMIN"`).

#### `sessionRateLimiter`

- `express-rate-limit`: janela de `15 min`, limite de `10` requisições por IP.
- `standardHeaders: true`, `legacyHeaders: false`.
- Resposta ao exceder: `{ message: "Too many login attempts, please try again later" }` (HTTP 429).
- Aplicado apenas em `POST /session`.

#### `validateSchema(schema)`

- Factory que recebe um `ZodType` e retorna um middleware.
- Executa `schema.parseAsync({ body, query, params })`.
- Em `ZodError`: `400` com `{ error: "Validation error", details: [{ field, message }] }`, em que `field` é o caminho do erro (ex.: `body.amount`, `params.order_id`).
- Outros erros: `500 { error: "Internal server error" }`.
- **Observação:** os schemas envelopam os campos em `{ body: {...} }`, então a validação cobre `req.body`; `query`/`params` passam livres se o schema não os declarar.

#### `upload` (multer, `src/configs/multer.ts`)

- Não é um arquivo em `src/middlewares/`, mas é instanciado em `routes.ts` (`const upload = multer(uploadConfig)`) e usado como middleware de rota via `upload.single("image")`.
- `storage: multer.memoryStorage()` — arquivo fica em `req.file.buffer`, sem tocar disco (necessário para o upload em stream ao Cloudinary).
- `limits.fileSize`: 4 MB.
- `fileFilter`: aceita apenas `image/jpeg`, `image/jpg`, `image/png`; caso contrário chama `cb(new AppError("Invalid file format...", 400))`, erro que o multer repassa via `next(err)` e cai no error handler global (mesmo tratamento de `AppError` dos Models).
- Deve vir **antes** de `validateSchema` na cadeia, pois é ele quem faz o parse do `multipart/form-data` (sem ele `req.body` chegaria vazio).

### 7.3 Augmentation de tipos

`src/@types/express/index.d.ts` adiciona `userId?: string` à interface `Express.Request`.

---

## 8. Validações de Schema (Zod)

Todos os schemas seguem o formato `z.object({ body: z.object({ ... }) })` para casar com o `validateSchema`.

### 8.1 `src/schemas/userSchema.ts`

**`createUserSchema`** (`POST /users`)

| Campo      | Regras             | Mensagem                                                                                   |
| ---------- | ------------------ | ------------------------------------------------------------------------------------------ |
| `name`     | `string`, `min(3)` | "The name field is required" / "The name field must contain at least 3 letters"            |
| `email`    | `z.email()`        | "The email field must contain a valid email address"                                       |
| `password` | `string`, `min(6)` | "The password field is required" / "The password field must contain at least 6 characters" |

**`authUserSchema`** (`POST /session`)

| Campo      | Regras             | Mensagem                                             |
| ---------- | ------------------ | ---------------------------------------------------- |
| `email`    | `z.email()`        | "The email field must contain a valid email address" |
| `password` | `string`, `min(1)` | "The password field is required"                     |

### 8.2 `src/schemas/categorySchema.ts`

**`createCategorySchema`** (`POST /categories`)

| Campo  | Regras             | Mensagem                                                                                             |
| ------ | ------------------ | ---------------------------------------------------------------------------------------------------- |
| `name` | `string`, `min(3)` | "The name field is required and must be a string" / "The name field must contain at least 3 letters" |

### 8.3 `src/schemas/productSchema.ts`

**`createProductSchema`** (`POST /products`) — valida apenas os campos de texto do `multipart/form-data`; o arquivo (`image`) é tratado à parte pelo multer/controller.

| Campo         | Regras                     | Mensagem                                                                                                            |
| ------------- | -------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `name`        | `string`, `min(5)`         | "The name field is required and must be a string" / "The name field must contain at least 5 letters"                |
| `price`       | `string`, `regex(/^\d+$/)` | "The price field is required and must be a string" / "The price field must contain only numbers"                    |
| `description` | `string`, `min(10)`        | "The description field is required and must be a string" / "The description field must contain at least 10 letters" |
| `category_id` | `string`                   | "The categoryId field is required and must be a string"                                                             |

> `price` é validado como string numérica (formato de `multipart/form-data`) e convertido para `Int` (centavos) no `ProductController.store` antes de chegar ao Model.

**`listProductsSchema`** (`GET /products`)

| Campo (query) | Regras                              | Mensagem                                             |
| ------------- | ----------------------------------- | ---------------------------------------------------- |
| `disabled`    | `enum(["true", "false"])`, opcional | "The disabled query param must be 'true' or 'false'" |

> `disabled` é totalmente opcional e **sem default** no schema (o `validateSchema` descarta o resultado do `parseAsync` de qualquer forma — só valida, não reescreve `req.query`). Ausência do query param = lista todos os produtos; a leitura condicional e a conversão string → boolean ficam no `ProductController.index`, e o filtro condicional do Prisma (`where`) fica no `Product.list`.

**`disableProductSchema`** (`DELETE /products/:product_id`)

| Campo (params) | Regras   | Mensagem                                                |
| -------------- | -------- | ------------------------------------------------------- |
| `product_id`   | `string` | "The product_id param is required and must be a string" |

**`listProductsByCategorySchema`** (`GET /categories/:category_id/products`)

| Campo (params) | Regras   | Mensagem                                                 |
| -------------- | -------- | -------------------------------------------------------- |
| `category_id`  | `string` | "The category_id param is required and must be a string" |

### 8.4 `src/schemas/orderSchema.ts`

**`createOrderSchema`** (`POST /orders`)

| Campo   | Regras                  | Mensagem                                                                                        |
| ------- | ----------------------- | ----------------------------------------------------------------------------------------------- |
| `table` | `z.int()`, `positive()` | "The table field is required and must be an integer" / "The table field must be greater than 0" |
| `name`  | `string`, `min(1)`      | "The name field is required and must be a string" / "The name field must not be empty"          |

> `table` chega como número no JSON (não é multipart), então é validado direto como inteiro, sem conversão no controller. `name` é opcional no banco (`String?`), mas obrigatório na criação via API.

**`listOrdersSchema`** (`GET /orders`)

| Campo (query) | Regras                              | Mensagem                                          |
| ------------- | ----------------------------------- | ------------------------------------------------- |
| `draft`       | `enum(["true", "false"])`, opcional | "The draft query param must be 'true' or 'false'" |

**`orderParamsSchema`** (`GET /orders/:order_id`, `PATCH .../send`, `PATCH .../finish`, `DELETE /orders/:order_id`)

| Campo (params) | Regras   | Mensagem                                              |
| -------------- | -------- | ----------------------------------------------------- |
| `order_id`     | `string` | "The order_id param is required and must be a string" |

**`addItemSchema`** (`POST /orders/:order_id/items`)

| Campo               | Regras                  | Mensagem                                                                                           |
| ------------------- | ----------------------- | -------------------------------------------------------------------------------------------------- |
| `order_id` (params) | `string`                | "The order_id param is required and must be a string"                                              |
| `product_id`        | `string`, `min(1)`      | "The product_id field is required and must be a string" / "The product_id field must not be empty" |
| `amount`            | `z.int()`, `positive()` | "The amount field is required and must be an integer" / "The amount field must be greater than 0"  |

**`removeItemSchema`** (`DELETE /orders/:order_id/items/:item_id`)

| Campo (params) | Regras   | Mensagem                                              |
| -------------- | -------- | ----------------------------------------------------- |
| `order_id`     | `string` | "The order_id param is required and must be a string" |
| `item_id`      | `string` | "The item_id param is required and must be a string"  |

---

## 9. Tratamento de Erros

- **`AppError`** (`src/errors/AppError.ts`): estende `Error`, adiciona `statusCode` (default `400`). Usada nos Models para erros de domínio.
- Os **Models** lançam `AppError`; os **controllers não usam try/catch** — o erro propaga até o error handler global do Express 5 (que captura rejeições de handlers async automaticamente).
- Os **middlewares** (`isAuthenticated`, `isAdmin`, `validateSchema`) respondem diretamente com `res.status(...).json(...)` em vez de lançar.

**Códigos usados atualmente:**

| Código | Situação                                                          |
| ------ | ----------------------------------------------------------------- |
| `400`  | Erro de validação Zod / `AppError` genérico.                      |
| `401`  | Token ausente/inválido, senha incorreta, usuário não autenticado. |
| `403`  | Acesso negado (não-admin em rota ADMIN).                          |
| `404`  | Usuário/recurso não encontrado.                                   |
| `409`  | Conflito (email ou categoria já existente).                       |
| `429`  | Rate limit excedido.                                              |
| `500`  | Erro interno não tratado.                                         |

---

## 10. Segurança e Autenticação

- **Senhas:** hash `bcryptjs` com cost factor `8`. Nunca retornadas nas respostas (Models usam `select` explícito).
- **JWT:** assinado com `JWT_SECRET` (HMAC). `expiresIn: "30d"`. `subject` = `user.id`; a verificação lê `sub` → `req.userId`.
- **Autorização:** baseada no enum `Role` (`STAFF` | `ADMIN`), checada pelo middleware `isAdmin` (revalida o usuário no banco a cada request, não confia no token para o role).
- **Rate limiting:** apenas no login.
- **CORS:** atualmente aberto (`cors()` sem opções) — restringir origens antes de produção.
- **Pontos de atenção para produção:**
  - `.env` com segredo JWT e credenciais reais não deve ser commitado (já ignorado).
  - Adicionar `helmet`, CORS restritivo e HTTPS.
  - `validateSchema` não valida `params`/`query` a menos que declarados.

---

## 11. Como Rodar

```bash
cd backend
npm install
cp .env.example .env          # criar e preencher (arquivo ainda não existe no repo)
npx prisma migrate dev        # aplica migrations e gera o client
npm run dev                   # sobe em http://localhost:3333
```

Pré-requisitos: Node `>=24` (para `--experimental-strip-types`), PostgreSQL rodando e acessível via `DATABASE_URL`.

---

## 12. Estado Atual / Próximos Passos

- ✅ Infra: TS+ESM sem build, Prisma v7 + adapter-pg, ESLint/Prettier, error handling central.
- ✅ Auth completa (registro, login, `/me`, middleware admin).
- ✅ Categoria: criação (`POST /categories`) e listagem (`GET /categories`).
- ✅ Produto: criação com upload de imagem (`POST /products`), listagem com filtro por `disabled` (`GET /products`), listagem por categoria (`GET /categories/:category_id/products`) e desativação/soft delete (`DELETE /products/:product_id`).
- ✅ Pedido: fluxo completo (criação, listagem, detalhe, adicionar/remover item, enviar, finalizar e deletar rascunho).
- ⏳ Falta: detalhe de produto individual.
- ⏳ Sem camada de testes (`npm test` é placeholder).
- ⏳ Controllers instanciam Models a cada método (`new User()` / `new Category()`) — candidato a refatoração para injeção/instância única.
