import { httpClient } from "../../shared/httpClient";
import { withIdempotencyKey } from "../../shared/idempotency";
import { extractMutationData } from "../../shared/normalizers";
import type {
  CreateSignatureRequestPayload,
  SignatureRequest,
} from "../schema";

export async function createSignatureRequest(
  payload: CreateSignatureRequestPayload,
): Promise<SignatureRequest> {
  const response = await withIdempotencyKey(
    `signature.create:${payload.externalReference ?? payload.documentName}`,
    (headers) =>
      httpClient.post<unknown>("/api/signature", payload, {
        timeout: 45000,
        headers,
      }),
  );

  return extractMutationData<SignatureRequest>(response.data);
}
