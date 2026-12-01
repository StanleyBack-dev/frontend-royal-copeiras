import { useMemo } from "react";
import type { Supply } from "../../../api/supplies/schema";
import type { ComboboxOption } from "../../../design-system";
import { useRecordFilter } from "../../../hooks/list/useRecordFilter";
import { useRecordOptions } from "../../../hooks/list/useRecordOptions";
import { getSupplyTableColumns } from "../model/listing";
import { fetchSupplies } from "../services/supply.service";

function toOption(supply: Supply): ComboboxOption {
  return { value: supply.idSupplies, label: supply.name };
}

export function useSuppliesList() {
  const { recordId, setRecordId } = useRecordFilter();
  const options = useRecordOptions(fetchSupplies, toOption);
  const columns = useMemo(() => getSupplyTableColumns(), []);

  return { recordId, setRecordId, options, columns };
}
