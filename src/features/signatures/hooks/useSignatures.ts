import { useCallback, useEffect, useRef, useState } from "react";
import {
  confirmContractSignature,
  updateContract,
} from "../../../api/contracts/methods";
import type { Contract } from "../../../api/contracts/schema";
import { SignatureListItemSchema } from "../../../api/signature/schema";
import {
  cancelSignatureRequest,
  getSignatureStatus,
  getSignatures,
} from "../../../api/signature/methods";
import { getHttpErrorMessage } from "../../../api/shared/http-error";
import { useToast } from "../../../shared/toast/useToast";
import type { SignatureItem } from "../model/listing";
import { signatureUiCopy } from "../model/messages";
import { PENDING_SIGNATURE_CONTRACT_STATUS } from "../model/status";
import { getListStatus } from "../../../shared/lists/status-filter";

interface SignatureFilters {
  status: string;
  idContracts: string;
  idCustomers: string;
}

const DEFAULT_LIMIT = 10;

function mapSignatureStatusToContractStatus(
  signatureStatus: string,
): Contract["status"] {
  const normalized = signatureStatus.trim().toLowerCase();
  switch (normalized) {
    case "signed":
      return "signed";
    case "rejected":
      return "rejected";
    case "cancelled":
    case "canceled":
      return "canceled";
    case "expired":
      return "expired";
    default:
      return "pending_signature";
  }
}

export function useSignatures() {
  const [items, setItems] = useState<SignatureItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [updatingRowId, setUpdatingRowId] = useState<string | null>(null);
  const latestRequestRef = useRef(0);
  const [pagination, setPagination] = useState({
    total: 0,
    currentPage: 1,
    limit: DEFAULT_LIMIT,
    totalPages: 0,
    hasNextPage: false,
  });
  const [filters, setFiltersState] = useState<SignatureFilters>({
    status: "",
    idContracts: "",
    idCustomers: "",
  });
  const { showError, showSuccess } = useToast();

  const load = useCallback(async () => {
    const request = ++latestRequestRef.current;
    setLoading(true);
    try {
      const response = await getSignatures({
        page: pagination.currentPage,
        limit: pagination.limit,
        // The screen is a to-do list: signed or closed contracts leave it,
        // unless their status is chosen.
        contractStatus:
          getListStatus(filters, PENDING_SIGNATURE_CONTRACT_STATUS) ||
          undefined,
        idContracts: filters.idContracts || undefined,
        idCustomers: filters.idCustomers || undefined,
      });
      if (request !== latestRequestRef.current) return;

      const parsed = SignatureListItemSchema.array().safeParse(response.items);
      if (!parsed.success) {
        throw new Error("Dados de assinatura inválidos");
      }

      const mapped: SignatureItem[] = parsed.data.map((entry) => ({
        idSignatures: entry.idSignatures,
        idContracts: entry.idContracts,
        contractNumber: entry.contractNumber || "-",
        clientName: entry.clientName ?? undefined,
        signerType: entry.signerType ?? undefined,
        contractStatus: (entry.contractStatus?.toLowerCase() ||
          "pending_signature") as Contract["status"],
        signatureProvider: entry.provider,
        signatureEnvelopeId: entry.envelopeId,
        signatureStatus: entry.status.toLowerCase(),
        signedByName: entry.signedByName ?? undefined,
        signedByEmail: entry.signedByEmail ?? undefined,
        signedByDocument: entry.signedByDocument ?? undefined,
        signatureUrl: entry.signatureUrl ?? undefined,
        signedAt: entry.signedAt ?? undefined,
        createdAt: entry.createdAt,
        updatedAt: entry.updatedAt,
      }));

      setItems(mapped);
      setPagination({
        total: response.total,
        currentPage: response.currentPage,
        limit: response.limit,
        totalPages: response.totalPages,
        hasNextPage: response.hasNextPage,
      });
    } catch (error) {
      if (request !== latestRequestRef.current) return;
      const message = getHttpErrorMessage(
        error,
        signatureUiCopy.errors.loadFallback,
      );
      showError(signatureUiCopy.errors.loadFallback, message);
    } finally {
      if (request === latestRequestRef.current) setLoading(false);
    }
  }, [filters, pagination.currentPage, pagination.limit, showError]);

  useEffect(() => {
    void load();
  }, [load]);

  const setLimit = useCallback((limit: number) => {
    setPagination((previous) => ({
      ...previous,
      currentPage: 1,
      limit: Math.max(1, limit),
    }));
  }, []);

  const setFilters = useCallback((nextFilters: Partial<SignatureFilters>) => {
    setFiltersState((previous) => ({ ...previous, ...nextFilters }));
    setPagination((previous) => ({ ...previous, currentPage: 1 }));
  }, []);

  const clearFilters = useCallback(() => {
    setFiltersState({ status: "", idContracts: "", idCustomers: "" });
    setPagination((previous) => ({ ...previous, currentPage: 1 }));
  }, []);

  const nextPage = useCallback(() => {
    setPagination((previous) =>
      previous.hasNextPage
        ? { ...previous, currentPage: previous.currentPage + 1 }
        : previous,
    );
  }, []);

  const prevPage = useCallback(() => {
    setPagination((previous) =>
      previous.currentPage > 1
        ? { ...previous, currentPage: previous.currentPage - 1 }
        : previous,
    );
  }, []);

  const refreshStatus = useCallback(
    async (item: SignatureItem) => {
      if (!item.signatureEnvelopeId) return;

      setUpdatingRowId(item.idContracts);
      try {
        const snapshot = await getSignatureStatus(item.signatureEnvelopeId);
        const nextStatus = snapshot.status.trim().toLowerCase();
        const nextContractStatus =
          mapSignatureStatusToContractStatus(nextStatus);

        await updateContract(item.idContracts, { status: nextContractStatus });

        setItems((previous) =>
          previous.map((entry) =>
            entry.idContracts === item.idContracts
              ? {
                  ...entry,
                  signatureStatus: nextStatus,
                  contractStatus: nextContractStatus,
                  signedAt: snapshot.completedAt || entry.signedAt,
                }
              : entry,
          ),
        );
        showSuccess(signatureUiCopy.success.refreshed);
        // Its status changed: it may leave the list.
        if (nextContractStatus !== item.contractStatus) void load();
      } catch (error) {
        const message = getHttpErrorMessage(
          error,
          signatureUiCopy.errors.updateFallback,
        );
        showError(signatureUiCopy.errors.updateFallback, message);
      } finally {
        setUpdatingRowId(null);
      }
    },
    [load, showError, showSuccess],
  );

  const cancelRequest = useCallback(
    async (item: SignatureItem) => {
      if (!item.signatureEnvelopeId) return;

      setUpdatingRowId(item.idContracts);
      try {
        await cancelSignatureRequest(item.signatureEnvelopeId);
        await updateContract(item.idContracts, { status: "canceled" });

        setItems((previous) =>
          previous.map((entry) =>
            entry.idContracts === item.idContracts
              ? {
                  ...entry,
                  signatureStatus: "cancelled",
                  contractStatus: "canceled",
                }
              : entry,
          ),
        );
        showSuccess(signatureUiCopy.success.cancelled);
        void load();
      } catch (error) {
        const message = getHttpErrorMessage(
          error,
          signatureUiCopy.errors.updateFallback,
        );
        showError(signatureUiCopy.errors.updateFallback, message);
      } finally {
        setUpdatingRowId(null);
      }
    },
    [load, showError, showSuccess],
  );

  const confirmSignature = useCallback(
    async (idContracts: string) => {
      setUpdatingRowId(idContracts);
      try {
        await confirmContractSignature(idContracts);
        showSuccess(signatureUiCopy.success.confirmed);
        void load();
      } catch (error) {
        const message = getHttpErrorMessage(
          error,
          signatureUiCopy.errors.updateFallback,
        );
        showError(signatureUiCopy.errors.updateFallback, message);
      } finally {
        setUpdatingRowId(null);
      }
    },
    [load, showError, showSuccess],
  );

  return {
    items,
    loading,
    updatingRowId,
    filters,
    pagination,
    setLimit,
    setFilters,
    clearFilters,
    nextPage,
    prevPage,
    load,
    refreshStatus,
    cancelRequest,
    confirmSignature,
  };
}
