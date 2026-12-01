import { fetchAllPages } from "@/api/shared/fetch-all-pages";
import ListFiltersPanel from "@/components/molecules/ListFiltersPanel";
import ListPager from "@/components/molecules/ListPager";
import ListPageTemplate from "@/components/templates/list/ListPageTemplate";
import { Combobox, DataTable } from "@/design-system";
import { useEffect, useState } from "react";
import {
  paymentUiCopy,
  renderPaymentActions,
  usePaymentsList,
} from "@/features/payments";
import { usePaymentsContext } from "@/features/payments/context/usePaymentsContext";
import { fetchLeads } from "@/features/leads/services/lead.service";
import { toLeadOption } from "@/features/leads/model/listing";
import { toContractOption } from "@/features/contracts/model/options";
import type { Lead } from "@/api/leads/schema";

export default function Payments() {
  const {
    payments,
    budgets,
    contracts,
    events,
    loading,
    pagination,
    filters,
    setLimit,
    setFilters,
    clearFilters,
    nextPage,
    prevPage,
  } = usePaymentsContext();

  const [leads, setLeads] = useState<Lead[]>([]);

  useEffect(() => {
    let cancelled = false;

    async function loadLeads() {
      try {
        const result = await fetchAllPages(fetchLeads);
        if (!cancelled) setLeads(result);
      } catch {
        // best-effort; keep leads empty
      }
    }

    void loadLeads();

    return () => {
      cancelled = true;
    };
  }, []);

  const { columns } = usePaymentsList({
    budgets,
    contracts,
    events,
    leads,
  });

  const statusOptions = [
    {
      value: "pendente",
      label: paymentUiCopy.form.options.statuses.pendente,
    },
    { value: "parcial", label: paymentUiCopy.form.options.statuses.parcial },
    { value: "pago", label: paymentUiCopy.form.options.statuses.pago },
    {
      value: "cancelado",
      label: paymentUiCopy.form.options.statuses.cancelado,
    },
  ];

  return (
    <ListPageTemplate
      title={paymentUiCopy.list.title}
      description={paymentUiCopy.list.description}
      filters={
        <ListFiltersPanel
          hasActiveFilters={Object.values(filters).some(Boolean)}
          onClear={() => void clearFilters()}
        >
          <Combobox
            label="Lead"
            placeholder="Todos os leads"
            options={leads.map(toLeadOption)}
            value={filters.idLeads || null}
            onSelect={(value) => void setFilters({ idLeads: value ?? "" })}
          />
          <Combobox
            label="Contrato"
            placeholder="Todos os contratos"
            options={contracts.map(toContractOption)}
            value={filters.idContracts || null}
            onSelect={(value) => void setFilters({ idContracts: value ?? "" })}
          />
          <Combobox
            label="Orçamento"
            placeholder="Todos os orçamentos"
            options={budgets.map((budget) => ({
              value: budget.idBudgets,
              label: budget.budgetNumber,
            }))}
            value={filters.idBudgets || null}
            onSelect={(value) => void setFilters({ idBudgets: value ?? "" })}
          />
          <Combobox
            label="Status"
            placeholder="Todos os status"
            options={statusOptions}
            value={filters.status || null}
            onSelect={(value) => void setFilters({ status: value ?? "" })}
          />
        </ListFiltersPanel>
      }
      loading={loading}
      isEmpty={payments.length === 0}
      emptyMessage={paymentUiCopy.list.emptyMessage}
      pager={
        <ListPager
          pagination={pagination}
          loading={loading}
          onLimitChange={(limit) => void setLimit(limit)}
          onPrev={() => void prevPage()}
          onNext={() => void nextPage()}
        />
      }
    >
      <DataTable
        rows={payments}
        columns={columns}
        getId={(payment) => payment.idPayments}
        renderActions={renderPaymentActions}
      />
    </ListPageTemplate>
  );
}
