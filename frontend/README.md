# Pizza Planet (Frontend)

Interface web do Pizza Planet. Consome a API do backend (`/backend`), que roda por padrão na porta `3333`.

## Stack

- **Framework:** Next.js `v16` com App Router e Turbopack.
- **UI:** React `v19`.
- **Linguagem:** TypeScript (`strict`).
- **Estilo:** Tailwind CSS `v4`, carregado pelo loader `@tailwindcss/turbopack` (configurado em `next.config.ts`, sem `tailwind.config`).
- **Componentes:** [shadcn/ui](https://ui.shadcn.com) (estilo `radix-nova`, sobre Radix UI), com ícones `lucide-react`. Configuração em `components.json`.
- **Tema claro/escuro:** `next-themes`, seguindo o tema do sistema por padrão.
- **Fontes:** `next/font/google` (Space Grotesk, Inter e JetBrains Mono), expostas como variáveis CSS no layout raiz.
- **Lint:** ESLint `v10` com `eslint-config-next` (`core-web-vitals` + `typescript`).

## Pré-requisitos

- Node.js `>= 20.9`.

## Scripts

```bash
npm install      # instala as dependências
npm run dev      # servidor de desenvolvimento em http://localhost:3000
npm run build    # build de produção
npm run start    # serve o build de produção
npm run lint     # roda o ESLint
```

## Estrutura

```text
src/
├── app/                      # rotas (App Router): cada pasta é um segmento de URL
│   ├── layout.tsx            # layout raiz: <html>, fontes, metadata, CSS global e ThemeProvider
│   ├── page.tsx              # / (redireciona para /login)
│   ├── (main)/               # route group (não entra na URL) das páginas autenticadas
│   │   └── layout.tsx        # aplica o AppShell (fundo, header e coluna de conteúdo)
│   ├── login/
│   │   └── page.tsx          # /login (tela cheia, fora do AppShell)
│   ├── globals.css           # Tailwind, shadcn e tokens do tema (claro e escuro)
│   └── animations.css        # keyframes e classes de animação ppl-*
├── components/
│   ├── ui/                   # componentes do shadcn/ui (gerados pelo CLI)
│   ├── brand/                # identidade visual
│   │   ├── Logo.tsx
│   │   └── Starfield.tsx     # fundo estrelado determinístico (seed)
│   ├── layout/               # estrutura das páginas
│   │   ├── AppShell.tsx      # fundo, AppHeader e <main> centralizado
│   │   ├── AppHeader.tsx
│   │   └── PageHeader.tsx    # eyebrow, título, descrição e ações da página
│   ├── theme/
│   │   ├── ThemeProvider.tsx # wrapper client do next-themes
│   │   └── ThemeToggle.tsx   # botão que alterna entre claro e escuro
│   ├── LoginForm.tsx         # formulário de login (client component)
│   └── IllustratedLoginPanel.tsx
└── lib/
    └── utils.ts              # cn(): junta classes e resolve conflitos do Tailwind
public/                       # arquivos estáticos servidos na raiz (favicon etc.)
```

## Convenções

- **Tema:** use os tokens semânticos do `globals.css` (`bg-background`, `text-foreground`, `bg-card`, `bg-primary`, `text-muted-foreground`, `text-destructive`, `border-border` etc.). Eles mudam de valor entre o tema claro (`:root`) e o escuro (`.dark`), então funcionam nos dois sem `dark:`. Não use hex soltos; se faltar uma cor, crie o token nos dois temas.
- **Cores da marca:** `orbit` e `flare` são fixas nos dois temas e servem só para ilustrações. Para forçar o tema escuro em um trecho (como o painel ilustrado do login), use a classe `dark` no elemento.
- **Fontes:** `font-heading` (Space Grotesk, títulos), `font-sans` (Inter, padrão) e `font-mono` (JetBrains Mono).
- **Acesso:** todas as funcionalidades exigem login. A raiz `/` só redireciona para `/login`.
- **Novas páginas:** crie a rota dentro de `app/(main)/` para herdar o layout base e comece com `<PageHeader />`. Fluxos de tela cheia (como `/login`) ficam fora do grupo.
- **Componentes base:** prefira os do shadcn em `components/ui/` a reescrever estilos de botão, input, label etc. Para adicionar um novo, rode `npx shadcn@latest add <nome>`. Os arquivos de `components/ui/` são gerados pelo CLI (por isso seguem o estilo do shadcn, sem ponto e vírgula); ajustes de visual devem ir preferencialmente no tema ou via `className`, que o `cn` mescla sobrescrevendo as classes conflitantes.
- Componentes são Server Components por padrão. Use `"use client"` apenas quando o componente precisar de estado, efeitos ou eventos do navegador.
- Evite valores não determinísticos (`Math.random()`, `Date.now()`) durante a renderização: o HTML gerado no servidor precisa ser igual ao primeiro render do cliente, senão ocorre erro de hidratação.
- Variáveis de ambiente expostas ao navegador precisam do prefixo `NEXT_PUBLIC_`.
- A geração automática de `AGENTS.md` pelo `next dev` está desligada em `next.config.ts` (`agentRules` e `experimental.agentUpgrade`).
