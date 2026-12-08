/**
 * The status filter of the list is the contract's, not a signer's: a contract
 * is only signed when every signer has signed it.
 */
export const PENDING_SIGNATURE_CONTRACT_STATUS = "pending_signature";

export const signatureContractStatusFilterOptions = [
  { value: "signed", label: "Assinadas" },
  { value: "rejected", label: "Recusadas" },
  { value: "expired", label: "Expiradas" },
  { value: "canceled", label: "Canceladas" },
  { value: "closed_without_signature", label: "Encerradas sem assinatura" },
];
