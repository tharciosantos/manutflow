# ManutFlow

**CMMS full stack** — controle de ativos, ordens de serviço e prazos para manutenção industrial. Next.js 16, TypeScript, Supabase (PostgreSQL + Auth + Storage) e Tailwind CSS.

[![CI](https://github.com/tharciosantos/manutflow/actions/workflows/ci.yml/badge.svg)](https://github.com/tharciosantos/manutflow/actions/workflows/ci.yml)
[![Next.js 16](https://img.shields.io/badge/Next.js-16-black)](https://nextjs.org)
[![TypeScript strict](https://img.shields.io/badge/TypeScript-strict-blue)](https://www.typescriptlang.org)
[![306 testes](https://img.shields.io/badge/testes-306-green)](#qualidade--testes)

Minha formação técnica em Mecânica e minha experiência com manutenção me levaram a uma pergunta prática. Quando há várias ordens abertas, como identificar o que está atrasado e consultar o que já foi feito em cada equipamento? O ManutFlow reúne prazos, ativos e histórico de intervenções em um só lugar.

[Abrir o ManutFlow](https://manutflow.vercel.app) · [Estudo de caso](https://tharcio-portfolio.vercel.app/projetos/manutflow) · [Decisões de projeto](#decisões-de-projeto)

---

## Demonstração Online

**[manutflow.vercel.app](https://manutflow.vercel.app)** — na entrada, o botão **"Acessar como Gestor (Demo)"** abre
uma sessão com ativos, ordens e histórico já cadastrados. Não precisa de cadastro.

1. Confira no painel quais ordens estão fora do prazo.
2. Abra uma ordem existente e consulte o equipamento, o status e o prazo de atendimento.
3. Consulte o histórico para acompanhar as mudanças registradas.

A sessão é criada no servidor (`POST /api/demo-login`) a partir de credenciais que só
existem no backend: a senha não está no bundle do navegador e pode ser rotacionada
sem redeploy. A rota limita 5 tentativas por IP por minuto.

A landing é navegável sem login, com um simulador das três etapas de uma ordem.

---

## Decisões de Projeto

Escolhas que moldam a arquitetura e que valem uma conversa técnica — cada uma tem um "por quê", não só um "o quê".

| Decisão | O que foi feito | Por quê |
|---|---|---|
| **Isolamento por usuário em duas camadas** | Toda rota filtra por `user_id`, e o banco ainda aplica RLS com políticas de dono | Filtro na aplicação pode ser esquecido numa rota nova; a RLS é a segunda barreira que não depende do código da API |
| **Schema versionado em migrations** | `supabase/migrations` cobre baseline, RLS, RPC, Storage e histórico | O schema nasceu no painel do Supabase, e foi justamente por isso que uma falha de isolamento passou despercebida no começo. Agora toda mudança é SQL revisável |
| **Bucket privado com proxy autenticado** | `GET /api/photos/[...path]` confere sessão e titularidade; não há URL pública do Storage | A foto de um ativo não vaza por link compartilhado, e a exclusão fica sob controle do dono |
| **Keep-alive com duas vias independentes** | Vercel Cron diário e GitHub Actions diário, em horários diferentes; `/api/health` consulta o banco de verdade | O projeto roda num Supabase Free Tier, que pausa após 7 dias sem conexão. O healthcheck antigo era estático e dava falso positivo — o monitor dizia "ok" com o banco já morto. A correção está no [runbook](supabase/README.md#keep-alive--por-que-o-banco-não-pode-ficar-7-dias-parado) |

Vale registrar também um limite conhecido: o rate limiting é em memória, por instância. Em serverless não é um limite global — é uma mitigação, não um controle de abuso de rede.

---

## Funcionalidades

### Landing e demonstração interativa (pública)

- **Simulador de ordem de serviço** — as três etapas de uma ordem (*Aberta, Em Andamento, Concluída*) com ficha técnica, patrimônio do ativo e registro de status, sem login.
- **Renderização no servidor** — `/` decide no servidor entre landing e dashboard, então o HTML inicial já vem completo e a landing é indexável.

### Dashboard operacional

- **Ação primeiro (SLAs e urgências)** — prazos críticos (*atrasadas*, *vencem hoje* e *próximos 7 dias*, com atalho de 1 clique para o filtro correspondente em `/ordens`), ordens com prazo mais urgente e distribuição por prioridade no topo do painel.
- **KPIs, histórico e gráfico semestral** — totais de equipamentos, ordens abertas e concluídas, últimas atividades e volume mensal em Recharts (carregado sob demanda para não pesar na landing).
- **Tema operacional claro e escuro** — interface neutra e densa com tokens CSS centralizados (`next-themes`, modo escuro por padrão com alternador no cabeçalho) e cores semânticas reservadas a status, prioridade e alertas.
- **Busca rápida global (`Ctrl+K`)** — paleta de comandos (`cmdk`) no cabeçalho com navegação rápida, alternância de tema e busca ao vivo por equipamentos (patrimônio/nome) e ordens de serviço.
- **Feedback instantâneo por toast** — confirmações e alertas temáticos (`sonner`) em trocas inline de status, prazos, cadastros, edições e exclusões.
- **Recarga ao voltar para a aba** (`visibilitychange`).

### Equipamentos

- **Tabela densa no desktop e cards no mobile** — visão tabular alinhada em `lg:` com busca textual (nome, patrimônio, localização), filtro de status (`@radix-ui/react-select`), CRUD por modal e paginação server-side.
- **Fotos privadas** — JPEG/PNG/WebP até 5 MB no Supabase Storage, exibidas pelo proxy autenticado.
- **Ficha do ativo** em `/equipamentos/[id]`, com as ordens vinculadas; exclusão bloqueada enquanto houver ordem (`ON DELETE RESTRICT`).

### Ordens de serviço

- **Abertura vinculada** a um ativo do próprio usuário, com prioridade e prazo opcional.
- **SLA no fuso** `America/Sao_Paulo`: atrasada, vence hoje, próximos 7 dias ou sem prazo.
- **Tabela densa no desktop e cards no mobile** — visão tabular em `lg:` com atualização inline de status (`@radix-ui/react-select`), filtros combinados e ajuste de prazo pela página `/ordens/[id]`, sempre com registro na linha do tempo.
- **Histórico append-only** — o evento de criação é gravado por trigger, na mesma transação do INSERT.

### Perfil

- Nome, cargo e telefone editáveis; e-mail e data de cadastro somente leitura.

### Segurança & Arquitetura

- **Autenticação SSR com Supabase Auth** — sessão em cookies `httpOnly`, renovada no servidor a cada requisição por `proxy.ts` (a convenção de proxy do Next.js 16, que substitui `middleware.ts`). Nenhum token chega ao `localStorage`.
- **Isolamento em duas camadas** — toda query filtra por `user_id`, e o PostgreSQL ainda aplica RLS com políticas de dono. A segunda barreira não depende de lembrar do filtro na rota nova.
- **Autorização também no schema** — um trigger no banco impede que uma ordem aponte para equipamento de outro usuário (erro `42501`), mesmo que a API tenha um furo.
- **Bucket privado com proxy de imagem** — as fotos de ativo não têm URL pública. `GET /api/photos/[...path]` exige sessão e confere a pasta do dono; link compartilhado não vaza imagem.
- **Validação server-side** em todas as rotas: tipo, tamanho, enum e titularidade. Nunca confia em id vindo do corpo.
- **Evolução transacional** — status e histórico são alterados pela RPC `update_service_order` na mesma transação, com `for update` na linha. Ou registra os dois, ou nenhum.
- **Headers de segurança** em todas as rotas: CSP, `X-Frame-Options: DENY`, HSTS (produção), `Referrer-Policy` e `Permissions-Policy`.
- **Logging estruturado em JSON** — cada erro leva um evento nomeado e um `digest` correlacionável com o log do servidor.
- **Rate limiting** em mutações e upload (10–30 req/min). É em memória, por instância: mitiga abuso casual, não substitui um controle de borda — a limitação está declarada de propósito.

---

## Preview do Sistema

<p align="center">
  <img src="public/previews/preview-landing.png" alt="Landing page do ManutFlow com apresentação e simulador interativo de ordens" width="800" />
  <img src="public/previews/preview-dashboard.png" alt="Dashboard do ManutFlow com indicadores de equipamentos, prazos e gráfico" width="800" />
</p>

---

## Stack Tecnológica

| Camada | Tecnologia |
|---|---|
| Framework | Next.js 16 (App Router, Server Components) |
| Linguagem | TypeScript 5 em modo `strict` |
| Estilização e UI | Tailwind CSS 4, tokens CSS (`next-themes`), `lucide-react`, `@radix-ui/react-select`, `sonner` e `cmdk` |
| Banco | PostgreSQL (Supabase), com RLS e migrations versionadas |
| Auth | Supabase Auth (SSR, sessão em cookies) |
| Storage | Supabase Storage, bucket privado |
| Gráficos | Recharts (carregado sob demanda) |
| Testes | Vitest + Testing Library |
| Qualidade | ESLint 10 (flat config), CI em GitHub Actions |

---

## Banco de Dados

Schema em [`supabase/migrations`](supabase/migrations) (oito migrations, da `0000` à `0007`), com runbook de aplicação, verificação e rollback em [`supabase/README.md`](supabase/README.md).

Quatro tabelas de dados e uma técnica:

| Tabela | Papel |
|---|---|
| `profiles` | Perfil do operador; criado por trigger no signup, `id` = `auth.uid` |
| `equipments` | Ativos; `patrimony_code` único por usuário; `status` com CHECK |
| `service_orders` | Ordens; `equipment_id` com `ON DELETE RESTRICT`, enums para status e prioridade |
| `service_order_history` | Auditoria append-only: sem política de `UPDATE`/`DELETE` na RLS |
| `keep_alive` | Técnica: 1 linha gravada pelo keep-alive; sem acesso `anon`/`authenticated` |

As fotos ficam no bucket privado `equipment-photos` do Supabase Storage, servidas pelo proxy `/api/photos/[...path]`. As decisões que mais moldaram o schema estão em [Decisões de projeto](#decisões-de-projeto).

---

## Como Executar Localmente

**Pré-requisitos:** Node.js 22.23.4+ e um projeto Supabase próprio.

Para ver a landing e o simulador não é preciso banco: `npm run dev` sobe e a página pública
funciona. O app autenticado exige um projeto Supabase próprio e as chaves do `.env.example`.

```bash
git clone https://github.com/tharciosantos/manutflow.git
cd manutflow
npm install
cp .env.example .env.local   # ou: Copy-Item .env.example .env.local (PowerShell)
npm run dev                  # http://localhost:3000
```

`NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY` vêm do painel do Supabase
(**Project Settings → API**) e são lidas por `getSupabaseEnv()` (`src/lib/supabase/env.ts`):
variável ausente, vazia ou com o valor de exemplo do `.env.example` faz o proxy responder
`503` com um log nomeando a que faltou.

### Variáveis de Ambiente

```env
NEXT_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua-chave-anonima
SUPABASE_SERVICE_ROLE_KEY=sua-service-role-key  # só no servidor: upload, remoção de fotos e healthcheck
DEMO_EMAIL=demo@manutflow.com                   # conta usada pelo botão de demonstração
DEMO_PASSWORD=sua-senha-demo                    # só server-side; sem ela, a rota responde 503
CRON_SECRET=seu-segredo-cron                    # só server-side; protege /api/cron/keep-alive
NEXT_PUBLIC_SITE_URL=https://manutflow.vercel.app  # opcional: base de canonical/OG/robots
```

### Banco de dados em um projeto novo

```bash
supabase link --project-ref <PROJECT_REF>
supabase db push        # aplica supabase/migrations
```

Detalhes e verificação em [`supabase/README.md`](supabase/README.md).

---

## Qualidade & Testes

**306 testes** em **35 arquivos**, cobrindo rotas de API, autenticação, cálculo de SLA, rate limiting, storage e componentes de interface.

O CI roda em cada push e pull request para a `main`, em Node 22: lint → testes → build. É o mesmo comando que você roda local:

```bash
npm test              # Vitest, single run
npm run test:watch    # modo watch
npm run lint          # ESLint
npx tsc --noEmit      # tipos, strict
npm run build         # build de produção
```

Não há coverage configurado nem teste de integração contra o PostgreSQL real — a RLS é validada manualmente, pelos roteiros em [`supabase/README.md`](supabase/README.md), e é uma lacuna conhecida e declarada.

---

## Referência técnica

As seções a seguir são consulta, não apresentação — estão aqui porque o código é o produto.

<details>
<summary><strong>Páginas & Rotas</strong></summary>

| Rota | Acesso | Descrição |
|---|---|---|
| `/` | Público / Autenticado | Landing Page para visitantes; Dashboard operacional para usuários logados |
| `/equipamentos` | Autenticado | Gestão de equipamentos com busca, filtro de status, upload e paginação |
| `/equipamentos/[id]` | Autenticado | Ficha do ativo com as ordens de serviço vinculadas |
| `/ordens` | Autenticado | Central de ordens com filtros combinados de status, prioridade e SLA |
| `/ordens/[id]` | Autenticado | Detalhes da ordem, ajuste de prazo e linha do tempo de auditoria |
| `/perfil` | Autenticado | Dados cadastrais do operador |
| `/login` | Público | Autenticação com e-mail/senha e acesso demo em 1 clique |
| `/register` | Público | Criação de conta |

</details>

<details>
<summary><strong>Rotas de API</strong></summary>

| Método | Rota | Descrição |
|---|---|---|
| `GET` | `/api/health` | Consulta `public.keep_alive` (service role); `503` se o banco ou as variáveis falharem |
| `GET` | `/api/dashboard-summary` | Totais, prazos, ordens urgentes e gráfico mensal |
| `GET` | `/api/equipments` | Listagem paginada com filtros e busca |
| `POST` | `/api/equipments` | Cadastro de equipamento |
| `GET` | `/api/equipments/[id]` | Ativo específico e suas ordens |
| `PATCH` | `/api/equipments/[id]` | Edição parcial do equipamento |
| `DELETE` | `/api/equipments/[id]` | Exclusão (bloqueada se houver ordens vinculadas) |
| `GET` | `/api/service-orders` | Listagem paginada com filtros de status, prioridade e prazo |
| `POST` | `/api/service-orders` | Abertura de ordem (valida titularidade do equipamento) |
| `GET` | `/api/service-orders/[id]` | Ordem com ativo vinculado e histórico |
| `PATCH` | `/api/service-orders/[id]` | Atualização de status e/ou prazo com registro no histórico |
| `DELETE` | `/api/service-orders/[id]` | Exclusão da ordem |
| `GET` | `/api/profile` | Dados do perfil autenticado |
| `PATCH` | `/api/profile` | Atualização de nome, cargo e telefone |
| `POST` | `/api/upload` | Upload de imagem (JPEG/PNG/WebP, até 5 MB, 10/min) |
| `DELETE` | `/api/upload` | Remoção de foto no bucket |
| `POST` | `/api/demo-login` | Cria a sessão da conta demo (público, 5 tentativas por IP/min) |
| `GET` | `/api/photos/[...path]` | Serve a foto do bucket privado, exigindo sessão e titularidade |
| `GET` | `/auth/callback` | Troca de código por sessão (OAuth/magic link) |

</details>

<details>
<summary><strong>Estrutura de Pastas</strong></summary>

```
manutflow/
├── src/
│   ├── app/
│   │   ├── api/                   # Route Handlers REST
│   │   ├── auth/callback/         # Troca de código por sessão
│   │   ├── equipamentos/          # Listagem e detalhes de ativos
│   │   ├── ordens/                # Listagem e detalhes de ordens
│   │   ├── perfil/                # Perfil do usuário
│   │   ├── login/ & register/     # Autenticação
│   │   ├── page.tsx               # Landing Page ou Dashboard conforme a sessão
│   │   ├── layout.tsx             # Layout raiz
│   │   └── globals.css            # Tailwind CSS + tema
│   ├── components/
│   │   ├── landing/               # LandingHeader, DemoMaintenanceFlow, FeatureCard
│   │   ├── layout/                # AppShell, AppHeader
│   │   └── ui/                    # Modal, Select, CommandPalette, AppToaster, StatusCard, Pagination, Toolbar, Breadcrumbs
│   ├── features/
│   │   ├── dashboard/             # Overview, métricas de SLA, gráfico e atividades
│   │   ├── equipments/            # Formulários, listagens e config de status
│   │   └── service-orders/        # Gestão de ordens, badges de prazo e histórico
│   ├── lib/
│   │   ├── auth.ts                # Sessão e autenticação das APIs
│   │   ├── validation.ts          # Validação de UUID
│   │   ├── rate-limit.ts          # Rate limiting em memória
│   │   ├── logger.ts              # Logger estruturado em JSON
│   │   ├── equipment-photo-path.ts     # Regras puras de caminho e ownership
│   │   ├── equipment-photo-storage.ts  # Remoção de fotos no bucket (service_role)
│   │   ├── fetch-with-retry.ts    # Retry para chamadas do client
│   │   ├── safe-redirect.ts       # Proteção contra Open Redirect
│   │   └── supabase/              # Clientes Supabase (Browser, Server, Middleware)
│   ├── types/                     # Tipos de domínio (equipment, service-order, profile)
│   └── proxy.ts                   # Proxy do Next.js 16 para renovação de sessão
├── supabase/
│   ├── migrations/                # Schema versionado (baseline + RLS)
│   └── README.md                  # Runbook de migrations
└── public/
    └── previews/                  # Capturas usadas neste README
```

</details>
