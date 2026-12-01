import ListPager from "@/components/molecules/ListPager";
import ListFiltersPanel from "@/components/molecules/ListFiltersPanel";
import ListPageTemplate from "@/components/templates/list/ListPageTemplate";
import { Combobox, DataTable } from "@/design-system";
import NewRecordLink from "@/components/molecules/NewRecordLink";
import { leadRoutePaths } from "@/router";
import { leadUiCopy, renderLeadActions, useLeadsList } from "@/features/leads";
import { useLeadsContext } from "@/features/leads/context/useLeadsContext";

export default function Leads() {
  const {
    leads,
    loading,
    pagination,
    filters,
    setLimit,
    setFilters,
    clearFilters,
    nextPage,
    prevPage,
  } = useLeadsContext();
  const { leadOptions, columns } = useLeadsList();

  const statusOptions = [
    { value: "new", label: leadUiCopy.form.options.new },
    { value: "qualified", label: leadUiCopy.form.options.qualified },
    { value: "won", label: leadUiCopy.form.options.won },
    { value: "lost", label: leadUiCopy.form.options.lost },
  ];

  return (
    <ListPageTemplate
      title={leadUiCopy.listing.title}
      description={leadUiCopy.listing.description}
      actions={
        <NewRecordLink
          label={leadUiCopy.listing.newAction}
          to={leadRoutePaths.create}
        />
      }
      filters={
        <ListFiltersPanel
          hasActiveFilters={Boolean(filters.status || filters.idLeads)}
          onClear={() => void clearFilters()}
        >
          <Combobox
            label="Lead"
            placeholder="Todos os leads"
            options={leadOptions}
            value={filters.idLeads || null}
            onSelect={(value) => void setFilters({ idLeads: value ?? "" })}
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
      isEmpty={leads.length === 0}
      emptyMessage={leadUiCopy.listing.emptyMessage}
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
        rows={leads}
        columns={columns}
        getId={(lead) => lead.idLeads}
        renderActions={renderLeadActions}
      />
    </ListPageTemplate>
  );
}
