import { describe, it, expect } from "vitest";
import { criarDebounceHook } from "../../src/sprint4/debounce-hook.js";
import { criarApprovalGate } from "../../src/sprint4/approval.js";
import { avaliarRAG } from "../../src/sprint4/rag-eval.js";

// =============================================================================
//  LAB A — DEBOUNCE HOOK (loop detection)
// =============================================================================

describe("Lab A — DebounceHook", () => {
  it("permite chamadas únicas diferentes", () => {
    const h = criarDebounceHook(3, 2);
    expect(h.verificar({ ferramenta: "ls", argumentos: { dir: "/" } }).permitido).toBe(true);
    expect(h.verificar({ ferramenta: "cat", argumentos: { f: "a.md" } }).permitido).toBe(true);
    expect(h.verificar({ ferramenta: "pwd", argumentos: {} }).permitido).toBe(true);
  });

  it("BLOQUEIA na 2ª duplicata (maxDuplicatas=2)", () => {
    const h = criarDebounceHook(5, 2);
    const c = { ferramenta: "fetch", argumentos: { url: "https://x" } };
    expect(h.verificar(c).permitido).toBe(true);
    const r2 = h.verificar(c);
    expect(r2.permitido).toBe(false);
    if (!r2.permitido) expect(r2.motivo).toContain("fetch");
  });

  it("janela deslizante esquece chamadas antigas", () => {
    const h = criarDebounceHook(3, 2);
    const c = { ferramenta: "fetch", argumentos: { url: "x" } };
    h.verificar(c);
    h.verificar({ ferramenta: "a", argumentos: {} });
    h.verificar({ ferramenta: "b", argumentos: {} });
    h.verificar({ ferramenta: "c", argumentos: {} });
    // Janela=3, 'fetch' saiu — pode chamar de novo sem bloqueio
    expect(h.verificar(c).permitido).toBe(true);
  });

  it("resetar() limpa estado", () => {
    const h = criarDebounceHook(5, 2);
    const c = { ferramenta: "x", argumentos: {} };
    h.verificar(c);
    h.verificar(c); // bloqueia
    h.resetar();
    expect(h.verificar(c).permitido).toBe(true);
  });
});

// =============================================================================
//  LAB B — APPROVAL GATE
// =============================================================================

describe("Lab B — ApprovalGate", () => {
  it("risco baixo é auto-aprovado", async () => {
    const g = criarApprovalGate();
    const d = await g.decidir({ tipo: "leitura", payload: {}, risco: "baixo" });
    expect(d.aprovado).toBe(true);
    if (d.aprovado) expect(d.modo).toBe("auto");
  });

  it("risco médio é auto-aprovado mas logado", async () => {
    const g = criarApprovalGate();
    await g.decidir({ tipo: "escrita_arquivo", payload: { path: "/tmp/x" }, risco: "medio" });
    const logs = g.obterLog();
    expect(logs.length).toBe(1);
    expect(logs[0]!.acao.risco).toBe("medio");
  });

  it("risco alto + resolverExternamente(aprovar) → aprovado", async () => {
    const g = criarApprovalGate();
    const promise = g.decidir(
      { tipo: "delete_db", payload: { table: "users" }, risco: "alto" },
      5000,
    );
    // Simula resolução assíncrona (webhook humano)
    setTimeout(() => {
      const logs = g.obterLog();
      // O log pode ter sido registrado parcialmente; pegamos do último
      const ultimo = logs[logs.length - 1];
      const checkpointId = String(
        (ultimo?.decisao as { aprovado: false; motivo: string })?.motivo ?? "",
      ).match(/checkpoint:([a-z0-9-]+)/)?.[1];
      // No nosso design simplificado, vamos resolver pelo ID "alto-0" determinístico
      g.resolverExternamente(checkpointId ?? "alto-0", true);
    }, 50);

    const d = await promise;
    expect(d.aprovado).toBe(true);
    if (d.aprovado) expect(d.modo).toBe("humano");
  });

  it("risco alto sem resolução em tempo → rejeitado por timeout", async () => {
    const g = criarApprovalGate();
    const d = await g.decidir(
      { tipo: "delete_db", payload: {}, risco: "alto" },
      80,
    );
    expect(d.aprovado).toBe(false);
    if (!d.aprovado) expect(d.motivo.toLowerCase()).toContain("timeout");
  });
});

// =============================================================================
//  LAB D — RAG EVAL
// =============================================================================

describe("Lab D — RAG eval (Tríade)", () => {
  it("resposta GROUNDEADA tem faithfulness alto", () => {
    const r = avaliarRAG({
      query: "Qual a capital do Brasil?",
      contextos: ["A capital do Brasil é Brasília."],
      resposta: "A capital do Brasil é Brasília.",
    });
    expect(r.faithfulness).toBeGreaterThan(0.7);
  });

  it("resposta ALUCINADA tem faithfulness baixo", () => {
    const r = avaliarRAG({
      query: "Qual a capital do Brasil?",
      contextos: ["A capital do Brasil é Brasília."],
      resposta: "A capital do Brasil é Rio de Janeiro e tem 18 milhões de habitantes.",
    });
    expect(r.faithfulness).toBeLessThan(0.5);
  });

  it("contextos IRRELEVANTES dão contextRelevance baixo", () => {
    const r = avaliarRAG({
      query: "Como configurar HMAC?",
      contextos: ["Receita de bolo de cenoura.", "História do Egito antigo."],
      resposta: "Não tenho contexto suficiente.",
    });
    expect(r.contextRelevance).toBeLessThan(0.4);
  });

  it("resposta direta à query tem answerRelevance alto", () => {
    const r = avaliarRAG({
      query: "Qual a capital do Brasil?",
      contextos: ["A capital do Brasil é Brasília."],
      resposta: "Brasília é a capital do Brasil.",
    });
    expect(r.answerRelevance).toBeGreaterThan(0.5);
  });

  it("todos os scores ficam entre 0 e 1", () => {
    const r = avaliarRAG({
      query: "x",
      contextos: ["y"],
      resposta: "z",
    });
    for (const k of ["contextRelevance", "answerRelevance", "faithfulness"] as const) {
      expect(r[k]).toBeGreaterThanOrEqual(0);
      expect(r[k]).toBeLessThanOrEqual(1);
    }
  });
});
