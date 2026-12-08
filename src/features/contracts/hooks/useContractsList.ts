import { useMemo } from "react";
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
    columns,
  };
}
