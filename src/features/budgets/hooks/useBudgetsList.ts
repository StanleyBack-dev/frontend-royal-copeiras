import { useCallback, useMemo } from "react";
import type { Lead } from "../../../api/leads/schema";
import type { Contract } from "../../../api/contracts/schema";
import { getBudgetTableColumns } from "../model/listing";

export function useBudgetsList({
  leads,
  contracts,
}: {
  leads: Lead[];
  contracts?: Contract[];
}) {
  const leadsMap = useMemo(
    () => new Map(leads.map((lead) => [lead.idLeads, lead.name])),
    [leads],
  );

  const resolveLeadName = useCallback(
    (idLeads?: string) => {
      if (!idLeads) {
        return "Sem lead vinculado";
      }

      return leadsMap.get(idLeads) || "Lead não encontrado";
    },
    [leadsMap],
  );

  const contractsMap = useMemo(() => {
    const map = new Map<
      string,
      { idContracts: string; contractNumber: string }
    >();
    if (contracts) {
      for (const c of contracts) {
        map.set(c.idBudgets, {
          idContracts: c.idContracts,
          contractNumber: c.contractNumber,
        });
      }
    }
    return map;
  }, [contracts]);

  const resolveContract = useCallback(
    (idBudgets: string) => {
      return contractsMap.get(idBudgets);
    },
    [contractsMap],
  );

  const columns = useMemo(
    () => getBudgetTableColumns(resolveLeadName, resolveContract),
    [resolveLeadName, resolveContract],
  );

  return {
    columns,
    resolveLeadName,
  };
}
