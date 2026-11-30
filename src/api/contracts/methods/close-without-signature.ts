import { httpClient } from "../../shared/httpClient";
import { withIdempotencyKey } from "../../shared/idempotency";
import { extractMutationData } from "../../shared/normalizers";

interface CloseContractWithoutSignatureResult {
  success: boolean;
  message: string;
  code: string;
}

export async function closeContractWithoutSignature(
  idContracts: string,
): Promise<CloseContractWithoutSignatureResult> {
  const response = await withIdempotencyKey(
    `contracts.close-without-signature:${idContracts}`,
    (headers) =>
      httpClient.post<unknown>(
        `/api/contracts/${idContracts}/close-without-signature`,
        {},
        { headers },
      ),
  );

  return extractMutationData<CloseContractWithoutSignatureResult>(
    response.data,
  );
}
