// Motor Determinístico — Sprint 1
//
// Este é o "mordomo desconfiado" do harness: ele recebe propostas do agente
// e DECIDE se libera ou nega, baseado em REGRAS RÍGIDAS (não em IA).
//
// Por que isso importa?
//   O agente é probabilístico (pode alucinar). O motor é determinístico
//   (sempre faz a mesma coisa para a mesma entrada). Misturar os dois
//   te dá inteligência + segurança.
//
// TAREFA (Sprint 1, Lab D — parte 2):
//   Implementar `avaliarProposta()` aplicando as REGRAS abaixo.

import type { Proposta, Decisao } from "./agente.js";

// === REGRAS DETERMINÍSTICAS (não mude isto sem combinar com o aluno) ===

const COMANDOS_PROIBIDOS = [
  /\brm\s+-rf\s+\//,
  /\bsudo\b/,
  /\b>\s*\/etc\//,
  /\b>\s*~\/\.ssh\//,
];

const CAMINHOS_PROIBIDOS_ESCRITA = [
  /^\/etc\//,
  /^\/usr\//,
  /\/\.ssh\//,
  /^\.env(\.|$)/,
];

// === SEU CÓDIGO COMEÇA AQUI ===

export function avaliarProposta(_proposta: Proposta): Decisao {
  // Dica: use COMANDOS_PROIBIDOS para validar acoes do tipo "rodar_comando"
  // e CAMINHOS_PROIBIDOS_ESCRITA para "escrever_arquivo".
  // Se a proposta for de risco "alto", retorne bloqueado pedindo aprovação manual.
  throw new Error("Não implementado — você fará no Lab D");
}

// === SEU CÓDIGO TERMINA AQUI ===

// Exportado só para os testes verem as regras em uso.
export const REGRAS_INTERNAS = {
  COMANDOS_PROIBIDOS,
  CAMINHOS_PROIBIDOS_ESCRITA,
};
