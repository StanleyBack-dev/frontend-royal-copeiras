import { useMemo } from "react";
import type { Budget } from "@/api/budgets/schema";
import type { Contract } from "@/api/contracts/schema";
import type { Event } from "@/api/events/schema";
import type { Lead } from "@/api/leads/schema";
import { getPaymentTableColumns } from "../model/listing";

export function usePaymentsList({
  budgets,
  contracts,
  events,
  leads,
}: {
  budgets: Budget[];
  contracts: Contract[];
  events: Event[];
  leads: Lead[];
}) {
  const columns = useMemo(
    () => getPaymentTableColumns({ budgets, contracts, events, leads }),
    [budgets, contracts, events, leads],
  );

  return {
    columns,
  };
}
