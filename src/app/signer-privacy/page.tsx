import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";

import { PublicDocumentShell } from "@/components/layout/public-document-shell";
import { STALE_DRAFT_RETENTION_DAYS } from "@/lib/retention";
import { ServiceConfigurationError } from "@/lib/services/service-config";
import {
  getSettings,
  resolveSettings,
  type ResolvedSettings,
} from "@/lib/settings";
import { resolveSignerPrivacyPage } from "@/lib/signer-privacy";
import { isHostedMode } from "@/lib/utils/env";

export const metadata: Metadata = {
  description:
    "Como suas informações são usadas quando você assina um documento aqui.",
  title: "Aviso de privacidade para signatários",
};

async function loadSignerPrivacySettings(): Promise<ResolvedSettings> {
  try {
    return await getSettings();
  } catch (error) {
    if (error instanceof ServiceConfigurationError) {
      return resolveSettings(null);
    }

    throw error;
  }
}

// A GDPR Article 13 notice for signers, built from the install's settings.
// Shown in the footer when the organization has not linked its own privacy
// policy. The organization remains the controller and should check it.
export default async function SignerPrivacyPage() {
  await connection();

  if (isHostedMode()) {
    redirect("/privacy");
  }

  const settings = await loadSignerPrivacySettings();
  const resolved = resolveSignerPrivacyPage(settings);

  if (resolved.kind === "redirect") {
    redirect(resolved.destination);
  }

  const { notice } = resolved;

  return (
    <PublicDocumentShell
      description={notice.description}
      lastUpdated="2026-11-13"
      title="Aviso de privacidade para signatários"
    >
      <section className="space-y-3">
        <h2 className="text-xl font-extrabold tracking-[-0.02em] text-(--fg)">
          Quem é o responsável
        </h2>
        <p>
          {notice.organizationSubject} é responsável pelas suas informações (o
          &ldquo;controlador&rdquo;).{" "}
          {notice.contact ? (
            <>
              Entre em contato pelo e-mail{" "}
              <a className="underline" href={notice.contact.href}>
                {notice.contact.address}
              </a>
              .
            </>
          ) : (
            "Entre em contato por meio da pessoa que enviou o documento a você."
          )}
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-extrabold tracking-[-0.02em] text-(--fg)">
          O que é coletado
        </h2>
        <ul className="list-disc space-y-2 pl-6">
          <li>Seu nome e e-mail, informados pelo remetente.</li>
          <li>
            O que você preenche: assinatura ou rubrica (digitada ou desenhada),
            datas, textos e caixas de seleção, ou o motivo da recusa.
          </li>
          <li>
            Evidências da assinatura: quando você abriu, aceitou e assinou, seu
            endereço IP, a identificação do seu navegador e as verificações
            concluídas (como um código enviado por e-mail).
          </li>
          <li>Registros dos e-mails enviados a você sobre o documento.</li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-extrabold tracking-[-0.02em] text-(--fg)">
          Por que e com qual fundamento
        </h2>
        <p>
          Para permitir que você revise e assine o documento, entregar as cópias
          e manter evidências de quem assinou o quê e quando. Os fundamentos são
          a execução de contrato do qual você é parte ou de procedimentos
          preliminares a ele (LGPD, art. 7º, V), o exercício regular de direitos
          (art. 7º, VI), o legítimo interesse da organização em comprovar o
          acordo (art. 7º, IX) e eventual obrigação legal de guardar registros
          (art. 7º, II).
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-extrabold tracking-[-0.02em] text-(--fg)">
          Quem mais trata esses dados
        </h2>
        <p>{notice.processors}</p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-extrabold tracking-[-0.02em] text-(--fg)">
          Por quanto tempo são guardados
        </h2>
        <p>
          {notice.retention} Rascunhos não enviados são excluídos após{" "}
          {String(STALE_DRAFT_RETENTION_DAYS)} dias sem alterações.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-extrabold tracking-[-0.02em] text-(--fg)">
          Seus direitos
        </h2>
        <p>{notice.rights}</p>
      </section>
    </PublicDocumentShell>
  );
}
