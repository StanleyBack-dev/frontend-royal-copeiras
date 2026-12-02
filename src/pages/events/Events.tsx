import { toContractOption } from "@/features/contracts/model/options";
import { fetchContracts } from "@/features/contracts/services/contract.service";
import { toCustomerOption } from "@/features/customers/model/options";
import { fetchCustomers } from "@/features/customers/services/customer.service";
import { useRecordOptions } from "@/hooks/list/useRecordOptions";
import ListFiltersPanel from "@/components/molecules/ListFiltersPanel";
import ListPager from "@/components/molecules/ListPager";
import ListPageTemplate from "@/components/templates/list/ListPageTemplate";
import Input from "@/components/atoms/Input";
import { Combobox, DataTable } from "@/design-system";
import {
  eventPeriodOptions,
  type EventPeriod,
} from "@/features/events/model/period";
import {
  renderEventActions,
  useEventsContext,
  eventUiCopy,
  ALL_EVENT_STATUSES,
  EVENT_STATUS_LABELS,
} from "@/features/events";
import type { EventStatus } from "@/api/events/schema";

type EventsHeaderTab = EventStatus | "" | "__upcoming__";

export default function Events() {
  const {
    items,
    columns,
    loading,
    filters,
    setFilters,
    clearFilters,
    pagination,
    setLimit,
    nextPage,
    prevPage,
    activeStatusTab,
    setActiveStatusTab,
  } = useEventsContext();

  const tabs: { value: EventsHeaderTab; label: string }[] = [
    { value: "__upcoming__", label: "Próximos" },
    ...ALL_EVENT_STATUSES.map((status) => ({
      value: status,
      label: EVENT_STATUS_LABELS[status],
    })),
  ];

  const customerOptions = useRecordOptions(fetchCustomers, toCustomerOption);
  const contractOptions = useRecordOptions(fetchContracts, toContractOption);

  return (
    <ListPageTemplate
      title={eventUiCopy.list.title}
      description={eventUiCopy.list.description}
      filters={
        <ListFiltersPanel
          hasActiveFilters={Boolean(
            activeStatusTab ||
            filters.idCustomers ||
            filters.idContracts ||
            filters.period,
          )}
          onClear={clearFilters}
        >
          <Combobox
            label="Status"
            placeholder="Todos os eventos"
            options={tabs}
            value={activeStatusTab || null}
            onSelect={(value) =>
              setActiveStatusTab((value ?? "") as EventsHeaderTab)
            }
          />
          <Combobox
            label="Período do evento"
            placeholder="Todas as datas"
            options={eventPeriodOptions}
            value={filters.period || null}
            onSelect={(value) =>
              setFilters({ period: (value ?? "") as EventPeriod })
            }
          />
          {filters.period === "month" ? (
            <Input
              type="month"
              label="Mês do evento"
              value={filters.month}
              onChange={(event) => setFilters({ month: event.target.value })}
            />
          ) : null}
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
        </ListFiltersPanel>
      }
      loading={loading}
      isEmpty={items.length === 0}
      emptyMessage={eventUiCopy.list.emptyMessage}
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
        rows={items}
        columns={columns}
        getId={(item) => item.idEvents}
        renderActions={renderEventActions}
      />
    </ListPageTemplate>
  );
}
