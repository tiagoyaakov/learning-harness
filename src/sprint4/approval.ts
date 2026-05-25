// Approval Gate — Lab B do Sprint 4.

export type Acao = {
  tipo: string;
  payload: Record<string, unknown>;
  risco: "baixo" | "medio" | "alto";
};

export type Decisao =
  | { aprovado: true; modo: "auto" | "humano" }
  | { aprovado: false; motivo: string };

export type ApprovalGate = {
  decidir: (a: Acao, timeoutMs?: number) => Promise<Decisao>;
  resolverExternamente: (checkpointId: string, aprovar: boolean, motivo?: string) => void;
  obterLog: () => Array<{ timestamp: string; acao: Acao; decisao: Decisao }>;
};

// === SEU CÓDIGO COMEÇA AQUI ===

export function criarApprovalGate(): ApprovalGate {
  throw new Error("Não implementado — Lab B");
}

// === SEU CÓDIGO TERMINA AQUI ===
