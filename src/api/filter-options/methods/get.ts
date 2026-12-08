import { httpClient } from "../../shared/httpClient";
import {
  ListFilterOptionsSchema,
  type FilterOptionsList,
  type ListFilterOptions,
} from "../schema";

/** Only the records the list can actually be filtered by. */
export async function getListFilterOptions(
  list: FilterOptionsList,
): Promise<ListFilterOptions> {
  const response = await httpClient.get<unknown>(`/api/filter-options/${list}`);

  return ListFilterOptionsSchema.parse(response.data);
}
