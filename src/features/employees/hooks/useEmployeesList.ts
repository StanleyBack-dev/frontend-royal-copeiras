import { useMemo } from "react";
import type { Employee } from "../../../api/employees/schema";
import type { ComboboxOption } from "../../../design-system";
import { useRecordFilter } from "../../../hooks/list/useRecordFilter";
import { useRecordOptions } from "../../../hooks/list/useRecordOptions";
import { getEmployeeTableColumns } from "../model/listing";
import { fetchEmployees } from "../services/employee.service";

function toOption(employee: Employee): ComboboxOption {
  return {
    value: employee.idEmployees,
    label: employee.name,
    description: employee.position || undefined,
  };
}

export function useEmployeesList() {
  const { recordId, setRecordId } = useRecordFilter();
  const options = useRecordOptions(fetchEmployees, toOption);
  const columns = useMemo(() => getEmployeeTableColumns(), []);

  return { recordId, setRecordId, options, columns };
}
