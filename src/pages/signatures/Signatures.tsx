import { useMemo } from "react";
import { Combobox } from "@/design-system";
import { toContractOption } from "@/features/contracts/model/options";
import { fetchContracts } from "@/features/contracts/services/contract.service";
import { toCustomerOption } from "@/features/customers/model/options";
import { fetchCustomers } from "@/features/customers/services/customer.service";
import { useRecordOptions } from "@/hooks/list/useRecordOptions";
import ListFiltersPanel from "@/components/molecules/ListFiltersPanel";
import ListPager from "@/components/molecules/ListPager";
import ListPageTemplate from "@/components/templates/list/ListPageTemplate";
import {
  useSignaturesContext,
  signatureUiCopy,
  getSignatureStatusLabel,
  groupSignaturesByContract,
} from "@/features/signatures";
import SignatureGroupList from "@/features/signatures/components/SignatureGroupList";

export default function Signatures() {
  const {
    items,
    loading,
    filters,
    pagination,
    setLimit,
    setFilters,
    clearFilters,
    nextPage,
    prevPage,
    statusOptions,
  } = useSignaturesContext();

  const groups = useMemo(() => groupSignaturesByContract(items), [items]);

  const customerOptions = useRecordOptions(fetchCustomers, toCustomerOption);
  const contractOptions = useRecordOptions(fetchContracts, toContractOption);

  return (
    <ListPageTemplate
      title={signatureUiCopy.list.title}
      description={signatureUiCopy.list.description}
      filters={
        <ListFiltersPanel
          hasActiveFilters={Object.values(filters).some(Boolean)}
          onClear={clearFilters}
        >
          <Combobox
            label="Cliente"
            placeholder="Todos os clientes"
            options={customerOptions}
            value={filters.idCustomers || null}
            onSelect={(value) => setFilters({ idCustomers: value ?? "" })}
          />
          <Combobox
            label="Contrato"
            placeholder="Todos os contratos"
            options={contractOptions}
            value={filters.idContracts || null}
            onSelect={(value) => setFilters({ idContracts: value ?? "" })}
          />
          <Combobox
            label="Status"
            placeholder="Todos os status"
            options={statusOptions.map((status) => ({
              value: status,
              label: getSignatureStatusLabel(status),
            }))}
            value={filters.status || null}
            onSelect={(value) => setFilters({ status: value ?? "" })}
          />
        </ListFiltersPanel>
      }
      loading={loading}
      isEmpty={groups.length === 0}
      emptyMessage={signatureUiCopy.list.emptyMessage}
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
      <SignatureGroupList groups={groups} />
    </ListPageTemplate>
  );
}
