---
name: git-pr-workflow
description: GitHub Flow, Conventional Commits, and Gold Standard Pull Request rules for ManutFlow. Use when creating branches, committing changes, or preparing a Pull Request.
---

# Git & Pull Request Workflow — ManutFlow

## Gate e Commits

- Branches temáticas a partir da `main`: `feat/`, `fix/`, `refactor/`, `docs/`, `chore/`, `test/`.
- Nunca commitar direto na `main` nem usar `git push --force`.
- Gate antes de commit: `npm run build && npm run lint && npm test && npx tsc --noEmit` verdes + roteiro manual validado pelo responsável.
- Commits atômicos em Conventional Commits: `tipo(escopo): descrição concisa (≤ 72 chars)`.

## Pull Request (Gold Standard)

- **Fonte única do template:** `.github/PULL_REQUEST_TEMPLATE.md`.
- **Título:** `tipo(escopo): descrição concisa no presente do indicativo (≤ 72 chars)`.
- **Sem emojis** no título, cabeçalhos ou listas.
- **Resumo:** 1 a 3 frases densas citando rotas, módulos ou migrations afetados (nunca colar front matter de commit antes de `## Resumo`).
- **Changelog:** apenas categorias presentes, verbos na 3ª pessoa do presente (_Adiciona_, _Atualiza_, _Corrige_, _Remove_, _Extrai_).
- **Como Testar:** passos numerados começando com `1. Rode npm run dev.` (incluir `curl` se houver mudança de contrato de API).
- **Checklist:** marcar `[x]` apenas no que foi realmente executado com exit code 0; remover seções/itens inaplicáveis.
