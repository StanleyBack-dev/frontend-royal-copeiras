import { useMemo } from "react";
import type { Position } from "../../../api/positions/schema";
import type { ComboboxOption } from "../../../design-system";
import { useRecordFilter } from "../../../hooks/list/useRecordFilter";
import { useRecordOptions } from "../../../hooks/list/useRecordOptions";
import { getPositionTableColumns } from "../model/listing";
import { fetchPositions } from "../services/position.service";

function toOption(position: Position): ComboboxOption {
  return { value: position.idPositions, label: position.name };
}

export function usePositionsList() {
  const { recordId, setRecordId } = useRecordFilter();
  const options = useRecordOptions(fetchPositions, toOption);
  const columns = useMemo(() => getPositionTableColumns(), []);

  return { recordId, setRecordId, options, columns };
}
