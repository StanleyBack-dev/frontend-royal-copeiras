import { httpClient } from "../../shared/httpClient";
import { normalizeListResponse } from "../../shared/normalizers";
import type { SignatureListItem } from "../schema";

export interface SignatureListQueryParams {
  page?: number;
  limit?: number;
  idContracts?: string;
  idCustomers?: string;
  status?: string;
  /** Only the contracts in this status, with all of their signers. */
  contractStatus?: string;
}

export async function getSignatures(params: SignatureListQueryParams = {}) {
  const response = await httpClient.get<unknown>("/api/signature", { params });

  return normalizeListResponse<SignatureListItem>(response.data);
}
