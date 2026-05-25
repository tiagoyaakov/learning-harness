// Webhook + HMAC — Lab B do Sprint 3.
//
// Quando alguém manda mensagem (WhatsApp, Slack, GitHub, etc), o provedor
// dispara um POST HTTP para o seu endpoint. Você precisa:
//   1. VERIFICAR que veio mesmo do provedor (HMAC-SHA256 com chave secreta).
//   2. RESPONDER 200 OK em <4 segundos (senão Meta re-envia ad infinitum).
//   3. ENFILEIRAR o trabalho real (não processar inline).
//
// TAREFA (Lab B):
//   Implementar verificarAssinatura() com comparação em tempo constante
//   (proteção contra timing attacks).

export type WebhookPayload = {
  rawBody: Buffer;             // corpo bruto recebido — não pode ter sido parseado
  signature: string;           // header "x-hub-signature-256: sha256=..."
  segredo: string;             // chave compartilhada (env var)
};

// === SEU CÓDIGO COMEÇA AQUI ===

export function verificarAssinatura(_p: WebhookPayload): boolean {
  throw new Error("Não implementado — Lab B");
}

// === SEU CÓDIGO TERMINA AQUI ===
