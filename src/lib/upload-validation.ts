// Validation and server-error rules for the upload step of a new envelope,
// and of a new template, which starts the same way. Kept separate from upload-shell.tsx so they can be tested without a browser.

import { truncateToWholeCharacters } from "./text-truncate.ts";
import { MAX_PDF_PAGES } from "./types/domain.ts";

// Matches envelopeTitleSchema in src/lib/schemas/common.ts.
export const ENVELOPE_TITLE_MAX_LENGTH = 160;

export const ENVELOPE_TITLE_REQUIRED_MESSAGE = "Dê um título ao envelope.";
export const ENVELOPE_TITLE_TOO_LONG_MESSAGE = `O título do envelope deve ter no máximo ${String(ENVELOPE_TITLE_MAX_LENGTH)} caracteres.`;
export const ENVELOPE_TITLE_LIMIT_REACHED_MESSAGE = `Limite de ${String(ENVELOPE_TITLE_MAX_LENGTH)} caracteres atingido.`;

// A template's name follows the same rule as an envelope's title
// (templateNameSchema in src/lib/schemas/template.ts).
export const TEMPLATE_NAME_MAX_LENGTH = ENVELOPE_TITLE_MAX_LENGTH;
export const TEMPLATE_NAME_REQUIRED_MESSAGE = "Dê um nome ao modelo.";
export const TEMPLATE_NAME_TOO_LONG_MESSAGE = `O nome do modelo deve ter no máximo ${String(TEMPLATE_NAME_MAX_LENGTH)} caracteres.`;

const DEFAULT_CREATE_ERROR_MESSAGE = "Algo deu errado. Tente novamente.";

const KNOWN_TITLE_SUGGESTIONS: Record<string, string> = {
  "nda-clientbravo-2026.pdf": "NDA - Client Bravo",
  "nda-client-bravo-2026.pdf": "NDA - Client Bravo",
  "vendor-agreement-two-signer.pdf": "Vendor agreement - two signer flow",
};

// Server 400/413 messages that reject the selected PDF itself rather than the
// title or the request transport. Keep these aligned with document-import.ts
// and /api/envelopes without importing Node-only server modules in the browser.
const KNOWN_FILE_REJECTION_MESSAGES = new Set<string>([
  "este pdf é protegido por senha ou criptografado. envie um pdf desbloqueado.",
  "só aceitamos arquivos pdf. envie um pdf válido.",
  "este arquivo passa do limite de 20 mb.",
  `este pdf tem mais de ${String(MAX_PDF_PAGES)} páginas. divida-o em documentos menores.`,
  "não conseguimos ler este pdf. envie um arquivo válido.",
  "este pdf usa um formato não aceito. exporte-o como um pdf padrão.",
  "é preciso enviar um arquivo pdf.",
  "não foi possível ler o envio. escolha o pdf novamente e tente de novo.",
]);

export type EnvelopeCreateFailure = {
  clearSelectedFile: boolean;
  message: string;
  target: "title" | "upload";
};

/** Returns a length error when the trimmed title exceeds the 160-character limit. */
export function getEnvelopeTitleLengthError(title: string): string | null {
  if (title.trim().length > ENVELOPE_TITLE_MAX_LENGTH) {
    return ENVELOPE_TITLE_TOO_LONG_MESSAGE;
  }

  return null;
}

/** Validates an envelope title before submitting a draft upload. */
export function validateEnvelopeTitle(title: string): string | null {
  const trimmedLength = title.trim().length;

  if (trimmedLength === 0) {
    return ENVELOPE_TITLE_REQUIRED_MESSAGE;
  }

  if (trimmedLength > ENVELOPE_TITLE_MAX_LENGTH) {
    return ENVELOPE_TITLE_TOO_LONG_MESSAGE;
  }

  return null;
}

/** Returns a length error when the trimmed template name is too long. */
export function getTemplateNameLengthError(name: string): string | null {
  return name.trim().length > TEMPLATE_NAME_MAX_LENGTH
    ? TEMPLATE_NAME_TOO_LONG_MESSAGE
    : null;
}

/** Validates a template's name before its PDF is uploaded. */
export function validateTemplateName(name: string): string | null {
  return name.trim().length === 0
    ? TEMPLATE_NAME_REQUIRED_MESSAGE
    : getTemplateNameLengthError(name);
}

/** Builds a default envelope title from a PDF filename, capped to 160 chars. */
export function suggestEnvelopeTitle(fileName: string): string {
  const normalizedName = fileName.toLowerCase();
  const knownTitleSuggestion = KNOWN_TITLE_SUGGESTIONS[normalizedName];

  if (knownTitleSuggestion) {
    return knownTitleSuggestion;
  }

  const cleaned = fileName
    .replace(/\.pdf$/i, "")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  return truncateToWholeCharacters(cleaned, ENVELOPE_TITLE_MAX_LENGTH).trim();
}

function classifyTitleFailureMessage(rawMessage: string): string | null {
  // POST /api/templates says what is wrong with a template's name in words
  // of its own.
  if (
    rawMessage === TEMPLATE_NAME_REQUIRED_MESSAGE ||
    rawMessage === TEMPLATE_NAME_TOO_LONG_MESSAGE
  ) {
    return rawMessage;
  }

  const lower = rawMessage.toLowerCase();

  if (
    lower.includes(`<= ${String(ENVELOPE_TITLE_MAX_LENGTH)}`) ||
    lower.includes(`<=${String(ENVELOPE_TITLE_MAX_LENGTH)}`) ||
    lower.includes(`at most ${String(ENVELOPE_TITLE_MAX_LENGTH)}`) ||
    (lower.includes("título") &&
      (lower.includes(String(ENVELOPE_TITLE_MAX_LENGTH)) ||
        lower.includes("too long") ||
        lower.includes("no máximo") ||
        lower.includes("at most")))
  ) {
    return ENVELOPE_TITLE_TOO_LONG_MESSAGE;
  }

  if (
    lower.includes(">=1") ||
    lower.includes(">= 1") ||
    lower.includes("at least 1 character") ||
    lower.includes("expected string") ||
    (lower.includes("título") &&
      (lower.includes("obrigatório") ||
        lower.includes("vazio") ||
        lower.includes("dê um título")))
  ) {
    return ENVELOPE_TITLE_REQUIRED_MESSAGE;
  }

  if (lower.includes("título")) {
    return rawMessage;
  }

  return null;
}

function isFileRejectionMessage(rawMessage: string): boolean {
  const lower = rawMessage.toLowerCase();

  if (KNOWN_FILE_REJECTION_MESSAGES.has(lower)) {
    return true;
  }

  // Matches any server PDF defect message (including future import rules) while
  // keeping non-file errors like "Solicitação de envelope inválida.", "Referência de
  // envio inválida.", "O envio falhou. Tente novamente.", or rate/server errors.
  return (
    /\bpdf\b/.test(lower) ||
    lower.includes("limite de 20 mb") ||
    lower.includes("arquivo passa")
  );
}

/**
 * Classifies a failed POST /api/envelopes (or /api/templates) response so
 * the upload form only clears the selected PDF when the server actually
 * rejected the file itself (issue #210).
 */
export function classifyEnvelopeCreateFailure(input: {
  error: string | null | undefined;
  status: number;
}): EnvelopeCreateFailure {
  const rawMessage = input.error?.trim() ?? "";

  if (input.status === 413) {
    return {
      clearSelectedFile: true,
      message: rawMessage || "Este arquivo passa do limite de 20 MB.",
      target: "upload",
    };
  }

  if (input.status === 400 && rawMessage.length > 0) {
    const titleMessage = classifyTitleFailureMessage(rawMessage);

    if (titleMessage) {
      return {
        clearSelectedFile: false,
        message: titleMessage,
        target: "title",
      };
    }

    if (isFileRejectionMessage(rawMessage)) {
      return {
        clearSelectedFile: true,
        message: rawMessage,
        target: "upload",
      };
    }
  }

  return {
    clearSelectedFile: false,
    message: rawMessage || DEFAULT_CREATE_ERROR_MESSAGE,
    target: "upload",
  };
}
