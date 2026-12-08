import { GetListFilterOptionsService } from "../services/get-list-filter-options.service.js";
import { getAuthContext } from "../../../shared/auth/get-user-id.js";
import { HttpError } from "../../../shared/http/http-error.js";

const LISTS = new Set([
  "BUDGETS",
  "CONTRACTS",
  "EVENTS",
  "PAYMENTS",
  "SIGNATURES",
]);

export function getListFilterOptionsController() {
  const service = new GetListFilterOptionsService();

  return async (req, res) => {
    try {
      const list = String(req.params.list ?? "").toUpperCase();
      if (!LISTS.has(list)) {
        throw new HttpError(400, "Unknown list");
      }

      const auth = getAuthContext(req);
      const options = await service.execute(auth.userId, list, {
        authorization: auth.authorization,
        cookieHeader: auth.cookieHeader,
        requestId: req.requestId,
      });

      res.json(options);
    } catch (error) {
      const statusCode = error instanceof HttpError ? error.statusCode : 500;
      res.status(statusCode).json({ error: error.message || "Unknown error" });
    }
  };
}
