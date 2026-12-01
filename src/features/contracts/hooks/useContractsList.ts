import { useMemo } from "react";
import { useRecordOptions } from "../../../hooks/list/useRecordOptions";
import { toCustomerOption } from "../../customers/model/options";
import { fetchCustomers } from "../../customers/services/customer.service";
import type { Contract } from "../../../api/contracts/schema";
import type { Budget } from "../../../api/budgets/schema";
import type { Lead } from "../../../api/leads/schema";
import { getContractTableColumns } from "../model/listing";

export function useContractsList({
  leads = [],
  budgets = [],
}: {
  leads?: Lead[];
  budgets?: Budget[];
}) {
  const customerOptions = useRecordOptions(fetchCustomers, toCustomerOption);

  const columns = useMemo(() => {
    const resolveLeadName = (contract: Contract) => {
      const idLeads =
        contract.idLeads ||
        budgets.find((budget) => budget.idBudgets === contract.idBudgets)
          ?.idLeads;

      if (!idLeads) {
        return "";
      }

      return leads.find((lead) => lead.idLeads === idLeads)?.name || "";
    };

    return getContractTableColumns(resolveLeadName);
  }, [leads, budgets]);

  return {
    customerOptions,
    columns,
  };
}
