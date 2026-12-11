# Pizza Planet (Frontend)

Interface web do Pizza Planet. Consome a API do backend (`/backend`), que roda por padrão na porta `3333`.

## Stack

- **Framework:** Next.js `v16` com App Router e Turbopack.
- **UI:** React `v19`.
- **Linguagem:** TypeScript (`strict`).
- **Estilo:** Tailwind CSS `v4`, carregado pelo loader `@tailwindcss/turbopack` (configurado em `next.config.ts`, sem `tailwind.config`).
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
│   ├── layout.tsx            # layout raiz: <html>, fontes, metadata e CSS global
│   ├── page.tsx              # /
│   ├── login/
│   │   └── page.tsx          # /login
│   ├── globals.css           # import do Tailwind
│   └── animations.css        # classes utilitárias ppl-* (fontes e animações)
└── components/               # componentes reutilizáveis
    ├── LoginForm.tsx         # formulário de login (client component)
    └── IllustratedLoginPanel.tsx
public/                       # arquivos estáticos servidos na raiz (favicon etc.)
```

## Convenções

- Componentes são Server Components por padrão. Use `"use client"` apenas quando o componente precisar de estado, efeitos ou eventos do navegador.
- Evite valores não determinísticos (`Math.random()`, `Date.now()`) durante a renderização: o HTML gerado no servidor precisa ser igual ao primeiro render do cliente, senão ocorre erro de hidratação.
- Variáveis de ambiente expostas ao navegador precisam do prefixo `NEXT_PUBLIC_`.
- A geração automática de `AGENTS.md` pelo `next dev` está desligada em `next.config.ts` (`agentRules` e `experimental.agentUpgrade`).
