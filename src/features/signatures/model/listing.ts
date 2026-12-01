import type { Contract } from "../../../api/contracts/schema";
import { getContractStatusLabel } from "../../contracts/model/status";

export interface SignatureItem {
  idSignatures: string;
  idContracts: string;
  contractNumber: string;
  contractStatus: Contract["status"];
  updatedAt: string;
  signatureStatus?: string;
  signatureProvider?: string;
  signatureEnvelopeId?: string;
  signedAt?: string;
  signedByName?: string;
  signedByEmail?: string;
  signedByDocument?: string;
  signatureUrl?: string | null;
  signerType?: string;
}

export interface SignatureContractGroup {
  idContracts: string;
  contractNumber: string;
  contractStatus: Contract["status"];
  signatureProvider?: string;
  updatedAt: string;
  signers: SignatureItem[];
}

function isSignerSigned(signer: SignatureItem) {
  const status = (signer.signatureStatus || "").trim().toLowerCase();
  return status === "signed" || status === "completed";
}

/**
 * The client's own signer record — falls back to the first signer when
 * signerType isn't available (older records created before that field
 * existed), so the group always has a reasonable name to show.
 */
export function getClientSigner(
  group: Pick<SignatureContractGroup, "signers">,
) {
  return (
    group.signers.find(
      (signer) => (signer.signerType || "").toUpperCase() === "CLIENT",
    ) || group.signers[0]
  );
}

/**
 * A contract can have more than one signatory (e.g. contratante and
 * contratada each sign their own copy), which the API returns as one
 * SignatureItem per signer. Grouping by contract turns that into one row
 * per contract with the individual signers nested inside, instead of the
 * same contract repeated once per signer.
 */
export function groupSignaturesByContract(
  items: SignatureItem[],
): SignatureContractGroup[] {
  const groups = new Map<string, SignatureContractGroup>();

  for (const item of items) {
    const existing = groups.get(item.idContracts);
    if (!existing) {
      groups.set(item.idContracts, {
        idContracts: item.idContracts,
        contractNumber: item.contractNumber,
        contractStatus: item.contractStatus,
        signatureProvider: item.signatureProvider,
        updatedAt: item.updatedAt,
        signers: [item],
      });
      continue;
    }

    existing.signers.push(item);
    if (item.updatedAt > existing.updatedAt) {
      existing.updatedAt = item.updatedAt;
      existing.contractStatus = item.contractStatus;
    }
  }

  return Array.from(groups.values());
}

export function getSignedCount(group: SignatureContractGroup) {
  return group.signers.filter(isSignerSigned).length;
}

export function getSignatureStatusLabel(status?: string) {
  if (!status) return "-";

  const normalized = status.trim().toLowerCase();
  const map: Record<string, string> = {
    draft: "Rascunho",
    pending: "Pendente",
    in_progress: "Pendente",
    pending_signature: "Pendente",
    pending_signatures: "Pendente",
    signed: "Assinado",
    completed: "Assinado",
    rejected: "Rejeitado",
    declined: "Rejeitado",
    cancelled: "Cancelado",
    canceled: "Cancelado",
    expired: "Expirado",
    unknown: "Desconhecido",
  };
  return map[normalized] || status;
}

export { getContractStatusLabel };
