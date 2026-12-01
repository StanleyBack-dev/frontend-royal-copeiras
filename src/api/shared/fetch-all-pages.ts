/** The largest page the API serves. */
const PAGE_SIZE = 100;

interface Page<T> {
  items: T[];
  hasNextPage?: boolean;
  pagination?: { hasNextPage: boolean };
}

/**
 * Every record of a paged list, page by page: for the selects and lookups
 * that need them all, which a single large page would silently cut.
 */
export async function fetchAllPages<T>(
  fetchPage: (params: { page: number; limit: number }) => Promise<Page<T>>,
): Promise<T[]> {
  const items: T[] = [];

  for (let page = 1; ; page += 1) {
    const result = await fetchPage({ page, limit: PAGE_SIZE });
    items.push(...result.items);

    const hasNextPage = result.pagination?.hasNextPage ?? result.hasNextPage;
    if (!hasNextPage || result.items.length === 0) {
      return items;
    }
  }
}
