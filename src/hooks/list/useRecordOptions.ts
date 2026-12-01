import { useEffect, useState } from "react";
import { fetchAllPages } from "../../api/shared/fetch-all-pages";
import type { ComboboxOption } from "../../design-system";

/**
 * The options of a filter by record (a lead, a customer...). Best effort: a
 * person without access to that list just gets no options. Both functions
 * must be stable (declared outside the component).
 */
export function useRecordOptions<T>(
  fetchPage: Parameters<typeof fetchAllPages<T>>[0],
  toOption: (record: T) => ComboboxOption,
): ComboboxOption[] {
  const [options, setOptions] = useState<ComboboxOption[]>([]);

  useEffect(() => {
    let active = true;

    fetchAllPages(fetchPage)
      .then((records) => {
        if (!active) return;
        setOptions(
          records
            .map(toOption)
            .sort((left, right) => left.label.localeCompare(right.label)),
        );
      })
      .catch(() => {
        if (active) setOptions([]);
      });

    return () => {
      active = false;
    };
  }, [fetchPage, toOption]);

  return options;
}
