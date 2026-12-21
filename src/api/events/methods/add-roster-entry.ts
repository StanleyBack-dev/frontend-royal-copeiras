import { httpClient } from "../../shared/httpClient";
import { extractMutationData } from "../../shared/normalizers";
import {
  EventRosterEntrySchema,
  type AddEventRosterEntryPayload,
  type EventRosterEntry,
} from "../schema";

const API_BASE_URL = "/api/events";

export async function addEventRosterEntry(
  idEvents: string,
  payload: AddEventRosterEntryPayload,
): Promise<EventRosterEntry> {
  const response = await httpClient.post<unknown>(
    `${API_BASE_URL}/${idEvents}/roster`,
    payload,
  );

  return EventRosterEntrySchema.parse(extractMutationData(response.data));
}
