import ListFiltersPanel from "@/components/molecules/ListFiltersPanel";
import ListPager from "@/components/molecules/ListPager";
import ListPageTemplate from "@/components/templates/list/ListPageTemplate";
import { Combobox, DataTable } from "@/design-system";
import {
  customerUiCopy,
  renderCustomerActions,
  useCustomersList,
} from "@/features/customers";
import { useCustomersContext } from "@/features/customers/context/useCustomersContext";

export default function Customers() {
  const { customers, loading, pagination, setLimit, nextPage, prevPage } =
    useCustomersContext();
  const { recordId, setRecordId, options, columns } = useCustomersList();

  return (
    <ListPageTemplate
      title={customerUiCopy.listing.title}
      description={customerUiCopy.listing.description}
      filters={
        <ListFiltersPanel
          hasActiveFilters={Boolean(recordId)}
          onClear={() => setRecordId(null)}
        >
          <Combobox
            label="Cliente"
            placeholder="Todos os clientes"
            options={options}
            value={recordId}
            onSelect={setRecordId}
          />
        </ListFiltersPanel>
      }
      loading={loading}
      isEmpty={customers.length === 0}
      emptyMessage={customerUiCopy.listing.emptyMessage}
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
        rows={customers}
        columns={columns}
        getId={(customer) => customer.idCustomers}
        renderActions={renderCustomerActions}
      />
    </ListPageTemplate>
  );
}
