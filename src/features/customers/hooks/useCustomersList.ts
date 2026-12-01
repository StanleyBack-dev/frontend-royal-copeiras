import { useMemo } from "react";
import { useRecordFilter } from "../../../hooks/list/useRecordFilter";
import { useRecordOptions } from "../../../hooks/list/useRecordOptions";
import { getCustomerTableColumns } from "../model/listing";
import { toCustomerOption } from "../model/options";
import { fetchCustomers } from "../services/customer.service";

export function useCustomersList() {
  const { recordId, setRecordId } = useRecordFilter();
  const options = useRecordOptions(fetchCustomers, toCustomerOption);
  const columns = useMemo(() => getCustomerTableColumns(), []);

  return { recordId, setRecordId, options, columns };
}
