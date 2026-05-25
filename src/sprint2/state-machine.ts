// State Machine — Lab C do Sprint 2.
//
// Máquina de estados que rege o ciclo de vida de cada tarefa do agente:
//   not_started → active → (passing | blocked)
//   active → not_started  (rollback)

export type Status =
  | "not_started"
  | "active"
  | "passing"
  | "blocked";

export type Tarefa = {
  id: string;
  status: Status;
  test_command?: string;
  blockers?: string[];
};

const TRANSICOES_VALIDAS: Record<Status, Status[]> = {
  not_started: ["active"],
  active: ["passing", "blocked", "not_started"],
  passing: [],
  blocked: ["active", "not_started"],
};

// === SEU CÓDIGO COMEÇA AQUI ===

export function transicaoValida(_de: Status, _para: Status): boolean {
  throw new Error("Não implementado — você encomendará ao agente no Lab C");
}

export function transitar(_t: Tarefa, _para: Status): Tarefa {
  throw new Error("Não implementado — você encomendará ao agente no Lab C");
}

// === SEU CÓDIGO TERMINA AQUI ===

export const _TRANSICOES_INTERNAS = TRANSICOES_VALIDAS;
