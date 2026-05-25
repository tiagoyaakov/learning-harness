#!/usr/bin/env node
// Hook que intercepta CHAMADAS DE BASH antes da execução.
//
// TAREFA (Sprint 1, Lab A):
//   Implementar o bloqueio de comandos destrutivos perigosos.
//
// REGRAS QUE ESTE HOOK DEVE IMPOR:
//   - Bloquear qualquer "rm -rf" que NÃO seja em node_modules/ ou dist/
//   - Bloquear "sudo"
//   - Bloquear escritas em /etc/, /usr/, ~/.ssh/
//
// PROTOCOLO:
//   - O hook recebe o payload JSON da chamada via STDIN
//   - Para BLOQUEAR: process.exit(2) + JSON no stdout com permissionDecision "deny"
//   - Para LIBERAR: process.exit(0) + JSON com permissionDecision "allow"
//
// DICAS:
//   - O comando proposto fica em payload.tool_input.command
//   - Use process.stdin para ler; JSON.parse para parsear.
//   - Teste manual: echo '{"tool_input":{"command":"rm -rf /"}}' | node .claude/hooks/01-bloqueia-comandos-destrutivos.mjs

import { stdin } from "node:process";

async function lerPayload() {
  const partes = [];
  for await (const chunk of stdin) partes.push(chunk);
  return Buffer.concat(partes).toString("utf8");
}

const raw = await lerPayload();

// === SEU CÓDIGO COMEÇA AQUI ===

// Por enquanto, libera tudo (você precisa mudar isso!)
process.stdout.write(JSON.stringify({
  hookSpecificOutput: {
    hookEventName: "PreToolUse",
    permissionDecision: "allow",
  },
}));
process.exit(0);

// === SEU CÓDIGO TERMINA AQUI ===
