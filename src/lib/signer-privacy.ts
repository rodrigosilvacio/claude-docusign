import { buildPublicSupportLink, type PublicSupportLink } from "./legal.ts";
import {
  hasBlobCredentials,
  resolveStorageDriver,
  type StorageDriver,
} from "./services/storage/driver.ts";
import type { ResolvedSettings } from "./settings.ts";
import { isHostedMode, readEnv, type EnvSource } from "./utils/env.ts";

// Built-in GDPR Article 13 notice for signers on a non-hosted install when
// the organization has not linked its own privacy policy. The processor copy
// follows the instance's actual hosting and file storage instead of assuming
// every install runs on Vercel and Vercel Blob.

const DEFAULT_ORGANIZATION_SUBJECT = "A organização que opera este site";
const DEFAULT_ORGANIZATION_OBJECT = "a organização que opera este site";

const EEA_TRANSFER_CLAUSE =
  "A transferência internacional de dados deve seguir as regras da LGPD (arts. 33 a 36).";

export type SignerPrivacyHosting = "self-hosted" | "vercel";

export type SignerPrivacyDeployment = {
  /** Set when email goes through the organization's own SMTP server, not Resend. */
  email?: "smtp";
  hosting: SignerPrivacyHosting;
  storage: StorageDriver;
};

export type SignerPrivacySettings = Pick<
  ResolvedSettings,
  | "hosted"
  | "organizationName"
  | "privacyUrl"
  | "retentionDays"
  | "supportAddress"
>;

export type SignerPrivacyNotice = {
  contact: PublicSupportLink | null;
  deployment: SignerPrivacyDeployment;
  description: string;
  organizationObject: string;
  organizationSubject: string;
  processors: string;
  retention: string;
  rights: string;
};

export type SignerPrivacyPageResolution =
  | { destination: string; kind: "redirect" }
  | { kind: "notice"; notice: SignerPrivacyNotice };

function resolveStorageForNotice(
  env: EnvSource,
  onVercel: boolean,
): StorageDriver {
  try {
    return resolveStorageDriver(env);
  } catch {
    // An unrecognized STORAGE_DRIVER should not stop the privacy notice from
    // rendering; fall back to the same detection rule as driver.ts.
    return hasBlobCredentials(env) || onVercel ? "blob" : "local";
  }
}

/** How this deployment hosts the app and stores uploaded documents. */
export function resolveSignerPrivacyDeployment(
  env: EnvSource = process.env,
): SignerPrivacyDeployment {
  const onVercel = readEnv(env, "VERCEL") === "1";
  // The same rule as resolveEmailDriver, without loading the email service.
  const emailDriver = readEnv(env, "EMAIL_DRIVER")?.toLowerCase();
  const usesSmtp =
    emailDriver === "smtp" ||
    (!emailDriver &&
      Boolean(readEnv(env, "SMTP_HOST")) &&
      !readEnv(env, "RESEND_API_KEY"));

  return {
    ...(usesSmtp ? { email: "smtp" as const } : {}),
    hosting: onVercel ? "vercel" : "self-hosted",
    storage: resolveStorageForNotice(env, onVercel),
  };
}

/**
 * The "Who else handles it" paragraph for the built-in signer privacy notice,
 * naming Vercel and Vercel Blob only when this deployment actually uses them.
 */
export function buildSignerPrivacyProcessorsText(
  organizationName: string | null | undefined,
  deployment: SignerPrivacyDeployment,
): string {
  const namedOrganization = organizationName?.trim() || null;
  const organizationObject = namedOrganization ?? DEFAULT_ORGANIZATION_OBJECT;
  const intro =
    "As outras partes do documento veem seu nome, e-mail e assinatura.";
  const emailProvider =
    deployment.email === "smtp"
      ? "o provedor de e-mail dela"
      : "o provedor de e-mail (Resend)";

  if (deployment.hosting === "vercel") {
    const storagePhrase =
      deployment.storage === "blob"
        ? "o armazenamento de arquivos (Vercel Blob)"
        : "o armazenamento de arquivos configurado para o site";

    return `${intro} Os serviços que operam este site tratam os dados em nome de ${organizationObject}: o provedor de hospedagem (Vercel), o provedor de banco de dados (como Supabase ou Neon), ${storagePhrase} e ${emailProvider}. Alguns ficam nos Estados Unidos. ${EEA_TRANSFER_CLAUSE}`;
  }

  const hostClause = namedOrganization
    ? `${namedOrganization} hospeda este site`
    : `${DEFAULT_ORGANIZATION_SUBJECT} o hospeda`;
  const processorTarget = organizationObject;

  if (deployment.storage === "azure") {
    return `${intro} ${hostClause} e guarda os documentos no próprio armazenamento Microsoft Azure, junto com o banco de dados. Os provedores de hospedagem, banco de dados ou armazenamento usados, e ${emailProvider} quando há envio de e-mails, tratam seus dados em nome de ${processorTarget}. Algum desses serviços pode ficar nos Estados Unidos. ${EEA_TRANSFER_CLAUSE}`;
  }

  if (deployment.storage === "blob") {
    return `${intro} ${hostClause}, junto com o banco de dados. Os provedores de hospedagem ou banco de dados usados, o armazenamento de arquivos (Vercel Blob) e ${emailProvider} tratam seus dados em nome de ${processorTarget}. Alguns ficam nos Estados Unidos. ${EEA_TRANSFER_CLAUSE}`;
  }

  return `${intro} ${hostClause} e guarda os documentos no próprio armazenamento, junto com o banco de dados. Os provedores de hospedagem ou banco de dados usados, e ${emailProvider} quando há envio de e-mails, tratam seus dados em nome de ${processorTarget}. Algum desses serviços pode ficar nos Estados Unidos. ${EEA_TRANSFER_CLAUSE}`;
}

/** Builds the text and links for the built-in signer privacy notice. */
export function buildSignerPrivacyNotice(
  settings: Pick<
    SignerPrivacySettings,
    "organizationName" | "retentionDays" | "supportAddress"
  >,
  env: EnvSource = process.env,
): SignerPrivacyNotice {
  const namedOrganization = settings.organizationName?.trim() || null;
  const organizationSubject = namedOrganization ?? DEFAULT_ORGANIZATION_SUBJECT;
  const organizationObject = namedOrganization ?? DEFAULT_ORGANIZATION_OBJECT;
  const deployment = resolveSignerPrivacyDeployment(env);
  const retention = settings.retentionDays
    ? `Os documentos finalizados e suas trilhas de auditoria são excluídos ${String(settings.retentionDays)} dias depois da finalização.`
    : "Os documentos finalizados e suas trilhas de auditoria são guardados até que a organização os exclua, porque são prova de um acordo e a lei exige que muitos sejam mantidos por anos.";

  return {
    contact: buildPublicSupportLink(settings.supportAddress),
    deployment,
    description: `${organizationSubject} usa este site para enviar documentos para assinatura eletrônica. Este aviso explica quais dados são coletados quando você assina, por quê e o que você pode fazer a respeito.`,
    organizationObject,
    organizationSubject,
    processors: buildSignerPrivacyProcessorsText(namedOrganization, deployment),
    retention,
    rights: `Você pode pedir acesso aos seus dados, correção, informações sobre o uso, oposição ou eliminação (LGPD, art. 18). Para isso, fale com ${organizationObject}. Um registro assinado pode ser mantido mesmo após um pedido de eliminação, enquanto for necessário por obrigação legal ou para o exercício de direitos (LGPD, arts. 7º e 16). Você também pode reclamar à Autoridade Nacional de Proteção de Dados (ANPD).`,
  };
}

/**
 * Resolves `/signer-privacy`: hosted installs use `/privacy`, organizations
 * with a published policy redirect there, and everyone else gets the built-in
 * notice tailored to this deployment.
 */
export function resolveSignerPrivacyPage(
  settings: SignerPrivacySettings,
  env: EnvSource = process.env,
): SignerPrivacyPageResolution {
  if (isHostedMode(env) || settings.hosted) {
    return { destination: "/privacy", kind: "redirect" };
  }

  const customPrivacyUrl = settings.privacyUrl?.trim();

  if (customPrivacyUrl) {
    return { destination: customPrivacyUrl, kind: "redirect" };
  }

  return {
    kind: "notice",
    notice: buildSignerPrivacyNotice(settings, env),
  };
}
