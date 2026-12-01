import {
  MutationBaseResponseSchema,
  RequestPasswordRecoveryPayloadSchema,
  type RequestPasswordRecoveryPayload,
} from "../schema";
import { httpClient } from "../../shared/httpClient";
import { normalizeAuthHttpError } from "./http-error";

export async function requestPasswordRecovery(
  payload: RequestPasswordRecoveryPayload,
): Promise<{
  success: boolean;
  message?: string | null;
  code?: string | null;
}> {
  const parsedPayload = RequestPasswordRecoveryPayloadSchema.safeParse(payload);

  if (!parsedPayload.success) {
    throw new Error("Dados de recuperação de senha inválidos.");
  }

  try {
    const response = await httpClient.post<unknown>(
      "/api/auth/password-recovery/request",
      parsedPayload.data,
    );
    const parsedResponse = MutationBaseResponseSchema.safeParse(response.data);

    if (!parsedResponse.success) {
      throw new Error("Resposta de recuperação de senha inválida.");
    }

    return parsedResponse.data;
  } catch (error) {
    throw normalizeAuthHttpError(
      error,
      "Não foi possível solicitar a recuperação de senha.",
    );
  }
}
