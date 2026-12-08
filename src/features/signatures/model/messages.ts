export const signatureUiCopy = {
  list: {
    title: "Assinaturas",
    description:
      'Contratos aguardando assinatura digital. Os assinados por todos ficam no filtro "Assinadas".',
    emptyMessage: "Nenhum contrato encontrado.",
    columns: {
      contractNumber: "Contrato",
      signer: "Signatário",
      provider: "Provedor",
      signedByDocument: "Documento",
      signedByEmail: "E-mail do signatário",
      signatureStatus: "Status da assinatura",
      signedAt: "Assinado em",
      signatureUrl: "URL da assinatura",
      contractStatus: "Status do contrato",
      updatedAt: "Última atualização",
    },
  },
  filters: {
    allStatuses: "Todos os status",
    allProviders: "Todos os provedores",
    allTypes: "Todos os tipos",
  },
  actions: {
    refreshStatus: "Atualizar status",
    cancelRequest: "Cancelar assinatura",
    openContract: "Abrir contrato",
  },
  success: {
    refreshed: "Status da assinatura atualizado",
    cancelled: "Solicitação cancelada com sucesso",
    confirmed: "Assinatura confirmada. Cliente, evento e pagamentos gerados.",
  },
  confirm: {
    action: "Confirmar assinatura",
    title: "Confirmar assinatura",
    description:
      "Todas as partes já assinaram um dos envios deste contrato. Ao confirmar, o contrato passa a Assinado, o cliente, o evento e os pagamentos são gerados e os outros envios pendentes são cancelados na Assinafy.",
    confirmLabel: "Sim, confirmar",
    cancelLabel: "Voltar",
  },
  errors: {
    loadFallback: "Erro ao carregar assinaturas",
    updateFallback: "Erro ao atualizar assinatura",
  },
} as const;
