# AGENTS.md — ManutFlow

## Visão Geral

- Sistema CMMS de gestão de manutenção em Next.js 16.4 (App Router, `src/proxy.ts` no lugar de `middleware.ts`), TypeScript `strict`, React 19, Tailwind CSS v4, `next-themes`, Supabase SSR (PostgreSQL + RLS + Storage privado `equipment-photos`), Recharts e Vitest + Testing Library.
- Node: `>=22.23.4`.

## Comandos de Validação

Rodar antes de commitar/abrir PR (todos com exit code 0):

```bash
npm run build     # next build --webpack (usa --webpack explicitamente)
npm run lint      # ESLint (flat config)
npm test          # Vitest (single run)
npx tsc --noEmit  # TypeScript strict
```

- Dev: `npm run dev` | Watch: `npm run test:watch`.

## Guardrails Críticos

- **RLS + filtro na query:** toda query de dados deve filtrar `.eq('user_id', user.id)` mesmo com RLS ativa; nunca confiar em `user_id`/`equipment_id` do body.
- **`SUPABASE_SERVICE_ROLE_KEY` ignora RLS:** usar apenas server-side (`api/upload`, `api/cron/keep-alive`, `api/health` e `src/lib/equipment-photo-storage.ts`), nunca em `"use client"` nem em `equipment-photo-path.ts`.
- **Segredos e envs:** nunca expor `DEMO_PASSWORD` ou segredos em componentes client; ler envs públicas via `getSupabaseEnv()` (`src/lib/supabase/env.ts`), nunca `process.env.X!`.
- **Banco e migrations:** toda mudança de schema entra como nova migration em `supabase/migrations/` (nunca editar direto no painel) + atualizar `supabase/README.md` se o runbook mudar. `service_orders` não tem `updated_at`; `PATCH /api/service-orders/[id]` delega à RPC `update_service_order`.
- **Storage:** bucket `equipment-photos` é privado; imagens são servidas apenas via `GET /api/photos/[...path]` (nunca URL pública).
- **Gate antes de commit:** após validação automatizada verde, entregar roteiro manual numerado e aguardar aprovação explícita antes de commitar; não aplicar migration nem fazer push/merge por conta própria.

## Referências Sob Demanda

Leia apenas quando a tarefa exigir:

- Runbook de migrations/RLS: `supabase/README.md`
- Template oficial de PR: `.github/PULL_REQUEST_TEMPLATE.md`
- Fluxo Git, Conventional Commits e regras de PR: `.agents/skills/git-pr-workflow/SKILL.md`

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
