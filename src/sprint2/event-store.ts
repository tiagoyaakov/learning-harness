// Event Store — Lab D do Sprint 2.
//
// O "diário do agente": log imutável append-only de eventos.

export type EventoTipo =
  | "TASK_CREATED"
  | "TASK_CLAIMED"
  | "TASK_REVISED"
  | "TASK_COMPLETED"
  | "TASK_BLOCKED";

export type Evento = {
  seq: number;
  tipo: EventoTipo;
  actor: string;
  payload: Record<string, unknown>;
  caused_by?: number;
  timestamp: string;
};

export type EstadoTarefa = {
  status: "todo" | "claimed" | "done" | "blocked";
  assigned_to?: string;
  revisions: number;
};

export type EstadoProjeção = Map<string, EstadoTarefa>;

// === SEU CÓDIGO COMEÇA AQUI ===

export class EventStore {
  append(_tipo: EventoTipo, _actor: string, _payload: Record<string, unknown>): Evento {
    throw new Error("Não implementado — Lab D");
  }

  readAll(): Evento[] {
    throw new Error("Não implementado — Lab D");
  }
}

export function projetar(_eventos: Evento[]): EstadoProjeção {
  throw new Error("Não implementado — Lab D");
}

// === SEU CÓDIGO TERMINA AQUI ===
