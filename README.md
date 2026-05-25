# learning-harness

> Repositório-base do curso **Engenharia e Arquitetura de Harness para Sistemas Driven AI**.
>
> Você vai construir um harness (cinto de segurança) em volta do seu agente de IA, camada por camada, ao longo de 4 Sprints. Quando terminar, este repositório será um framework de agente robusto que você pode adaptar para qualquer projeto real.

---

## Como funciona

Você é o **arquiteto**. Seu Claude/Gemini é o **pedreiro**. O harness é o **fiscal**.

A cada Sprint, você adiciona uma camada nova. Você **não apaga** nada do que construiu antes — é o **Efeito Catraca**: cada melhoria fica permanente.

| Sprint | Camada que você constrói | Pasta nova |
|---|---|---|
| 1 — Alicerce | Hooks de segurança + governança | `src/sprint1/` |
| 2 — Contrato | Spec viva + log imutável de eventos | `src/sprint2/` |
| 3 — Fluxo | Webhook + Fila com retry + Debouncer | `src/sprint3/` |
| 4 — Inteligência | Loop detector + Approval Gate + RAG eval | `src/sprint4/` |

---

## Pré-requisitos

- **Node.js 20+** (verifique com `node --version`)
- **Conta no Claude.ai ou no Gemini** (seu agente)
- **Git** instalado
- **Editor de código** (recomendamos VS Code)

> Não precisa de Docker para nenhum Sprint (a versão atual roda tudo em Node/memória).

---

## Como começar

```bash
git clone https://github.com/SEU-USUARIO/learning-harness.git
cd learning-harness
npm install
```

Pronto. Agora abra a apostila do curso: o **Sprint 1** te guia.

---

## Comandos importantes

| Comando | Para que serve |
|---|---|
| `npm install` | Instala as dependências (rode uma vez) |
| `npm test` | Roda os testes — vai falhar antes de você completar os Labs |
| `npm run gate -- --sprint=1` | Roda o **Fiscal** do Sprint 1 (rubrica A–D) |
| `npm run gate -- --sprint=2` | Idem para Sprint 2 |
| `npm run gate -- --sprint=3` | Sprint 3 |
| `npm run gate -- --sprint=4` | Sprint 4 |
| `npm run typecheck` | Verifica tipos TypeScript |

---

## Estrutura do repositório

```
learning-harness/
├── CLAUDE.md           ← regras do projeto que TODO agente lê
├── AGENTS.md           ← o que o agente pode/deve/não pode fazer
├── package.json        ← dependências (Node)
├── tsconfig.json
├── .claude/
│   ├── settings.json   ← configuração dos hooks
│   ├── hooks/          ← scripts que interceptam o agente (você vai escrever)
│   └── rules/          ← regras específicas por área
├── src/
│   ├── sprint1/        ← seu código do Sprint 1
│   ├── sprint2/
│   ├── sprint3/
│   └── sprint4/
├── tests/              ← testes que validam seu harness
└── scripts/
    └── learning-gate.ts  ← o Fiscal
```

---

## O fluxo de cada Lab

1. Abra a apostila do curso e leia o conceito.
2. Copie o **template de pedido** que a apostila te dá pronto.
3. Cole no seu Claude/Gemini com este repositório aberto.
4. Quando ele entregar, **abra o arquivo e percorra a checklist** (sem precisar entender cada linha).
5. Se algum item falha, **devolva ao agente** com a mensagem que a apostila te dá.
6. Quando passar na checklist, rode o **Fiscal**: `npm run gate -- --sprint=N`.
7. Escreva uma **Reflexão** curta.

---

## Travou?

Cada Sprint tem uma seção "Travou? Olhe aqui" na apostila com soluções dos problemas mais comuns.

---

## Onde fica a apostila?

A apostila (web) está em: **https://curso-engenharia-harness.vercel.app** (URL será atualizada após deploy).

---

## Licença

MIT. Use à vontade no seu trabalho.
