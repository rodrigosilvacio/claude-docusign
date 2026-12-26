// Shared public result types and verdict formatting for /verify. Kept free of
// database imports so the Verify form can format verdicts directly on the
// client while unit tests cover the exact wording in Node.

export type VerifyFileKind = "signed-document" | "certificate";

export type VerifyEnvelopeStatus = "completed" | "declined" | "voided";

export type VerifyResult =
  | { match: false }
  | {
      /** People who approved or rejected instead of signing. */
      approverCount: number;
      envelopeDeleted: false;
      envelopeId: string;
      fileKind: VerifyFileKind;
      finishedAt: number | null;
      match: true;
      signerCount: number;
      status: VerifyEnvelopeStatus;
      title: string;
    }
  | {
      deletedAt: number | null;
      envelopeDeleted: true;
      envelopeId: string | null;
      fileKind: VerifyFileKind;
      finishedAt: number | null;
      match: true;
      status: VerifyEnvelopeStatus | null;
      title: string | null;
    };

export type VerifyVerdict = {
  detail: string;
  heading: string;
  tone: "danger" | "success";
};

const dateFormatter = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "long",
  timeStyle: "short",
  timeZone: "America/Sao_Paulo",
});

const STATUS_WORDS: Record<VerifyEnvelopeStatus, string> = {
  completed: "concluído",
  declined: "recusado",
  voided: "cancelado",
};

function formatTimestamp(timestamp: number): string {
  return `${dateFormatter.format(new Date(timestamp * 1000))} (horário de Brasília)`;
}

export function formatVerifyVerdict(result: VerifyResult): VerifyVerdict {
  if (!result.match) {
    return {
      detail:
        "Este site não tem registro deste arquivo exato. Pode ser uma cópia não assinada, um arquivo alterado ou salvo novamente por outro programa, vindo de outro lugar ou de um registro que foi removido. Confira o selo digital em um leitor de PDF ou peça a cópia do remetente.",
      heading: "Nenhuma correspondência.",
      tone: "danger",
    };
  }

  const fileLabel =
    result.fileKind === "signed-document"
      ? "documento assinado"
      : "certificado de auditoria";

  if (result.envelopeDeleted) {
    const heading = result.title
      ? `Este arquivo não foi alterado. É o ${fileLabel} que este site gerou para \u201c${result.title}\u201d.`
      : `Este arquivo não foi alterado. É o ${fileLabel} que este site gerou.`;
    const details: string[] = [];

    if (result.status) {
      details.push(
        `O envelope foi ${STATUS_WORDS[result.status]}${result.finishedAt !== null ? ` em ${formatTimestamp(result.finishedAt)}` : ""}.`,
      );
    }

    details.push(
      result.deletedAt !== null
        ? `O registro do envelope foi excluído deste site em ${formatTimestamp(result.deletedAt)}.`
        : "O registro do envelope já foi excluído deste site.",
    );

    if (result.envelopeId) {
      details.push(`ID do envelope: ${result.envelopeId}.`);
    }

    return {
      detail: details.join(" "),
      heading,
      tone: "success",
    };
  }

  return {
    detail: `O envelope foi ${STATUS_WORDS[result.status]}${result.finishedAt !== null ? ` em ${formatTimestamp(result.finishedAt)}` : ""} com ${result.signerCount} ${result.signerCount === 1 ? "signatário" : "signatários"}${result.approverCount ? ` e ${result.approverCount} ${result.approverCount === 1 ? "aprovador" : "aprovadores"}` : ""}. ID do envelope: ${result.envelopeId}.`,
    heading: `Este arquivo não foi alterado. É o ${fileLabel} que este site gerou para \u201c${result.title}\u201d.`,
    tone: "success",
  };
}
