import { httpClient } from "../../shared/httpClient";
import { extractMutationData } from "../../shared/normalizers";
import { EventRosterSchema, type EventRoster } from "../schema";

const API_BASE_URL = "/api/events";

export async function getEventRoster(idEvents: string): Promise<EventRoster> {
  const response = await httpClient.get<unknown>(
    `${API_BASE_URL}/${idEvents}/roster`,
  );

  return EventRosterSchema.parse(extractMutationData(response.data));
}
