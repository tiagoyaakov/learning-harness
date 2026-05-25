// Debounce Hook — Lab A do Sprint 4.

export type ChamadaFerramenta = {
  ferramenta: string;
  argumentos: unknown;
};

export type ResultadoVerificacao =
  | { permitido: true }
  | { permitido: false; motivo: string };

export type DebounceHook = {
  verificar: (c: ChamadaFerramenta) => ResultadoVerificacao;
  resetar: () => void;
};

// === SEU CÓDIGO COMEÇA AQUI ===

export function criarDebounceHook(
  _tamanhoJanela: number,
  _maxDuplicatas: number,
): DebounceHook {
  throw new Error("Não implementado — Lab A");
}

// === SEU CÓDIGO TERMINA AQUI ===
