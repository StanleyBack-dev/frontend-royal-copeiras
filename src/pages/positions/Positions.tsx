import ListFiltersPanel from "@/components/molecules/ListFiltersPanel";
import ListPager from "@/components/molecules/ListPager";
import NewRecordLink from "@/components/molecules/NewRecordLink";
import ListPageTemplate from "@/components/templates/list/ListPageTemplate";
import { Combobox, DataTable } from "@/design-system";
import {
  positionUiCopy,
  renderPositionActions,
  usePositionsList,
} from "@/features/positions";
import { usePositionsContext } from "@/features/positions/context/usePositionsContext";
import { positionRoutePaths } from "@/router/navigation/paths";

export default function Positions() {
  const { positions, loading, pagination, setLimit, nextPage, prevPage } =
    usePositionsContext();
  const { recordId, setRecordId, options, columns } = usePositionsList();

  return (
    <ListPageTemplate
      title={positionUiCopy.listing.title}
      description={positionUiCopy.listing.description}
      actions={
        <NewRecordLink
          label={positionUiCopy.listing.newAction}
          to={positionRoutePaths.create}
        />
      }
      filters={
        <ListFiltersPanel
          hasActiveFilters={Boolean(recordId)}
          onClear={() => setRecordId(null)}
        >
          <Combobox
            label="Cargo"
            placeholder="Todos os cargos"
            options={options}
            value={recordId}
            onSelect={setRecordId}
          />
        </ListFiltersPanel>
      }
      loading={loading}
      isEmpty={positions.length === 0}
      emptyMessage={positionUiCopy.listing.emptyMessage}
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
        rows={positions}
        columns={columns}
        getId={(position) => position.idPositions}
        renderActions={renderPositionActions}
      />
    </ListPageTemplate>
  );
}
