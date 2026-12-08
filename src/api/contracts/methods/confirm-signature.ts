import { httpClient } from "../../shared/httpClient";
import { withIdempotencyKey } from "../../shared/idempotency";
import { extractMutationData } from "../../shared/normalizers";

interface ConfirmContractSignatureResult {
  success: boolean;
  message: string;
  code: string;
}

export async function confirmContractSignature(
  idContracts: string,
): Promise<ConfirmContractSignatureResult> {
  const response = await withIdempotencyKey(
    `contracts.confirm-signature:${idContracts}`,
    (headers) =>
      httpClient.post<unknown>(
        `/api/contracts/${idContracts}/confirm-signature`,
        {},
        { headers },
      ),
  );

  return extractMutationData<ConfirmContractSignatureResult>(response.data);
}
