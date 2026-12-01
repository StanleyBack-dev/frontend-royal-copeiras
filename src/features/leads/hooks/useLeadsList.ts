import { useMemo } from "react";
import { useRecordOptions } from "../../../hooks/list/useRecordOptions";
import { getLeadTableColumns, toLeadOption } from "../model/listing";
import { fetchLeads } from "../services/lead.service";

export function useLeadsList() {
  const leadOptions = useRecordOptions(fetchLeads, toLeadOption);
  const columns = useMemo(() => getLeadTableColumns(), []);

  return { leadOptions, columns };
}
