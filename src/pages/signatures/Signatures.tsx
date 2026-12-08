import { useMemo, useState } from "react";
import ConfirmDialog from "@/components/molecules/ConfirmDialog";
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
  groupSignaturesByContract,
} from "@/features/signatures";
import type { SignatureContractGroup } from "@/features/signatures/model/listing";
import {
  PENDING_SIGNATURE_CONTRACT_STATUS,
  signatureContractStatusFilterOptions,
} from "@/features/signatures/model/status";
import { ALL_STATUSES, getStatusFilter } from "@/shared/lists/status-filter";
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
    updatingRowId,
    confirmSignature,
  } = useSignaturesContext();
  const [groupToConfirm, setGroupToConfirm] =
    useState<SignatureContractGroup | null>(null);

  const statusOptions = [
    { value: PENDING_SIGNATURE_CONTRACT_STATUS, label: "Pendentes" },
    { value: ALL_STATUSES, label: "Todos os status" },
    ...signatureContractStatusFilterOptions,
  ];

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
            placeholder="Pendentes"
            options={statusOptions}
            value={getStatusFilter(filters, PENDING_SIGNATURE_CONTRACT_STATUS)}
            onSelect={(value) => setFilters({ status: value ?? "" })}
            clearable={false}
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
      <SignatureGroupList
        groups={groups}
        updatingContractId={updatingRowId}
        onConfirmSignature={setGroupToConfirm}
      />

      <ConfirmDialog
        open={groupToConfirm !== null}
        title={signatureUiCopy.confirm.title}
        description={signatureUiCopy.confirm.description}
        confirmLabel={signatureUiCopy.confirm.confirmLabel}
        cancelLabel={signatureUiCopy.confirm.cancelLabel}
        onCancel={() => setGroupToConfirm(null)}
        onConfirm={() => {
          if (groupToConfirm) {
            void confirmSignature(groupToConfirm.idContracts);
          }
          setGroupToConfirm(null);
        }}
      />
    </ListPageTemplate>
  );
}
