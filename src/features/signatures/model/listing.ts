import type { Contract } from "../../../api/contracts/schema";
import { getContractStatusLabel } from "../../contracts/model/status";

export interface SignatureItem {
  idSignatures: string;
  idContracts: string;
  contractNumber: string;
  clientName?: string;
  contractStatus: Contract["status"];
  createdAt: string;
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
  clientName?: string;
  contractStatus: Contract["status"];
  signatureProvider?: string;
  updatedAt: string;
  signers: SignatureItem[];
}

function isSignerSigned(signer: SignatureItem) {
  const status = (signer.signatureStatus || "").trim().toLowerCase();
  return status === "signed" || status === "completed";
}

const CLOSED_STATUSES = [
  "rejected",
  "declined",
  "cancelled",
  "canceled",
  "expired",
];

/**
 * A contract may have been sent more than once. The signers shown are those of
 * the envelope that counts: one that still stands before a cancelled one, then
 * the most signed, then the latest. (Duplicated sends exist where the client
 * signed the earlier one.)
 */
function pickCurrentEnvelope(signers: SignatureItem[]): SignatureItem[] {
  const envelopes = new Map<string, SignatureItem[]>();
  for (const signer of signers) {
    const key = signer.signatureEnvelopeId ?? "";
    envelopes.set(key, [...(envelopes.get(key) ?? []), signer]);
  }

  const isClosed = (items: SignatureItem[]) =>
    items.some((item) =>
      CLOSED_STATUSES.includes(
        (item.signatureStatus || "").trim().toLowerCase(),
      ),
    );
  const createdAt = (items: SignatureItem[]) =>
    items.reduce(
      (latest, item) => (item.createdAt > latest ? item.createdAt : latest),
      "",
    );

  const [current = []] = Array.from(envelopes.values()).sort(
    (left, right) =>
      Number(isClosed(left)) - Number(isClosed(right)) ||
      right.filter(isSignerSigned).length -
        left.filter(isSignerSigned).length ||
      createdAt(right).localeCompare(createdAt(left)),
  );
  return current;
}

/**
 * A contract still pending whose shown envelope was signed by everyone: it was
 * sent more than once and the webhook only listened to the latest envelope.
 * The backend checks it again before confirming.
 */
export function canConfirmSignature(group: SignatureContractGroup): boolean {
  return (
    group.contractStatus === "pending_signature" &&
    group.signers.length > 0 &&
    group.signers.every(isSignerSigned)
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
        clientName: item.clientName,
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

  return Array.from(groups.values(), (group) => ({
    ...group,
    signers: pickCurrentEnvelope(group.signers),
  }));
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
