import { fetchAllPages } from "@/api/shared/fetch-all-pages";
import ConfirmDialog from "@/components/molecules/ConfirmDialog";
import {
  budgetStatusFilterOptions,
  OPEN_BUDGET_STATUSES,
} from "@/features/budgets/model/status";
import { ALL_STATUSES, getStatusFilter } from "@/shared/lists/status-filter";
import ListFiltersPanel from "@/components/molecules/ListFiltersPanel";
import ListPager from "@/components/molecules/ListPager";
import ListPageTemplate from "@/components/templates/list/ListPageTemplate";
import { Combobox, DataTable } from "@/design-system";
import NewRecordLink from "@/components/molecules/NewRecordLink";
import { useListFilterOptions } from "@/hooks/list/useListFilterOptions";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { budgetRoutePaths } from "@/router";
import {
  budgetUiCopy,
  renderBudgetActions,
  useBudgetsList,
} from "@/features/budgets";
import { fetchContracts } from "@/features/contracts/services/contract.service";
import type { Contract } from "@/api/contracts/schema";
import type { Budget } from "@/api/budgets/schema";
import { useBudgetsContext } from "@/features/budgets/context/useBudgetsContext";

export default function Budgets() {
  const {
    budgets,
    leads,
    loading,
    pagination,
    filters,
    setLimit,
    setFilters,
    clearFilters,
    nextPage,
    prevPage,
  } = useBudgetsContext();
  const navigate = useNavigate();

  const [contracts, setContracts] = useState<Contract[] | undefined>(undefined);

  useEffect(() => {
    let cancelled = false;

    async function loadContracts() {
      try {
        const result = await fetchAllPages(fetchContracts);
        if (!cancelled) setContracts(result);
      } catch {
        // best-effort; keep contracts undefined
      }
    }

    void loadContracts();

    return () => {
      cancelled = true;
    };
  }, []);

  const [budgetToDuplicate, setBudgetToDuplicate] = useState<Budget | null>(
    null,
  );

  const filterOptions = useListFilterOptions("budgets");

  const { columns } = useBudgetsList({
    leads,
    contracts,
  });

  const statusOptions = [
    { value: OPEN_BUDGET_STATUSES, label: "Em aberto" },
    { value: ALL_STATUSES, label: "Todos os status" },
    ...budgetStatusFilterOptions,
  ];

  return (
    <ListPageTemplate
      title={budgetUiCopy.list.title}
      description={budgetUiCopy.list.description}
      actions={
        <NewRecordLink
          label={budgetUiCopy.list.newAction}
          to={budgetRoutePaths.create}
        />
      }
      filters={
        <ListFiltersPanel
          hasActiveFilters={Object.values(filters).some(Boolean)}
          onClear={() => void clearFilters()}
        >
          <Combobox
            label="Orçamento"
            placeholder="Todos os orçamentos"
            options={filterOptions.budgets}
            value={filters.idBudgets || null}
            onSelect={(value) => void setFilters({ idBudgets: value ?? "" })}
          />
          <Combobox
            label="Lead"
            placeholder="Todos os leads"
            options={filterOptions.leads}
            value={filters.idLeads || null}
            onSelect={(value) => void setFilters({ idLeads: value ?? "" })}
          />
          <Combobox
            label="Contrato"
            placeholder="Todos os contratos"
            options={filterOptions.contracts}
            value={filters.idContracts || null}
            onSelect={(value) => void setFilters({ idContracts: value ?? "" })}
          />
          <Combobox
            label="Status"
            placeholder="Em aberto"
            options={statusOptions}
            value={getStatusFilter(filters, OPEN_BUDGET_STATUSES)}
            onSelect={(value) => void setFilters({ status: value ?? "" })}
            clearable={false}
          />
        </ListFiltersPanel>
      }
      loading={loading}
      isEmpty={budgets.length === 0}
      emptyMessage={budgetUiCopy.list.emptyMessage}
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
        rows={budgets}
        columns={columns}
        getId={(budget) => budget.idBudgets}
        renderActions={(budget, variant) =>
          renderBudgetActions(budget, variant, setBudgetToDuplicate)
        }
      />

      <ConfirmDialog
        open={budgetToDuplicate !== null}
        title="Duplicar orçamento"
        description={
          budgetToDuplicate
            ? `Criar um novo orçamento (rascunho) a partir de ${budgetToDuplicate.budgetNumber}? Os dados serão copiados e você poderá ajustá-los antes de salvar.`
            : ""
        }
        confirmLabel="Duplicar"
        onCancel={() => setBudgetToDuplicate(null)}
        onConfirm={() => {
          if (budgetToDuplicate) {
            navigate(
              `${budgetRoutePaths.create}?duplicateFrom=${budgetToDuplicate.idBudgets}`,
            );
          }
          setBudgetToDuplicate(null);
        }}
      />
    </ListPageTemplate>
  );
}
