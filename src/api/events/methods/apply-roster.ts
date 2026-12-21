import { httpClient } from "../../shared/httpClient";
import { extractMutationData } from "../../shared/normalizers";
import {
  ApplyEventRosterResultSchema,
  type ApplyEventRosterResult,
} from "../schema";

const API_BASE_URL = "/api/events";

/** Puts the confirmed holders of the pre-event list into the empty slots. */
export async function applyEventRoster(
  idEvents: string,
): Promise<ApplyEventRosterResult> {
  const response = await httpClient.post<unknown>(
    `${API_BASE_URL}/${idEvents}/roster/apply`,
  );

  return ApplyEventRosterResultSchema.parse(extractMutationData(response.data));
}
