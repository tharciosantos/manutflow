# Migrations — ManutFlow

Este diretório passou a versionar o schema do banco (AUD-02). Antes dele, tabelas,
RLS, triggers e FKs existiam apenas no painel do Supabase — foi por isso que o
vazamento cross-tenant (AUD-01) não foi notado.

## Arquivos

| Arquivo | O que é | Quando rodar |
|---|---|---|
| `migrations/0000_baseline.sql` | Baseline idempotente do schema já existente (tabelas, CHECKs, FKs, triggers, índices, RLS de `profiles`, bucket). Só **adiciona** o que falta. | Ambientes novos (staging/CI/dev). Em produção é seguro, mas não obrigatório. |
| `migrations/0001_rls_hardening.sql` | Habilita RLS nas 3 tabelas, cria as políticas de dono, remove os GRANTs do `anon` e bloqueia OS apontando para equipamento de outro usuário. | **Aplicado em 2026-10-19.** |
| `migrations/0002_drop_legacy_policies.sql` | Remove políticas legadas permissivas (`to public using (true)`) que se somavam às de dono, e recria apenas as de dono. | **Aplicado em 2026-10-19.** |
| `migrations/0003_update_service_order_rpc.sql` | RPC `update_service_order`: atualiza status/prazo e grava o histórico na mesma transação. | **Aplicado em 2026-10-19** (validado manualmente). |
| `migrations/0004_storage_hardening.sql` | Torna o bucket `equipment-photos` **privado**, define limites de tamanho/MIME e cria as políticas de dono no Storage. | **Aplicado em 2026-10-24.** |
| `migrations/0005_storage_policies_cleanup.sql` | Remove **todas** as políticas de `storage.objects` que não sejam as de dono. Necessária porque o filtro da `0004` só alcançava políticas com expressão `true`, e o template do Supabase usa `bucket_id = '…'`. | **Aplicado em 2026-10-24** (validado em produção). |
| `migrations/0006_keep_alive.sql` | Cria a tabela técnica `public.keep_alive` (1 linha) com RLS ativa, sem acesso para `anon`/`authenticated` e acesso restrito a `service_role`. | **Aplicado em 2026-11-12** (validado manualmente). |
| `migrations/0007_history_on_create.sql` | Trigger `service_orders_log_created` grava o evento `created` em `service_order_history` na mesma transação do INSERT da ordem, e faz backfill das ordens existentes. | **Aplicado em 2026-11-24** (auditado: 9 ordens, 9 eventos `created`, 0 duplicata, 0 sem registro). |

## Como aplicar

### Opção A — SQL Editor (mais rápido, sem CLI)

1. Abra o projeto no [Supabase Dashboard](https://supabase.com/dashboard) → **SQL Editor**.
2. Cole o conteúdo inteiro de `migrations/0001_rls_hardening.sql` e execute.
3. Para ambientes novos, rode `0000_baseline.sql` primeiro.

### Opção B — CLI (recomendado a partir de agora)

```bash
supabase init            # apenas se ainda não existir supabase/config.toml
supabase link --project-ref <PROJECT_REF>
supabase db push         # aplica 0000 (idempotente) e 0001
supabase db pull         # gera o baseline canônico para substituir 0000
```

## Verificação obrigatória após aplicar

**No banco** — deve retornar 3 linhas com `rowsecurity = true`:

```sql
select relname, relrowsecurity
  from pg_class
 where relname in ('equipments', 'service_orders', 'service_order_history');
```

**Pelo cliente** — o Anexo B da `AUDITORIA.md` tem os `curl` prontos. O critério de
aceite é:

| Teste | Esperado antes | Esperado depois |
|---|---|---|
| `anon` → `GET /rest/v1/equipments` | 44 linhas | `401/403` (sem GRANT) |
| JWT do dono → `GET /rest/v1/equipments` | 44 linhas | só as linhas dele |
| JWT → `POST /rest/v1/service_orders` com `equipment_id` alheio | 201 | `401` (42501) |
| App logado (login → dashboard → equipamentos → ordens) | ok | ok — nada muda na UI |

**Para a `0003`** — a função deve existir, estar restrita a `authenticated` e ser
transacional:

```sql
select proname, proacl from pg_proc where proname = 'update_service_order';
```

| Teste (autenticado, ordem própria) | Esperado |
|---|---|
| `select update_service_order('<id>', 'in_progress')` | retorna a linha e cria **1** registro em `service_order_history` |
| `select update_service_order('<id>', 'in_progress')` de novo | retorna a linha e **não** cria histórico (sem mudança) |
| `select update_service_order('<id-alheio-ou-inexistente>', 'closed')` | `null` |
| PATCH pela UI em `/ordens/[id]` | status/prazo mudam e o histórico aparece na tela |

**Para a `0004`** — o bucket precisa ficar privado, com limites e políticas de dono:

```sql
select id, public, file_size_limit, allowed_mime_types
  from storage.buckets where id = 'equipment-photos';
-- esperado: public = false | 5242880 | {image/jpeg,image/png,image/webp}

select policyname, cmd, roles from pg_policies
 where schemaname = 'storage' and tablename = 'objects' order by policyname;
-- esperado: photos_own_select/insert/update/delete, todas para {authenticated}
```

| Teste | Esperado |
|---|---|
| `POST /storage/v1/object/list/equipment-photos` com a chave `anon` | vazio ou erro — sem pastas |
| A mesma chamada com JWT de outro usuário | vazio — não enxerga pasta alheia |
| Abrir uma URL `storage/v1/object/public/equipment-photos/...` | `400`/`404` — bucket privado |
| Upload de foto pela UI e abrir a imagem | `GET /api/photos/...` responde `200` com `Cache-Control: private` |

**Para a `0006`** — tabela técnica isolada para o cron keep-alive:

```sql
select relname, relrowsecurity
  from pg_class
 where relname = 'keep_alive';
-- esperado: 1 linha com relrowsecurity = true

select id, last_ping_at from public.keep_alive;
-- esperado: 1 linha (id = 1)
```

| Teste | Esperado |
|---|---|
| `GET /rest/v1/keep_alive?select=*` com a chave `anon` | `401/403` (sem GRANT) |
| `GET /api/cron/keep-alive` sem `Authorization: Bearer <CRON_SECRET>` | `401` |
| `GET /api/cron/keep-alive` com `Authorization: Bearer <CRON_SECRET>` | `200` e atualiza `last_ping_at` |

**Para a `0007`** — evento `created` no histórico de ordens:

```sql
select tgname, tgenabled
  from pg_trigger
 where tgrelid = 'public.service_orders'::regclass
   and tgname = 'service_orders_log_created';
-- esperado: 1 linha com tgenabled = 'O'

select count(*) filter (where h.cnt = 1) as com_um,
       count(*) filter (where h.cnt > 1) as com_duplicata,
       count(*) filter (where h.cnt = 0) as sem_registro
  from (
    select so.id,
           (select count(*) from public.service_order_history x
             where x.service_order_id = so.id and x.event_type = 'created') as cnt
      from public.service_orders so
  ) h;
-- esperado: com_duplicata = 0 e sem_registro = 0
```

| Teste | Esperado |
|---|---|
| Criar uma ordem pela UI em `/ordens` e abrir a ficha | Histórico começa com o evento `created` |
| `select event_type, new_status, created_at from public.service_order_history where service_order_id = '<id>' order by created_at` | Primeira linha `created`, com `created_at` igual ao da ordem |
| `select proacl from pg_proc where proname = 'log_service_order_created'` | Sem `EXECUTE` para `authenticated` nem `anon` |

## Rollback

O bloco de rollback está comentado no fim de `0001_rls_hardening.sql`. Use apenas
em emergência: reabre o vazamento.

## Keep-Alive — por que o banco não pode ficar 7 dias parado

O ManutFlow roda em produção contínua num projeto Supabase do **Free Tier**. Esse
plano pausa o projeto após **7 dias sem nenhuma conexão** ao banco, e um projeto
pausado fica fora do ar até ser retomado pelo painel. Como o app permanece aberto
para demonstração, o desenho abaixo mantém o banco ativo sem depender de um único
agendador nem de pagar por um plano superior.

Este documento registra as vias de atividade que existem hoje, por que elas são
assim e o que não pode ser alterado sem reavaliar o risco.

### As vias de atividade

São duas, de propósito independentes. Cada uma sozinha basta para manter o banco
ativo; o desenho assumiu que uma delas pode ficar muda por um tempo.

| Via | Onde está | Frequência | Agendado por |
|---|---|---|---|
| Vercel Cron → `GET /api/cron/keep-alive` | `vercel.json` | `0 12 * * *` (12:00 UTC) | Infraestrutura da Vercel |
| GitHub Actions → `psql 'SELECT 1'` | `.github/workflows/db-keepalive.yml` | `0 4 * * *` (04:00 UTC) | Runners do GitHub |

Além das duas, toda chamada a `GET /api/health` faz uma leitura em
`public.keep_alive`, então o monitor externo de uptime também conta como atividade.

### Por que a `DATABASE_URL` do Actions usa a Session Pooler

O secret `DATABASE_URL` do repositório não é env do app: é uma connection string
PostgreSQL usada pelo `psql` no runner.

| Conexão | Porta | Funciona? | Motivo |
|---|---|---|---|
| Direct (`db.<ref>.supabase.co`) | 5432 | Não | Projetos novos nascem IPv6-only e o runner do GitHub não tem rota IPv6 |
| Transaction Pooler | 6543 | Não | O pgbouncer não mantém a sessão que um `psql` curto precisa |
| **Session Pooler** (`aws-N-<região>.pooler.supabase.com`, usuário `postgres.<ref>`) | 5432 | **Sim** | É a forma suportada de conectar de fora com IPv4 |

O host do pooler carrega a **região** do projeto. Se o projeto for movido de
região, o secret precisa ser atualizado — caso contrário a conexão falha.

### O que quebraria em silêncio

1. **Trocar a `DATABASE_URL` para Direct ou Transaction Pooler.** Parece mais
   limpo, mas o job passa a falhar. Ele falha de forma visível no Actions, mas
   ninguém olha o Actions todos os dias — na prática, é silencioso.
2. **Simplificar o `/api/health` de volta para resposta estática.** O healthcheck
   existe justamente porque a versão antiga respondia `200` sem tocar o banco: o
   monitor de uptime dava "tudo certo" enquanto o banco podia estar pausado. Se
   ele deixar de consultar `public.keep_alive`, o alerta volta a ser um falso positivo.
3. **Remover o `CRON_SECRET` da Vercel.** A rota é *fail-closed*: responde `503`
   sem a env. Não cai em valor padrão — e o UptimeRobot veria a queda.
4. **Apagar a tabela `keep_alive`.** `/api/cron/keep-alive` e `/api/health` leem
   dela. A tabela é técnica (1 linha, sem acesso `anon`/`authenticated`), criada
   pela migration `0006`.

### Como conferir que está vivo

**Última conexão registrada** — cole no SQL Editor do Supabase. A tabela só tem
`id = 1`; se o ping parar, o valor de `horas_desde_o_ping` só cresce.

```sql
SELECT last_ping_at,
       now() - last_ping_at AS tempo_desde_o_ping,
       EXTRACT(EPOCH FROM (now() - last_ping_at)) / 3600::numeric AS horas_desde_o_ping
  FROM public.keep_alive
 WHERE id = 1;
```

**Healthcheck em produção:**

```bash
curl -i https://manutflow.vercel.app/api/health
# esperado: 200 {"status":"ok","message":"API do Manutflow funcionando","database":"ok"}
# 503 = banco ou variáveis indisponíveis
```

**Execuções do backup no GitHub Actions:**

```bash
gh run list --workflow=db-keepalive.yml --limit 5
```

Se as últimas execuções estiverem vermelhas, rode o `SELECT` acima: com o Vercel
Cron ativo ainda há uma via, mas a segunda precisa ser consertada.

### Atraso no Vercel Cron

No plano Free o Vercel Cron **não garante o horário**: a fila pode atrasar. Uma
execução das 12:00 UTC chegando horas depois não é falha — é a fila. O que importa
é que ela aconteceu, e isso se confirma pelo `last_ping_at` acima. Se a defasagem
passar de ~6h de forma recorrente, vale olhar os logs do Cron em
Project → Cron Jobs no painel da Vercel.
