import ListFiltersPanel from "@/components/molecules/ListFiltersPanel";
import ListPager from "@/components/molecules/ListPager";
import NewRecordLink from "@/components/molecules/NewRecordLink";
import ListPageTemplate from "@/components/templates/list/ListPageTemplate";
import { Combobox, DataTable } from "@/design-system";
import {
  supplyUiCopy,
  renderSupplyActions,
  useSuppliesList,
} from "@/features/supplies";
import { useSuppliesContext } from "@/features/supplies/context/useSuppliesContext";
import { supplyRoutePaths } from "@/router/navigation/paths";

export default function Supplies() {
  const { supplies, loading, pagination, setLimit, nextPage, prevPage } =
    useSuppliesContext();
  const { recordId, setRecordId, options, columns } = useSuppliesList();

  return (
    <ListPageTemplate
      title={supplyUiCopy.listing.title}
      description={supplyUiCopy.listing.description}
      actions={
        <NewRecordLink
          label={supplyUiCopy.listing.newAction}
          to={supplyRoutePaths.create}
        />
      }
      filters={
        <ListFiltersPanel
          hasActiveFilters={Boolean(recordId)}
          onClear={() => setRecordId(null)}
        >
          <Combobox
            label="Material"
            placeholder="Todos os materiais"
            options={options}
            value={recordId}
            onSelect={setRecordId}
          />
        </ListFiltersPanel>
      }
      loading={loading}
      isEmpty={supplies.length === 0}
      emptyMessage={supplyUiCopy.listing.emptyMessage}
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
        rows={supplies}
        columns={columns}
        getId={(supply) => supply.idSupplies}
        renderActions={renderSupplyActions}
      />
    </ListPageTemplate>
  );
}
