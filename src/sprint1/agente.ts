// Módulo do agente — Sprint 1
//
// Este arquivo é o "esqueleto" do seu primeiro agente sob harness.
// No Sprint 1 você não vai chamar de fato um LLM — vai SIMULAR.
// O foco é construir a CAMADA DE CONTROLE em volta, não a inteligência.
//
// TAREFA (Sprint 1, Lab D):
//   1. Implementar `proporAcao()` que recebe uma intenção do "agente"
//      e devolve uma proposta estruturada (não executa nada).
//   2. Implementar `executarSeAprovado()` que recebe a proposta e só
//      executa se o motor determinístico (em motor.ts) liberar.
//   3. As funções devem ser PURAS e tipadas — nada de `any`.

export type Acao =
  | { tipo: "rodar_comando"; comando: string }
  | { tipo: "escrever_arquivo"; caminho: string; conteudo: string }
  | { tipo: "ler_arquivo"; caminho: string };

export type Proposta = {
  intencao: string;
  acao: Acao;
  riscoEstimado: "baixo" | "medio" | "alto";
};

export type Decisao =
  | { resultado: "executado"; saida: string }
  | { resultado: "bloqueado"; motivo: string };

// === SEU CÓDIGO COMEÇA AQUI ===

export function proporAcao(_intencao: string, _acao: Acao): Proposta {
  throw new Error("Não implementado — você fará no Lab D");
}

export async function executarSeAprovado(_proposta: Proposta): Promise<Decisao> {
  throw new Error("Não implementado — você fará no Lab D");
}

// === SEU CÓDIGO TERMINA AQUI ===
