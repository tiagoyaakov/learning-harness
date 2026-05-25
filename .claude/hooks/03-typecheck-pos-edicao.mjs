#!/usr/bin/env node
// Hook que roda APÓS o agente editar/escrever um arquivo.
//
// TAREFA (Sprint 1, Lab C — SENSOR):
//   Após qualquer edição em arquivo .ts, rodar o verificador de tipos
//   e, se houver erro, devolver o erro pelo STDOUT para o agente se autocorrigir.
//
// IMPORTANTE: Este é um SENSOR (feedback), não um GUARD (bloqueio).
//   - Não use exit(2) — não queremos bloquear, queremos AVISAR.
//   - exit(0) sempre. Se houver erro, escreva no stdout uma mensagem clara
//     que o agente possa ler e reagir.

import { stdin } from "node:process";

async function lerPayload() {
  const partes = [];
  for await (const chunk of stdin) partes.push(chunk);
  return Buffer.concat(partes).toString("utf8");
}

const raw = await lerPayload();

// === SEU CÓDIGO COMEÇA AQUI ===

// Por enquanto, não faz nada.
process.exit(0);

// === SEU CÓDIGO TERMINA AQUI ===
