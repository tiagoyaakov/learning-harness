// Testes do Sprint 2. Você não escreve — só faz seu agente passar nestes testes.

import { describe, it, expect } from "vitest";
import {
  validarContrato,
  type SprintContract,
} from "../../src/sprint2/sprint-contract.js";
import {
  transicaoValida,
  transitar,
  type Tarefa,
} from "../../src/sprint2/state-machine.js";
import {
  EventStore,
  projetar,
} from "../../src/sprint2/event-store.js";

// =============================================================================
//  LAB A — SPRINT CONTRACT
// =============================================================================

describe("Lab A — Sprint Contract", () => {
  const contratoOK: SprintContract = {
    whatToChange: ["src/api/routes.ts"],
    whatNotToChange: ["src/legacy/**"],
    passCriteria: ["npm test passa"],
    exclusions: ["UI refactor"],
  };

  it("aceita contrato com todos os 4 pilares preenchidos", () => {
    const r = validarContrato(contratoOK);
    expect(r.valido).toBe(true);
    expect(r.faltas).toHaveLength(0);
  });

  it("rejeita contrato com whatToChange vazio", () => {
    const r = validarContrato({ ...contratoOK, whatToChange: [] });
    expect(r.valido).toBe(false);
    expect(r.faltas).toContain("whatToChange");
  });

  it("rejeita contrato sem passCriteria", () => {
    const r = validarContrato({ ...contratoOK, passCriteria: [] });
    expect(r.valido).toBe(false);
    expect(r.faltas).toContain("passCriteria");
  });

  it("aceita contrato com whatNotToChange vazio (campo opcional comportamental)", () => {
    const r = validarContrato({ ...contratoOK, whatNotToChange: [] });
    // OK: ausência de restrição é tratada como 'tudo pode mudar' — apenas alerta
    expect(r.valido).toBe(true);
  });
});

// =============================================================================
//  LAB C — STATE MACHINE
// =============================================================================

describe("Lab C — State Machine", () => {
  it("transição not_started → active é válida", () => {
    expect(transicaoValida("not_started", "active")).toBe(true);
  });

  it("transição active → passing é válida", () => {
    expect(transicaoValida("active", "passing")).toBe(true);
  });

  it("transição not_started → passing é INVÁLIDA (pula active)", () => {
    expect(transicaoValida("not_started", "passing")).toBe(false);
  });

  it("transição passing → qualquer é INVÁLIDA (estado terminal)", () => {
    expect(transicaoValida("passing", "active")).toBe(false);
    expect(transicaoValida("passing", "blocked")).toBe(false);
  });

  it("transitar() retorna nova tarefa com status atualizado", () => {
    const t: Tarefa = { id: "t1", status: "not_started" };
    const novo = transitar(t, "active");
    expect(novo.status).toBe("active");
    expect(novo.id).toBe("t1");
  });

  it("transitar() inválido LANÇA erro (não silencia)", () => {
    const t: Tarefa = { id: "t1", status: "not_started" };
    expect(() => transitar(t, "passing")).toThrow();
  });
});

// =============================================================================
//  LAB D — EVENT STORE
// =============================================================================

describe("Lab D — Event Store", () => {
  it("append() retorna evento com seq incremental", () => {
    const store = new EventStore();
    const e1 = store.append("TASK_CREATED", "agent:planner", { task_id: "t1" });
    const e2 = store.append("TASK_CLAIMED", "agent:coder", { task_id: "t1" });
    expect(e1.seq).toBe(0);
    expect(e2.seq).toBe(1);
  });

  it("readAll() retorna eventos em ordem", () => {
    const store = new EventStore();
    store.append("TASK_CREATED", "agent:planner", { task_id: "t1" });
    store.append("TASK_CLAIMED", "agent:coder", { task_id: "t1" });
    const eventos = store.readAll();
    expect(eventos).toHaveLength(2);
    expect(eventos[0]!.tipo).toBe("TASK_CREATED");
    expect(eventos[1]!.tipo).toBe("TASK_CLAIMED");
  });

  it("projetar() cria task em status TODO no CREATED", () => {
    const store = new EventStore();
    store.append("TASK_CREATED", "agent:planner", { task_id: "t1" });
    const estado = projetar(store.readAll());
    expect(estado.get("t1")?.status).toBe("todo");
  });

  it("projetar() segue ciclo CREATED → CLAIMED → COMPLETED", () => {
    const store = new EventStore();
    store.append("TASK_CREATED", "agent:planner", { task_id: "t1" });
    store.append("TASK_CLAIMED", "agent:coder", { task_id: "t1" });
    store.append("TASK_COMPLETED", "agent:coder", { task_id: "t1" });
    const estado = projetar(store.readAll());
    expect(estado.get("t1")?.status).toBe("done");
  });

  it("REPLAY DETERMINÍSTICO: mesmo log produz mesmo estado final", () => {
    const eventos = [
      { seq: 0, tipo: "TASK_CREATED" as const, actor: "a", payload: { task_id: "t1" }, timestamp: "2026-05-24T10:00:00Z" },
      { seq: 1, tipo: "TASK_CLAIMED" as const, actor: "b", payload: { task_id: "t1" }, timestamp: "2026-05-24T10:01:00Z" },
      { seq: 2, tipo: "TASK_REVISED" as const, actor: "b", payload: { task_id: "t1" }, timestamp: "2026-05-24T10:02:00Z" },
    ];
    const e1 = projetar(eventos);
    const e2 = projetar(eventos);
    expect(JSON.stringify([...e1])).toBe(JSON.stringify([...e2]));
    expect(e1.get("t1")?.revisions).toBe(1);
  });
});
