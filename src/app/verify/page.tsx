import type { Metadata } from "next";

import { PublicDocumentShell } from "@/components/layout/public-document-shell";
import { VerifyForm } from "@/components/verify/verify-form";

export const metadata: Metadata = {
  description:
    "Confira se um PDF assinado ou certificado de auditoria é exatamente o arquivo gerado por este site.",
  title: "Verificar um documento",
};

export default function VerifyPage() {
  return (
    <PublicDocumentShell
      description="Confira se um PDF assinado ou certificado de auditoria é exatamente o arquivo que este site gerou ao final da assinatura. Qualquer alteração no arquivo, por menor que seja, muda a impressão digital dele."
      title="Verificar um documento"
    >
      <div className="mx-auto w-full max-w-[52rem] space-y-8">
        <VerifyForm />
        <section className="space-y-3">
          <h2 className="text-xl font-extrabold tracking-[-0.02em] text-(--fg)">
            Conferindo o selo em um leitor de PDF
          </h2>
          <p>
            Os documentos concluídos e os certificados também têm um selo
            digital. Abra o arquivo no Adobe Acrobat Reader ou em outro leitor
            de PDF e consulte o painel de assinaturas. O leitor informa se o
            documento foi alterado depois de selado. Se a organização não tiver
            instalado um certificado emitido por uma autoridade certificadora, o
            leitor também dirá que a identidade do signatário é desconhecida.
            Isso é esperado e não afeta a verificação de alterações.
          </p>
        </section>
      </div>
    </PublicDocumentShell>
  );
}
