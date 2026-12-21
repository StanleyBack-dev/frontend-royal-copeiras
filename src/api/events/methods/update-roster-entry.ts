import { httpClient } from "../../shared/httpClient";
import { extractMutationData } from "../../shared/normalizers";
import {
  EventRosterEntrySchema,
  type EventRosterEntry,
  type UpdateEventRosterEntryPayload,
} from "../schema";

const API_BASE_URL = "/api/events";

export async function updateEventRosterEntry(
  idEventRosterEntries: string,
  payload: UpdateEventRosterEntryPayload,
): Promise<EventRosterEntry> {
  const response = await httpClient.patch<unknown>(
    `${API_BASE_URL}/roster/${idEventRosterEntries}`,
    payload,
  );

  return EventRosterEntrySchema.parse(extractMutationData(response.data));
}
