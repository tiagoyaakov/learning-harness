# AGENTS.md — Contrato do Agente

> Padrão aberto compatível com Claude Code, Codex, Cursor e similares.

## SEMPRE

- Leia `CLAUDE.md` antes de qualquer ação.
- Valide tipos com `npm run typecheck` antes de salvar mudanças significativas.
- Mantenha o `src/<sprint>/PLAN.md` atualizado (a partir do Sprint 4).
- Quando ambíguo, **pergunte** ao aluno usando o formato `PAUSA:` definido em `CLAUDE.md`.

## PERGUNTAR PRIMEIRO

- Antes de instalar uma dependência nova (`npm install <pacote>`).
- Antes de criar arquivos fora de `src/`, `tests/` ou `docs/`.
- Antes de modificar `package.json`, `tsconfig.json` ou `docker-compose.yml`.
- Antes de chamar uma API externa que custa dinheiro.

## NUNCA

- Comentar, pular (`.skip`, `.only`) ou deletar testes para forçar passagem.
- Rodar `rm -rf` em caminhos do projeto (apenas `node_modules/` e `dist/` são exceções).
- Fazer commit direto na branch `main`.
- Usar `eslint-disable`, `@ts-ignore`, `@ts-nocheck` ou `any` para silenciar erros.
- Modificar arquivos em `.claude/hooks/` sem o aluno revisar.
- Inventar credenciais ou tokens. Se precisar, pause e peça ao aluno.
