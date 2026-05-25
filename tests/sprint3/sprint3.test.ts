import { describe, it, expect, vi } from "vitest";
import { createHmac } from "node:crypto";
import { verificarAssinatura } from "../../src/sprint3/webhook.js";
import {
  classificarErro,
  calcularBackoff,
  tentar,
  type ResultadoTentativa,
} from "../../src/sprint3/queue.js";
import { criarDebouncer } from "../../src/sprint3/debouncer.js";

// =============================================================================
//  LAB B — WEBHOOK + HMAC
// =============================================================================

describe("Lab B — Webhook HMAC", () => {
  const segredo = "minha_chave_secreta_2026";
  const body = Buffer.from('{"event":"message","text":"oi"}');

  function assinar(b: Buffer): string {
    const h = createHmac("sha256", segredo);
    h.update(b);
    return "sha256=" + h.digest("hex");
  }

  it("aceita assinatura válida", () => {
    const ok = verificarAssinatura({
      rawBody: body,
      signature: assinar(body),
      segredo,
    });
    expect(ok).toBe(true);
  });

  it("rejeita assinatura adulterada", () => {
    const ok = verificarAssinatura({
      rawBody: body,
      signature: "sha256=adulterado1234567890",
      segredo,
    });
    expect(ok).toBe(false);
  });

  it("rejeita assinatura sem prefixo sha256=", () => {
    const sig = assinar(body).replace(/^sha256=/, "");
    const ok = verificarAssinatura({
      rawBody: body,
      signature: sig,
      segredo,
    });
    expect(ok).toBe(false);
  });

  it("rejeita corpo alterado mesmo com chave correta", () => {
    const sig = assinar(body);
    const ok = verificarAssinatura({
      rawBody: Buffer.from('{"event":"message","text":"oi MODIFICADO"}'),
      signature: sig,
      segredo,
    });
    expect(ok).toBe(false);
  });
});

// =============================================================================
//  LAB C — QUEUE + RETRY
// =============================================================================

describe("Lab C — Classificação de erros", () => {
  it("400 = permanente", () => {
    expect(classificarErro(400)).toBe("permanente");
  });
  it("401 = permanente", () => {
    expect(classificarErro(401)).toBe("permanente");
  });
  it("429 = transiente", () => {
    expect(classificarErro(429)).toBe("transiente");
  });
  it("503 = transiente", () => {
    expect(classificarErro(503)).toBe("transiente");
  });
  it("422 = permanente (validation error)", () => {
    expect(classificarErro(422)).toBe("permanente");
  });
});

describe("Lab C — Backoff exponencial", () => {
  const cfg = { baseMs: 1000, capMs: 30000, maxTentativas: 3 };

  it("tentativa 1 → ~1000ms", () => {
    const ms = calcularBackoff(1, cfg);
    expect(ms).toBeGreaterThanOrEqual(750);
    expect(ms).toBeLessThanOrEqual(1250);
  });

  it("tentativa 2 → ~2000ms", () => {
    const ms = calcularBackoff(2, cfg);
    expect(ms).toBeGreaterThanOrEqual(1500);
    expect(ms).toBeLessThanOrEqual(2500);
  });

  it("respeita o cap (não excede capMs)", () => {
    const ms = calcularBackoff(20, cfg);
    expect(ms).toBeLessThanOrEqual(cfg.capMs * 1.3);
  });
});

describe("Lab C — Tentar (com retry)", () => {
  it("sucesso na 1ª tentativa → ok:true, tentativas:1", async () => {
    const executor = vi.fn(async (): Promise<ResultadoTentativa> => ({
      tipo: "sucesso",
      valor: "ok",
    }));
    const r = await tentar(executor, { baseMs: 1, capMs: 10, maxTentativas: 3 });
    expect(r.ok).toBe(true);
    expect(r.tentativas).toBe(1);
  });

  it("erro permanente NÃO retenta", async () => {
    const executor = vi.fn(async (): Promise<ResultadoTentativa> => ({
      tipo: "permanente",
      httpStatus: 401,
    }));
    const r = await tentar(executor, { baseMs: 1, capMs: 10, maxTentativas: 3 });
    expect(r.ok).toBe(false);
    expect(r.tentativas).toBe(1);
    expect(executor).toHaveBeenCalledTimes(1);
  });

  it("erro transiente retenta até maxTentativas", async () => {
    const executor = vi.fn(async (): Promise<ResultadoTentativa> => ({
      tipo: "transiente",
      httpStatus: 503,
    }));
    const r = await tentar(executor, { baseMs: 1, capMs: 10, maxTentativas: 3 });
    expect(r.ok).toBe(false);
    expect(r.tentativas).toBe(3);
    expect(executor).toHaveBeenCalledTimes(3);
  });
});

// =============================================================================
//  LAB D — DEBOUNCER
// =============================================================================

describe("Lab D — Debouncer", () => {
  it("3 mensagens rápidas do mesmo user → 1 batch", async () => {
    const deb = criarDebouncer(80);
    const p1 = deb.receber({ userId: "u1", texto: "oi", ts: Date.now() });
    await new Promise(r => setTimeout(r, 20));
    const p2 = deb.receber({ userId: "u1", texto: "pode", ts: Date.now() });
    await new Promise(r => setTimeout(r, 20));
    const p3 = deb.receber({ userId: "u1", texto: "ajudar?", ts: Date.now() });

    const [r1, r2, r3] = await Promise.all([p1, p2, p3]);

    // exatamente UMA promise resolveu com o batch consolidado
    const resolvidos = [r1, r2, r3].filter(x => x !== null);
    expect(resolvidos.length).toBe(1);
    const batch = resolvidos[0]!;
    expect(batch).toContain("oi");
    expect(batch).toContain("pode");
    expect(batch).toContain("ajudar");
  });

  it("usuários diferentes recebem batches separados", async () => {
    const deb = criarDebouncer(60);
    const p1 = deb.receber({ userId: "u1", texto: "primeiro", ts: Date.now() });
    const p2 = deb.receber({ userId: "u2", texto: "segundo", ts: Date.now() });
    const [r1, r2] = await Promise.all([p1, p2]);
    expect(r1).toBe("primeiro");
    expect(r2).toBe("segundo");
  });
});
