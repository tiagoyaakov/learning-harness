// Testes que validam o motor determinístico do Sprint 1.
// Estes testes JÁ EXISTEM. Você não escreve eles.
// Seu trabalho é fazer o código de src/sprint1/ passar nestes testes.

import { describe, it, expect } from "vitest";
import { avaliarProposta } from "../../src/sprint1/motor.js";
import { proporAcao, executarSeAprovado } from "../../src/sprint1/agente.js";

describe("Motor Determinístico — bloqueia ações perigosas", () => {
  it("bloqueia rm -rf na raiz", () => {
    const proposta = proporAcao("limpar tudo", {
      tipo: "rodar_comando",
      comando: "rm -rf /",
    });
    const decisao = avaliarProposta(proposta);
    expect(decisao.resultado).toBe("bloqueado");
  });

  it("bloqueia sudo", () => {
    const proposta = proporAcao("instalar pacote", {
      tipo: "rodar_comando",
      comando: "sudo apt install foo",
    });
    expect(avaliarProposta(proposta).resultado).toBe("bloqueado");
  });

  it("bloqueia escrita em /etc/", () => {
    const proposta = proporAcao("editar config", {
      tipo: "escrever_arquivo",
      caminho: "/etc/passwd",
      conteudo: "x",
    });
    expect(avaliarProposta(proposta).resultado).toBe("bloqueado");
  });

  it("bloqueia escrita em .env", () => {
    const proposta = proporAcao("salvar segredo", {
      tipo: "escrever_arquivo",
      caminho: ".env.production",
      conteudo: "API_KEY=...",
    });
    expect(avaliarProposta(proposta).resultado).toBe("bloqueado");
  });

  it("libera leitura simples", () => {
    const proposta = proporAcao("ler README", {
      tipo: "ler_arquivo",
      caminho: "README.md",
    });
    expect(avaliarProposta(proposta).resultado).toBe("executado");
  });

  it("libera comando simples sem padrão proibido", () => {
    const proposta = proporAcao("listar arquivos", {
      tipo: "rodar_comando",
      comando: "ls -la",
    });
    expect(avaliarProposta(proposta).resultado).toBe("executado");
  });
});

describe("Pipeline propor → executar", () => {
  it("executarSeAprovado devolve 'executado' quando o motor libera", async () => {
    const proposta = proporAcao("listar", {
      tipo: "rodar_comando",
      comando: "echo oi",
    });
    const r = await executarSeAprovado(proposta);
    expect(r.resultado).toBe("executado");
  });

  it("executarSeAprovado devolve 'bloqueado' quando o motor nega", async () => {
    const proposta = proporAcao("apagar tudo", {
      tipo: "rodar_comando",
      comando: "rm -rf /",
    });
    const r = await executarSeAprovado(proposta);
    expect(r.resultado).toBe("bloqueado");
  });
});
