// O que dizer quando o envio direto do PDF ao Vercel Blob falha. O SDK só
// informa "Failed to retrieve the presigned URL" quando o app recusa o
// pedido, então o motivo é perguntado de novo ao app, que responde em texto.

export const BLOB_NOT_CONNECTED_MESSAGE =
  "O armazenamento de arquivos não está conectado. Na Vercel, conecte um Blob privado (Private) a este projeto e faça um novo deploy.";

export function describeBlobAuthorizationFailure(error: unknown): string {
  // Só mensagens do próprio Blob são mostradas: outras podem trazer detalhes
  // internos.
  const detail =
    error instanceof Error && error.message.startsWith("Vercel Blob:")
      ? ` Detalhe: ${error.message}`
      : "";

  return `O Vercel Blob não autorizou o envio. Confira na Vercel se o Blob está conectado a este projeto e faça um novo deploy.${detail}`;
}

export async function explainDirectUploadFailure(
  error: unknown,
  pathname: string,
  request: typeof fetch = fetch,
): Promise<string> {
  const response = await request("/api/uploads", {
    body: JSON.stringify({
      payload: { clientPayload: null, multipart: false, pathname },
      type: "blob.generate-presigned-url",
    }),
    headers: { "content-type": "application/json" },
    method: "POST",
  }).catch(() => null);

  if (response && !response.ok) {
    const payload = (await response.json().catch(() => null)) as {
      error?: unknown;
    } | null;

    if (typeof payload?.error === "string") {
      return payload.error;
    }
  }

  // O app autorizou, então quem recusou foi o Blob.
  const detail = error instanceof Error ? ` Detalhe: ${error.message}` : "";

  return `O Vercel Blob não aceitou o arquivo. Confira se o Blob foi criado com acesso privado (Private).${detail}`;
}
