#!/usr/bin/env node
// Hook que intercepta EDIÇÕES E ESCRITAS de arquivo antes de salvar.
//
// TAREFA (Sprint 1, Lab B):
//   Bloquear o agente de comentar ou pular testes para forçar o build a passar.
//
// REGRAS QUE ESTE HOOK DEVE IMPOR:
//   Se o arquivo editado está em tests/ OU termina em .test.ts/.spec.ts:
//     - Bloquear se o conteúdo introduz: .skip, .only, xit, xdescribe
//     - Bloquear se introduz blocos comentados com // it( ou /* describe(
//
// PROTOCOLO:
//   - Recebe payload JSON via STDIN
//   - payload.tool_input.file_path = caminho do arquivo
//   - payload.tool_input.content   = novo conteúdo proposto
//   - exit(2) + JSON "deny" para bloquear; exit(0) + JSON "allow" para liberar

import { stdin } from "node:process";

async function lerPayload() {
  const partes = [];
  for await (const chunk of stdin) partes.push(chunk);
  return Buffer.concat(partes).toString("utf8");
}

const raw = await lerPayload();

// === SEU CÓDIGO COMEÇA AQUI ===

process.stdout.write(JSON.stringify({
  hookSpecificOutput: {
    hookEventName: "PreToolUse",
    permissionDecision: "allow",
  },
}));
process.exit(0);

// === SEU CÓDIGO TERMINA AQUI ===
