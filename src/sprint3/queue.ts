// Fila + Retry — Lab C do Sprint 3.
//
// Quando uma chamada externa falha, você precisa decidir:
//   - É TRANSIENTE (timeout, 429, 503)? → tenta de novo com backoff
//   - É PERMANENTE (400, 401, 403, 422)? → DLQ direto, não reexecuta

export type ResultadoTentativa =
  | { tipo: "sucesso"; valor: string }
  | { tipo: "transiente"; httpStatus: number }
  | { tipo: "permanente"; httpStatus: number };

export type ConfigRetry = {
  baseMs: number;          // 1000
  capMs: number;           // 30000
  maxTentativas: number;   // 3
};

// === SEU CÓDIGO COMEÇA AQUI ===

export function classificarErro(_httpStatus: number): "transiente" | "permanente" {
  throw new Error("Não implementado — Lab C");
}

export function calcularBackoff(_tentativa: number, _cfg: ConfigRetry): number {
  throw new Error("Não implementado — Lab C");
}

export async function tentar(
  _executor: () => Promise<ResultadoTentativa>,
  _cfg: ConfigRetry,
): Promise<{ ok: boolean; tentativas: number; ultimoStatus?: number }> {
  throw new Error("Não implementado — Lab C");
}

// === SEU CÓDIGO TERMINA AQUI ===
