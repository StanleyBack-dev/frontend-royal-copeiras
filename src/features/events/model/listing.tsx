import { Eye } from "lucide-react";
import {
  Badge,
  RowAction,
  type DataTableColumn,
  type RowActionsVariant,
  type Tone,
} from "../../../design-system";
import type { Event, EventStatus } from "../../../api/events/schema";
import { eventRoutePaths } from "../../../router/navigation/paths";
import {
  formatCurrency,
  formatDateDisplay,
  formatDateTimeDisplay,
} from "../../../utils/format";
import EventStatusSelect from "../components/EventStatusSelect";
import { getEventStatusLabel, normalizeEventStatus } from "./constants";
import { eventUiCopy } from "./messages";

export type EventItem = Event;

const { columns } = eventUiCopy.list;

const STATUS_TONES: Record<EventStatus, Tone> = {
  scheduled: "info",
  in_progress: "warning",
  completed: "success",
  canceled: "neutral",
};

function getEventOrderTimestamp(item: EventItem): number {
  const eventDates = item.eventDates ?? [];
  const eventDateTimestamps = eventDates
    .map((date) => Date.parse(`${date}T12:00:00`))
    .filter((value) => Number.isFinite(value));

  if (eventDateTimestamps.length > 0) {
    return Math.max(...eventDateTimestamps);
  }

  return Date.parse(item.createdAt) || 0;
}

export function sortEventsByNearestDate(items: EventItem[]): EventItem[] {
  return [...items].sort((left, right) => {
    const byEventDate =
      getEventOrderTimestamp(right) - getEventOrderTimestamp(left);

    if (byEventDate !== 0) {
      return byEventDate;
    }

    return Date.parse(right.createdAt) - Date.parse(left.createdAt);
  });
}

function formatEventDates(dates?: string[] | null): string {
  if (!dates || dates.length === 0) return "-";
  return dates.map((date) => formatDateDisplay(date) || date).join(", ");
}

function getCustomerName(item: EventItem) {
  return item.customerName || item.leadName;
}

export function renderEventActions(
  item: EventItem,
  variant: RowActionsVariant,
) {
  return (
    <RowAction
      variant={variant}
      label="Ver detalhes"
      icon={<Eye aria-hidden />}
      to={eventRoutePaths.detail(item.idEvents)}
    />
  );
}

export function getEventTableColumns(
  onStatusChange: (item: EventItem, status: EventStatus) => void,
  updatingEventStatusIds: Set<string>,
): DataTableColumn<EventItem>[] {
  const renderStatusSelect = (item: EventItem) => (
    <EventStatusSelect
      event={item}
      updating={updatingEventStatusIds.has(item.idEvents)}
      onChange={onStatusChange}
    />
  );

  return [
    {
      key: "eventNumber",
      label: columns.eventNumber,
      className: "whitespace-nowrap",
      render: (item) => (
        <span className="md:font-semibold">{item.eventNumber || "-"}</span>
      ),
    },
    {
      key: "customer",
      label: "Cliente",
      mobile: "title",
      render: (item) => getCustomerName(item) || "-",
      renderMobile: (item) => getCustomerName(item) || item.eventNumber || "-",
    },
    {
      key: "eventDates",
      label: columns.eventDates,
      mobile: "subtitle",
      render: (item) => formatEventDates(item.eventDates),
    },
    {
      key: "status",
      label: columns.status,
      mobile: "hidden",
      render: renderStatusSelect,
    },
    {
      key: "statusBadge",
      label: columns.status,
      desktop: "hidden",
      mobile: "control",
      render: (item) => {
        const status = normalizeEventStatus(item.status);

        return (
          <Badge tone={status ? STATUS_TONES[status] : "neutral"}>
            {getEventStatusLabel(item.status)}
          </Badge>
        );
      },
    },
    {
      key: "statusChange",
      label: columns.status,
      desktop: "hidden",
      render: renderStatusSelect,
    },
    {
      key: "companyReceivable",
      label: columns.companyReceivable,
      className: "whitespace-nowrap tabular-nums",
      render: (item) => formatCurrency(item.companyReceivable),
    },
    {
      key: "eventLocation",
      label: columns.eventLocation,
      desktop: "detail",
      render: (item) => item.eventLocation || "-",
    },
    {
      key: "contractNumber",
      label: columns.contractNumber,
      desktop: "detail",
      render: (item) => item.contractNumber || "-",
    },
    {
      key: "budgetNumber",
      label: columns.budgetNumber,
      desktop: "detail",
      render: (item) => item.budgetNumber || "-",
    },
    {
      key: "totalRevenue",
      label: columns.totalRevenue,
      desktop: "detail",
      render: (item) => formatCurrency(item.totalRevenue),
    },
    {
      key: "totalCost",
      label: columns.totalCost,
      desktop: "detail",
      render: (item) => formatCurrency(item.totalCost),
    },
    {
      key: "createdAt",
      label: columns.createdAt,
      desktop: "detail",
      render: (item) => formatDateTimeDisplay(item.createdAt),
    },
  ];
}
