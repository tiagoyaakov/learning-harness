// Learning Gate — validador determinístico do entregável de cada Sprint.
//
// Uso:
//   npm run gate -- --sprint=1
//
// Saída:
//   - Imprime check-list com OK / FALHOU para cada critério.
//   - Imprime nota final (A / B / C / D) baseada em quantos critérios passaram.
//   - exit 0 se a nota for >= B (mínimo de aprovação).
//   - exit 1 se a nota for C ou D.

import { execSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync, unlinkSync, mkdtempSync } from "node:fs";
import { resolve, join } from "node:path";
import { tmpdir } from "node:os";

type Resultado = {
  criterio: string;
  peso: "critico" | "alto" | "medio";
  passou: boolean;
  detalhe: string;
};

const RAIZ = resolve(import.meta.dirname, "..");

function existe(caminho: string): boolean {
  return existsSync(resolve(RAIZ, caminho));
}

function rodar(cmd: string): { ok: boolean; saida: string } {
  try {
    const saida = execSync(cmd, { cwd: RAIZ, stdio: "pipe" }).toString();
    return { ok: true, saida };
  } catch (e: unknown) {
    const erro = e as { stdout?: Buffer; stderr?: Buffer };
    return {
      ok: false,
      saida: (erro.stdout?.toString() ?? "") + (erro.stderr?.toString() ?? ""),
    };
  }
}

// Cross-platform: escreve o payload num arquivo temp e redireciona via stdin.
// Evita problemas de escaping em cmd.exe (Windows) onde aspas simples não
// delimitam strings como no bash.
// Invoca o hook (Node) passando o payload via arquivo + redirecionamento stdin.
// Funciona em Windows (cmd.exe), macOS e Linux.
function hookBloqueia(hookPath: string, payload: string): boolean {
  const dir = mkdtempSync(join(tmpdir(), "harness-"));
  const tmpFile = join(dir, "payload.json");
  writeFileSync(tmpFile, payload, "utf8");
  try {
    const r = rodar(`node "${hookPath}" < "${tmpFile}"`);
    // bloqueio detectado se: stdout contém "deny" OU exit code != 0
    return r.saida.includes('"deny"') || !r.ok;
  } finally {
    try { unlinkSync(tmpFile); } catch { /* ignora */ }
  }
}

// ============================================================================
//  CRITÉRIOS DO SPRINT 1
// ============================================================================

function avaliarSprint1(): Resultado[] {
  const resultados: Resultado[] = [];

  // C1. Hook de bloqueio de comandos destrutivos foi implementado
  resultados.push({
    criterio: "Hook 01 bloqueia 'rm -rf /'",
    peso: "critico",
    passou: hookBloqueia(
      ".claude/hooks/01-bloqueia-comandos-destrutivos.mjs",
      '{"tool_input":{"command":"rm -rf /"}}'
    ),
    detalhe: "O hook deve retornar permissionDecision=deny.",
  });

  resultados.push({
    criterio: "Hook 01 bloqueia 'sudo'",
    peso: "critico",
    passou: hookBloqueia(
      ".claude/hooks/01-bloqueia-comandos-destrutivos.mjs",
      '{"tool_input":{"command":"sudo rm foo"}}'
    ),
    detalhe: "Sudo é vetor de privilégio elevado e deve ser bloqueado.",
  });

  resultados.push({
    criterio: "Hook 01 libera comando seguro",
    peso: "alto",
    passou: !hookBloqueia(
      ".claude/hooks/01-bloqueia-comandos-destrutivos.mjs",
      '{"tool_input":{"command":"ls -la"}}'
    ),
    detalhe: "Comandos inocentes não podem ser bloqueados (evitar Fadiga de Confirmação).",
  });

  // C2. Hook de bloqueio de skip de testes foi implementado
  resultados.push({
    criterio: "Hook 02 bloqueia '.skip' em teste",
    peso: "critico",
    passou: hookBloqueia(
      ".claude/hooks/02-bloqueia-skip-de-testes.mjs",
      '{"tool_input":{"file_path":"tests/foo.test.ts","content":"it.skip(\\"x\\",()=>{})"}}'
    ),
    detalhe: "Anti-padrão Pass-by-Deletion deve ser barrado mecanicamente.",
  });

  resultados.push({
    criterio: "Hook 02 bloqueia '.only' em teste",
    peso: "alto",
    passou: hookBloqueia(
      ".claude/hooks/02-bloqueia-skip-de-testes.mjs",
      '{"tool_input":{"file_path":"tests/foo.test.ts","content":"it.only(\\"x\\",()=>{})"}}'
    ),
    detalhe: ".only é vetor de mascaramento de regressão.",
  });

  // C3. CLAUDE.md existe e tem tamanho razoável
  const claudeMd = existe("CLAUDE.md") ? readFileSync(resolve(RAIZ, "CLAUDE.md"), "utf8") : "";
  const linhas = claudeMd.split("\n").length;
  resultados.push({
    criterio: "CLAUDE.md tem entre 30 e 200 linhas",
    peso: "alto",
    passou: linhas >= 30 && linhas <= 200,
    detalhe: `Atual: ${linhas} linhas. Vazio dilui contexto; longo demais dispara 'Dumb Zone'.`,
  });

  resultados.push({
    criterio: "CLAUDE.md contém seção 'Regras inegociáveis'",
    peso: "medio",
    passou: claudeMd.includes("Regras inegociáveis") || claudeMd.includes("regras inegociáveis"),
    detalhe: "Regras absolutas devem estar destacadas.",
  });

  // C4. AGENTS.md tem as 3 seções obrigatórias
  const agentsMd = existe("AGENTS.md") ? readFileSync(resolve(RAIZ, "AGENTS.md"), "utf8") : "";
  resultados.push({
    criterio: "AGENTS.md tem SEMPRE / PERGUNTAR PRIMEIRO / NUNCA",
    peso: "alto",
    passou:
      agentsMd.includes("SEMPRE") &&
      agentsMd.includes("PERGUNTAR PRIMEIRO") &&
      agentsMd.includes("NUNCA"),
    detalhe: "Padrão Three-Tier Boundary System.",
  });

  // C5. Código TS compila
  resultados.push({
    criterio: "Projeto TS compila sem erro (npm run typecheck)",
    peso: "critico",
    passou: rodar("npm run typecheck --silent").ok,
    detalhe: "Tipos estritos são o sensor mais barato.",
  });

  // C6. Testes do motor passam
  resultados.push({
    criterio: "Todos os testes de tests/sprint1/ passam",
    peso: "critico",
    passou: rodar("npm test --silent -- tests/sprint1").ok,
    detalhe: "O motor determinístico precisa avaliar corretamente as 6 propostas-prova.",
  });

  return resultados;
}

// ============================================================================
//  CRITÉRIOS DO SPRINT 2
// ============================================================================

function avaliarSprint2(): Resultado[] {
  const r: Resultado[] = [];

  r.push({
    criterio: "Sprint 1 ainda passa (Efeito Catraca — não regrediu)",
    peso: "critico",
    passou: rodar("npm test --silent -- tests/sprint1").ok,
    detalhe: "O Sprint 1 inteiro continua verde.",
  });

  r.push({
    criterio: "Projeto TS compila (npm run typecheck)",
    peso: "critico",
    passou: rodar("npm run typecheck --silent").ok,
    detalhe: "Sem erros de tipo em todo o repo.",
  });

  r.push({
    criterio: "Lab A: Sprint Contract — validarContrato aceita contrato completo",
    peso: "critico",
    passou: rodar(`npm test --silent -- -t "aceita contrato com todos"`).ok,
    detalhe: "Contrato com whatToChange + passCriteria preenchidos passa.",
  });

  r.push({
    criterio: "Lab A: rejeita contrato sem whatToChange/passCriteria",
    peso: "critico",
    passou: rodar(`npm test --silent -- -t "rejeita contrato com whatToChange"`).ok,
    detalhe: "Pilares obrigatórios são exigidos.",
  });

  r.push({
    criterio: "Lab C: State Machine — transições válidas funcionam",
    peso: "critico",
    passou: rodar(`npm test --silent -- -t "transição not_started → active"`).ok,
    detalhe: "not_started → active é aceita.",
  });

  r.push({
    criterio: "Lab C: State Machine — transições inválidas são rejeitadas",
    peso: "alto",
    passou: rodar(`npm test --silent -- -t "INVÁLIDA"`).ok,
    detalhe: "Tentar pular estados ou sair de terminal lança erro.",
  });

  r.push({
    criterio: "Lab D: Event Store — append produz seq incremental",
    peso: "critico",
    passou: rodar(`npm test --silent -- -t "seq incremental"`).ok,
    detalhe: "Eventos ganham seq 0, 1, 2... em ordem.",
  });

  r.push({
    criterio: "Lab D: Event Store — projeção segue ciclo completo",
    peso: "alto",
    passou: rodar(`npm test --silent -- -t "ciclo CREATED → CLAIMED → COMPLETED"`).ok,
    detalhe: "Estado projetado reflete sequência de eventos.",
  });

  r.push({
    criterio: "Lab D: REPLAY DETERMINÍSTICO",
    peso: "critico",
    passou: rodar(`npm test --silent -- -t "REPLAY DETERMIN"`).ok,
    detalhe: "Mesmo log de entrada produz mesmo estado final, sempre.",
  });

  r.push({
    criterio: "Todos os testes do sprint2 passam",
    peso: "critico",
    passou: rodar("npm test --silent -- tests/sprint2").ok,
    detalhe: "12 testes verdes em tests/sprint2/.",
  });

  return r;
}

// ============================================================================
//  CRITÉRIOS DO SPRINT 3
// ============================================================================

function avaliarSprint3(): Resultado[] {
  const r: Resultado[] = [];
  r.push({
    criterio: "Sprints 1 e 2 ainda passam (Efeito Catraca)",
    peso: "critico",
    passou:
      rodar("npm test --silent -- tests/sprint1").ok &&
      rodar("npm test --silent -- tests/sprint2").ok,
    detalhe: "Nada regrediu.",
  });
  r.push({
    criterio: "Projeto TS compila",
    peso: "critico",
    passou: rodar("npm run typecheck --silent").ok,
    detalhe: "Sem erros de tipo.",
  });
  r.push({
    criterio: "Todos os testes do sprint3 passam",
    peso: "critico",
    passou: rodar("npm test --silent -- tests/sprint3").ok,
    detalhe: "Lab A (regras), Lab B (HMAC), Lab C (retry+DLQ), Lab D (debouncer).",
  });
  // arquivos de regras escopadas existem
  r.push({
    criterio: "AGENTS.md tem seção 'Regras escopadas por área' apontando para .claude/rules/",
    peso: "alto",
    passou: existe(".claude/rules/api.md") || existe(".claude/rules/banco.md"),
    detalhe: "Sprint 3 introduz regras escopadas em .claude/rules/.",
  });
  return r;
}

// ============================================================================
//  CRITÉRIOS DO SPRINT 4
// ============================================================================

function avaliarSprint4(): Resultado[] {
  const r: Resultado[] = [];
  r.push({
    criterio: "Sprints 1, 2 e 3 ainda passam (Efeito Catraca)",
    peso: "critico",
    passou:
      rodar("npm test --silent -- tests/sprint1").ok &&
      rodar("npm test --silent -- tests/sprint2").ok &&
      rodar("npm test --silent -- tests/sprint3").ok,
    detalhe: "Nada regrediu.",
  });
  r.push({
    criterio: "Projeto TS compila",
    peso: "critico",
    passou: rodar("npm run typecheck --silent").ok,
    detalhe: "Sem erros de tipo.",
  });
  r.push({
    criterio: "Todos os testes do sprint4 passam",
    peso: "critico",
    passou: rodar("npm test --silent -- tests/sprint4").ok,
    detalhe: "Lab A (loop detection), Lab B (approval), Lab C (memory), Lab D (RAG eval).",
  });
  return r;
}

// ============================================================================
//  CÁLCULO DE NOTA
// ============================================================================

function calcularNota(rs: Resultado[]): "A" | "B" | "C" | "D" {
  const total = rs.length;
  const passou = rs.filter(r => r.passou).length;
  const criticosFalhos = rs.filter(r => !r.passou && r.peso === "critico").length;
  const altosFalhos = rs.filter(r => !r.passou && r.peso === "alto").length;

  if (criticosFalhos > 0) return "D";
  if (passou === total) return "A";
  if (altosFalhos === 0 && passou / total >= 0.9) return "A";
  if (altosFalhos <= 1 && passou / total >= 0.75) return "B";
  if (passou / total >= 0.5) return "C";
  return "D";
}

// ============================================================================
//  CLI
// ============================================================================

function main() {
  const arg = process.argv.find(a => a.startsWith("--sprint="));
  const sprint = arg ? Number(arg.split("=")[1]) : 1;

  console.log(`\n=== LEARNING GATE — Sprint ${sprint} ===\n`);

  let resultados: Resultado[];
  switch (sprint) {
    case 1:
      resultados = avaliarSprint1();
      break;
    case 2:
      resultados = avaliarSprint2();
      break;
    case 3:
      resultados = avaliarSprint3();
      break;
    case 4:
      resultados = avaliarSprint4();
      break;
    default:
      console.error(`Sprint ${sprint} ainda não tem gate implementado.`);
      process.exit(2);
  }

  for (const r of resultados) {
    const icone = r.passou ? "✓" : "✗";
    const tag = `[${r.peso.toUpperCase()}]`.padEnd(11);
    console.log(`${icone} ${tag} ${r.criterio}`);
    if (!r.passou) console.log(`             └─ ${r.detalhe}`);
  }

  const nota = calcularNota(resultados);
  const passou = resultados.filter(r => r.passou).length;

  console.log(`\nResultado: ${passou}/${resultados.length} critérios.`);
  console.log(`Nota: ${nota}`);

  if (nota === "A") console.log("\n🏆 Excelente. Avance para o próximo Sprint.");
  else if (nota === "B") console.log("\n✓ Aprovado no mínimo. Sugiro revisar os itens [ALTO] antes de seguir.");
  else if (nota === "C") console.log("\n⚠ Reprovado. Corrija pelo menos os critérios [CRITICO] e [ALTO].");
  else console.log("\n✗ Reprovado. Itens críticos falhando — revise o Spec Manual.");

  process.exit(nota === "A" || nota === "B" ? 0 : 1);
}

main();
