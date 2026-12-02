export const signatureUiCopy = {
  list: {
    title: "Assinaturas",
    description:
      "Contratos aguardando assinatura digital. Os assinados ou encerrados saem da lista.",
    emptyMessage: "Nenhum contrato aguardando assinatura.",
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
  },
  errors: {
    loadFallback: "Erro ao carregar assinaturas",
    updateFallback: "Erro ao atualizar assinatura",
  },
} as const;
