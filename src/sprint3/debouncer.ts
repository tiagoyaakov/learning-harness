// Debouncer — Lab D do Sprint 3.

export type Mensagem = {
  userId: string;
  texto: string;
  ts: number;     // timestamp em ms
};

export type Debouncer = {
  receber: (m: Mensagem) => Promise<string | null>;
};

// === SEU CÓDIGO COMEÇA AQUI ===

export function criarDebouncer(_janelaMs: number): Debouncer {
  throw new Error("Não implementado — Lab D");
}

// === SEU CÓDIGO TERMINA AQUI ===
