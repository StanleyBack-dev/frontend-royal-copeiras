/** The option of a status filter that shows every record. */
export const ALL_STATUSES = "all";

interface StatusFilters {
  status: string;
}

/**
 * The option of the status filter in use, in a list that shows only what is
 * still open by default. Choosing a record (a lead, a customer...) looks
 * through everything of that record, unless a status is chosen too.
 */
export function getStatusFilter<T extends StatusFilters>(
  filters: T,
  openStatuses: string,
): string {
  if (filters.status) return filters.status;

  return Object.values(filters).some(Boolean) ? ALL_STATUSES : openStatuses;
}

/** The statuses to ask the API for (none: every one). */
export function getListStatus<T extends StatusFilters>(
  filters: T,
  openStatuses: string,
): string {
  const status = getStatusFilter(filters, openStatuses);

  return status === ALL_STATUSES ? "" : status;
}
