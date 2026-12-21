import { httpClient } from "../../shared/httpClient";
import { extractMutationData } from "../../shared/normalizers";
import {
  SendEventRosterEmailResultSchema,
  type SendEventRosterEmailPayload,
  type SendEventRosterEmailResult,
} from "../schema";

const API_BASE_URL = "/api/events";

/** E-mails the pre-event list to the listed people and extra addresses. */
export async function sendEventRosterEmail(
  idEvents: string,
  payload: SendEventRosterEmailPayload,
): Promise<SendEventRosterEmailResult> {
  const response = await httpClient.post<unknown>(
    `${API_BASE_URL}/${idEvents}/roster/email`,
    payload,
  );

  return SendEventRosterEmailResultSchema.parse(
    extractMutationData(response.data),
  );
}
