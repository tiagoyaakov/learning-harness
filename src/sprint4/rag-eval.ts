// RAG Eval — Lab D do Sprint 4.

export type CasoRAG = {
  query: string;
  contextos: string[];   // chunks recuperados
  resposta: string;
};

export type ScoreTriade = {
  contextRelevance: number;  // 0..1
  answerRelevance: number;   // 0..1
  faithfulness: number;      // 0..1
};

// === SEU CÓDIGO COMEÇA AQUI ===

export function avaliarRAG(_c: CasoRAG): ScoreTriade {
  throw new Error("Não implementado — Lab D");
}

// === SEU CÓDIGO TERMINA AQUI ===
