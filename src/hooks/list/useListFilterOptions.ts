import { useEffect, useState } from "react";
import { getListFilterOptions } from "../../api/filter-options/methods";
import type { FilterOptionsList } from "../../api/filter-options/schema";
import type { ComboboxOption } from "../../design-system";

export interface ListFilterComboboxOptions {
  leads: ComboboxOption[];
  customers: ComboboxOption[];
  budgets: ComboboxOption[];
  contracts: ComboboxOption[];
  events: ComboboxOption[];
}

const EMPTY: ListFilterComboboxOptions = {
  leads: [],
  customers: [],
  budgets: [],
  contracts: [],
  events: [],
};

function toComboboxOptions(
  options: Array<{ value: string; label: string; description?: string | null }>,
): ComboboxOption[] {
  return options.map(({ value, label, description }) => ({
    value,
    label,
    description: description ?? undefined,
  }));
}

/**
 * The options of the record filters of a list (lead, customer, budget,
 * contract): only the records that list references, so choosing one never
 * leads to an empty list. Best effort: on failure the filters have no options.
 */
export function useListFilterOptions(
  list: FilterOptionsList,
): ListFilterComboboxOptions {
  const [options, setOptions] = useState<ListFilterComboboxOptions>(EMPTY);

  useEffect(() => {
    let active = true;

    getListFilterOptions(list)
      .then((result) => {
        if (!active) return;
        setOptions({
          leads: toComboboxOptions(result.leads),
          customers: toComboboxOptions(result.customers),
          budgets: toComboboxOptions(result.budgets),
          contracts: toComboboxOptions(result.contracts),
          events: toComboboxOptions(result.events),
        });
      })
      .catch(() => {
        if (active) setOptions(EMPTY);
      });

    return () => {
      active = false;
    };
  }, [list]);

  return options;
}
