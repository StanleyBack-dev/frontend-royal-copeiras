import { getAuthContext } from "../../../../shared/auth/get-user-id.js";
import { invalidateCacheByPrefix } from "../../../../shared/cache/in-memory-cache.js";
import { getIdempotencyKey } from "../../../../shared/http/get-idempotency-key.js";
import { HttpError } from "../../../../shared/http/http-error.js";
import { ConfirmContractSignatureService } from "../../services/pdf/confirm-contract-signature.service.js";

export function confirmContractSignatureController() {
  const confirmContractSignatureService = new ConfirmContractSignatureService();

  return async (req, res) => {
    try {
      const auth = getAuthContext(req);
      const data = await confirmContractSignatureService.execute(
        auth.userId,
        req.params.id,
        {
          authorization: auth.authorization,
          cookieHeader: auth.cookieHeader,
          requestId: req.requestId,
          idempotencyKey: getIdempotencyKey(req),
        },
      );

      // Activating the contract also creates its customer and payments.
      invalidateCacheByPrefix(`contracts:list:${auth.userId}:`);
      invalidateCacheByPrefix(`customers:list:${auth.userId}:`);
      invalidateCacheByPrefix(`payments:list:v2:${auth.userId}:`);
      res.json(data);
    } catch (error) {
      const statusCode = error instanceof HttpError ? error.statusCode : 500;
      res.status(statusCode).json({ error: error.message || "Unknown error" });
    }
  };
}
