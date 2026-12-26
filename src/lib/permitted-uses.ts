// What documents this software may be used for, shown on every install at
// /electronic-signatures and confirmed by the sender before each send. The
// version is stored with each send, so the record shows which list the
// sender confirmed.

export const PERMITTED_USE_VERSION = "2026-11-14";
export const PERMITTED_USE_PATH = "/electronic-signatures";

export type UseSection = { heading: string; items: string[] };

/** Documents the US laws exclude from electronic signature (ESIGN 103, UETA 3). */
export const US_EXCLUDED_DOCUMENTS: string[] = [
  "Testamentos, codicilos e outras disposições de última vontade.",
  "Adoção, divórcio e outros assuntos de direito de família.",
  "Ordens, notificações e documentos judiciais oficiais, como petições e peças processuais.",
  "Notificações de inadimplência, execução, despejo ou retomada relativas a contrato de crédito ou aluguel da residência principal.",
  "Avisos de corte ou encerramento de serviços essenciais (água, aquecimento, energia).",
  "Avisos de cancelamento ou encerramento de benefícios de seguro de saúde ou de vida (exceto anuidades).",
  "Avisos de recall de produto e de falha grave que coloque em risco a saúde ou a segurança.",
  "Documentos obrigatórios no transporte ou manuseio de materiais perigosos, agrotóxicos ou outras substâncias tóxicas ou perigosas.",
  "A maior parte do Uniform Commercial Code, exceto vendas e locações (por exemplo, títulos negociáveis, como notas promissórias feitas para circular).",
  "Tudo o mais que seu estado ou país exija em papel, com reconhecimento em cartório ou testemunhas presenciais, como muitas escrituras de imóveis.",
];

/** Documents that the EU and member states commonly keep out of simple e-signatures. */
export const EU_LIMITS: string[] = [
  "Contratos que criam ou transferem direitos sobre imóveis (exceto locação), que a maioria dos países-membros exige em forma notarial.",
  "Contratos que por lei exigem tribunal, autoridade pública ou tabelião.",
  "Fianças e garantias dadas por consumidores e assuntos de família ou sucessão, em muitos países-membros.",
  "Tudo o que a lei exija com assinatura eletrônica qualificada (QES), a menos que este site tenha um provedor de assinatura e o envelope seja enviado com assinaturas qualificadas, com cada signatário tendo um certificado qualificado.",
];

export const WHAT_IT_IS: UseSection = {
  heading: "O que o SignuDoc é",
  items: [
    "Uma ferramenta para acordos comerciais comuns: contratos de venda e de serviços, NDAs, cartas de oferta, pedidos de compra, formulários de consentimento e aprovação e documentos semelhantes.",
    "No Brasil, são assinaturas eletrônicas sem certificado ICP-Brasil. A MP 2.200-2/2001 (art. 10, § 2º) admite esse meio quando as partes o aceitam. Documentos que exigem assinatura qualificada (Lei 14.063/2020) não devem ser enviados por aqui.",
    "Nos Estados Unidos, as assinaturas feitas aqui são assinaturas eletrônicas segundo o ESIGN e a UETA (e o ESRA de Nova York).",
    "Na União Europeia e no Reino Unido, são assinaturas eletrônicas simples (SES) segundo o eIDAS. Um tribunal não pode recusá-las só por serem eletrônicas, mas você pode precisar mostrar quem assinou. O certificado de auditoria, o PDF selado e o código de acesso ou por e-mail (opcionais) ajudam nisso.",
  ],
};

export const WHAT_IT_IS_NOT: UseSection = {
  heading: "O que o SignuDoc não é",
  items: [
    "Não é, por padrão, uma assinatura eletrônica avançada (AdES) ou qualificada (QES) segundo o eIDAS. É possível adicionar um provedor de assinatura e, com ele, pedir que cada signatário assine com uma assinatura avançada ou qualificada em seu próprio nome. Sem um provedor, o selo dos PDFs finais é do próprio site ou, com um certificado de selo comprado pela organização, um selo eletrônico avançado da organização, e não dos signatários.",
    "Não é, por padrão, um sistema validado segundo o FDA 21 CFR Part 11. Um administrador pode ativar o modo Part 11 (os signatários assinam com conta e senha próprias e cada assinatura mostra o seu significado), mas a sua organização ainda precisa validar o site, escrever e seguir os próprios procedimentos e certificar as assinaturas eletrônicas junto à FDA.",
    "Não é um serviço coberto pela HIPAA. Não envie informações de saúde protegidas, a menos que a sua organização tenha contratos e controles próprios para cada serviço usado pelo site.",
    "Não é um sistema de comunicações obrigatórias ao consumidor, além do aceite de registros eletrônicos dado por cada signatário. Se uma lei exigir avisos específicos por meio eletrônico, confira se as regras dela são cumpridas.",
    "Não é aconselhamento jurídico. Quem opera este site decide para quais documentos ele pode ser usado.",
  ],
};
