import { httpClient } from "../../shared/httpClient";
import { withIdempotencyKey } from "../../shared/idempotency";
import { extractMutationData } from "../../shared/normalizers";

export interface ContractActivationResult {
  success: boolean;
  message: string;
  code: string;
}

/**
 * Activates a contract through one of its actions (closing it without
 * signature or confirming its signature), once per contract and action.
 */
export async function postContractActivation(
  idContracts: string,
  action: "close-without-signature" | "confirm-signature",
): Promise<ContractActivationResult> {
  const response = await withIdempotencyKey(
    `contracts.${action}:${idContracts}`,
    (headers) =>
      httpClient.post<unknown>(
        `/api/contracts/${idContracts}/${action}`,
        {},
        { headers },
      ),
  );

  return extractMutationData<ContractActivationResult>(response.data);
}
