import { httpClient } from "../../shared/httpClient";

const API_BASE_URL = "/api/events";

export async function removeEventRosterEntry(
  idEventRosterEntries: string,
): Promise<void> {
  await httpClient.delete(`${API_BASE_URL}/roster/${idEventRosterEntries}`);
}
