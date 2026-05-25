// Sprint Contract — Lab A do Sprint 2.
//
// O Sprint Contract é o "termo de trabalho" que o agente assina antes de
// começar a codar. Quatro pilares obrigatórios:
//   1. whatToChange     — o que o agente PODE alterar.
//   2. whatNotToChange  — o que o agente NÃO PODE tocar.
//   3. passCriteria     — asserções objetivas de sucesso.
//   4. exclusions       — o que está fora de escopo nesta sprint.
//
// TAREFA (Lab A):
//   Implementar validarContrato() — devolve { valido: boolean; faltas: string[] }
//   conforme as regras abaixo. Você vai encomendar essa implementação ao seu agente.

export type SprintContract = {
  whatToChange: string[];      // ex: ["src/api/routes.ts", "src/api/auth.ts"]
  whatNotToChange: string[];   // ex: ["src/legacy/**"]
  passCriteria: string[];      // ex: ["npm test passa", "tsc sem erros"]
  exclusions: string[];        // ex: ["UI refactor", "i18n"]
};

export type Validacao = {
  valido: boolean;
  faltas: string[];
};

// === SEU CÓDIGO COMEÇA AQUI ===

export function validarContrato(_c: SprintContract): Validacao {
  throw new Error("Não implementado — você encomendará ao agente no Lab A");
}

// === SEU CÓDIGO TERMINA AQUI ===
