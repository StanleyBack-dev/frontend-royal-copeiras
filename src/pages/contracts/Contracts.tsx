import { ALL_STATUSES, getStatusFilter } from "@/shared/lists/status-filter";
import {
  contractStatusFilterOptions,
  PENDING_CONTRACT_STATUSES,
} from "@/features/contracts/model/status";
import { useListFilterOptions } from "@/hooks/list/useListFilterOptions";
import ListFiltersPanel from "@/components/molecules/ListFiltersPanel";
import ListPager from "@/components/molecules/ListPager";
import ListPageTemplate from "@/components/templates/list/ListPageTemplate";
import { Combobox, DataTable } from "@/design-system";
import NewRecordLink from "@/components/molecules/NewRecordLink";
import {
  contractUiCopy,
  renderContractActions,
  useContractsList,
} from "@/features/contracts";
import { useContractsContext } from "@/features/contracts/context/useContractsContext";
import { contractRoutePaths } from "@/router";

export default function Contracts() {
  const {
    contracts,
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
  } = useContractsContext();
  const { columns } = useContractsList({
    leads,
    budgets,
  });

  const filterOptions = useListFilterOptions("contracts");

  const statusOptions = [
    { value: PENDING_CONTRACT_STATUSES, label: "Pendentes" },
    { value: ALL_STATUSES, label: "Todos os status" },
    ...contractStatusFilterOptions,
  ];

  const statusFilter = getStatusFilter(filters, PENDING_CONTRACT_STATUSES);

  return (
    <ListPageTemplate
      title={contractUiCopy.list.title}
      description={contractUiCopy.list.description}
      actions={
        <NewRecordLink
          label={contractUiCopy.list.newAction}
          to={contractRoutePaths.create}
        />
      }
      filters={
        <ListFiltersPanel
          hasActiveFilters={Object.values(filters).some(Boolean)}
          onClear={() => void clearFilters()}
        >
          <Combobox
            label="Status"
            placeholder="Pendentes"
            options={statusOptions}
            value={statusFilter}
            onSelect={(value) =>
              void setFilters({
                status: value ?? "",
              })
            }
            clearable={false}
          />
          <Combobox
            label="Contrato"
            placeholder="Todos os contratos"
            options={filterOptions.contracts}
            value={filters.idContracts || null}
            onSelect={(value) => void setFilters({ idContracts: value ?? "" })}
          />
          <Combobox
            label="Lead"
            placeholder="Todos os leads"
            options={filterOptions.leads}
            value={filters.idLeads || null}
            onSelect={(value) => void setFilters({ idLeads: value ?? "" })}
          />
          <Combobox
            label="Cliente"
            placeholder="Todos os clientes"
            options={filterOptions.customers}
            value={filters.idCustomers || null}
            onSelect={(value) => void setFilters({ idCustomers: value ?? "" })}
          />
          <Combobox
            label="Orçamento"
            placeholder="Todos os orçamentos"
            options={filterOptions.budgets}
            value={filters.idBudgets || null}
            onSelect={(value) => void setFilters({ idBudgets: value ?? "" })}
          />
        </ListFiltersPanel>
      }
      loading={loading}
      isEmpty={contracts.length === 0}
      emptyMessage={contractUiCopy.list.emptyMessage}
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
        rows={contracts}
        columns={columns}
        getId={(contract) => contract.idContracts}
        renderActions={renderContractActions}
      />
    </ListPageTemplate>
  );
}
