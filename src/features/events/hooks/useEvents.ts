import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { EventSchema } from "../../../api/events/schema";
import { getEvents } from "../../../api/events/methods/get-list";
import { updateEventAssignment } from "../../../api/events/methods/update-assignment";
import { updateEvent } from "../../../api/events/methods/update-event";
import { getHttpErrorMessage } from "../../../api/shared/http-error";
import { useToast } from "../../../shared/toast/useToast";
import {
  getEventTableColumns,
  sortEventsByNearestDate,
  type EventItem,
} from "../model/listing";
import { eventUiCopy } from "../model/messages";
import { resolveEventPeriod, type EventPeriod } from "../model/period";
import type {
  EventStatus,
  UpdateEventAssignmentPayload,
  UpdateEventPayload,
} from "../../../api/events/schema";

interface EventFilters {
  idEvents: string;
  idCustomers: string;
  idContracts: string;
  period: EventPeriod;
  /** YYYY-MM, when the period is "month". */
  month: string;
}

const EMPTY_FILTERS: EventFilters = {
  idEvents: "",
  idCustomers: "",
  idContracts: "",
  period: "",
  month: "",
};

type EventsHeaderTab = EventStatus | "" | "__upcoming__";

const DEFAULT_LIMIT = 10;

export function useEvents() {
  const [items, setItems] = useState<EventItem[]>([]);
  const [updatingEventStatusIds, setUpdatingEventStatusIds] = useState<
    Set<string>
  >(new Set());
  const [loading, setLoading] = useState(false);
  const latestRequestRef = useRef(0);
  const [openedEvent, setOpenedEvent] = useState<EventItem | null>(null);
  const [missingEventId, setMissingEventId] = useState<string | null>(null);
  const [activeStatusTab, setActiveStatusTab] = useState<EventsHeaderTab>("");
  const [pagination, setPagination] = useState({
    total: 0,
    currentPage: 1,
    limit: DEFAULT_LIMIT,
    totalPages: 0,
    hasNextPage: false,
  });
  const [filters, setFiltersState] = useState<EventFilters>(EMPTY_FILTERS);
  const { showError, showSuccess } = useToast();

  const load = useCallback(async () => {
    const request = ++latestRequestRef.current;
    setLoading(true);
    try {
      const eventDays = resolveEventPeriod(filters.period, filters.month);
      const response = await getEvents({
        eventDateFrom: eventDays?.from,
        eventDateTo: eventDays?.to,
        page: pagination.currentPage,
        limit: pagination.limit,
        idEvents: filters.idEvents || undefined,
        idCustomers: filters.idCustomers || undefined,
        idContracts: filters.idContracts || undefined,
        upcoming: activeStatusTab === "__upcoming__" || undefined,
        status:
          activeStatusTab && activeStatusTab !== "__upcoming__"
            ? activeStatusTab
            : undefined,
      });

      if (request !== latestRequestRef.current) return;

      const parsed = EventSchema.array().safeParse(response.items);
      if (!parsed.success) {
        throw new Error("Dados de eventos inválidos");
      }

      // Upcoming events already come with the nearest first.
      setItems(
        activeStatusTab === "__upcoming__"
          ? parsed.data
          : sortEventsByNearestDate(parsed.data),
      );
      setOpenedEvent(null);
      setPagination({
        total: response.total,
        currentPage: response.currentPage,
        limit: response.limit,
        totalPages: response.totalPages,
        hasNextPage: response.hasNextPage,
      });
    } catch (error) {
      if (request !== latestRequestRef.current) return;
      const message = getHttpErrorMessage(
        error,
        eventUiCopy.errors.loadFallback,
      );
      showError(eventUiCopy.errors.loadFallback, message);
    } finally {
      if (request === latestRequestRef.current) setLoading(false);
    }
  }, [
    activeStatusTab,
    filters.idEvents,
    filters.idCustomers,
    filters.idContracts,
    filters.period,
    filters.month,
    pagination.currentPage,
    pagination.limit,
    showError,
  ]);

  useEffect(() => {
    void load();
  }, [load]);

  // The detail page opens events outside the loaded page (a link, a refresh).
  const loadEvent = useCallback(
    async (idEvents: string) => {
      setMissingEventId(null);

      try {
        const response = await getEvents({ idEvents });
        const parsed = EventSchema.array().safeParse(response.items);
        const found = parsed.success ? parsed.data[0] : undefined;

        setOpenedEvent(found ?? null);
        if (!found) setMissingEventId(idEvents);
      } catch (error) {
        setMissingEventId(idEvents);
        const message = getHttpErrorMessage(
          error,
          eventUiCopy.errors.loadFallback,
        );
        showError(eventUiCopy.errors.loadFallback, message);
      }
    },
    [showError],
  );

  const allItems = useMemo(
    () =>
      openedEvent && !items.some((i) => i.idEvents === openedEvent.idEvents)
        ? [...items, openedEvent]
        : items,
    [items, openedEvent],
  );

  function setFilters(partial: Partial<EventFilters>) {
    setFiltersState((prev) => ({ ...prev, ...partial }));
    setPagination((prev) => ({ ...prev, currentPage: 1 }));
  }

  function clearFilters() {
    setFiltersState(EMPTY_FILTERS);
    setActiveStatusTab("");
    setPagination((prev) => ({ ...prev, currentPage: 1 }));
  }

  function nextPage() {
    if (pagination.hasNextPage) {
      setPagination((prev) => ({
        ...prev,
        currentPage: prev.currentPage + 1,
      }));
    }
  }

  function prevPage() {
    if (pagination.currentPage > 1) {
      setPagination((prev) => ({
        ...prev,
        currentPage: prev.currentPage - 1,
      }));
    }
  }

  function setLimit(limit: number) {
    setPagination((prev) => ({ ...prev, limit, currentPage: 1 }));
  }

  function handleStatusTabChange(status: EventsHeaderTab) {
    setActiveStatusTab(status);
    setPagination((prev) => ({ ...prev, currentPage: 1 }));
  }

  async function handleUpdateAssignment(
    idEventAssignments: string,
    payload: UpdateEventAssignmentPayload,
  ) {
    return handleUpdateAssignments([
      {
        idEventAssignments,
        payload,
      },
    ]);
  }

  async function handleUpdateAssignments(
    updates: Array<{
      idEventAssignments: string;
      payload: UpdateEventAssignmentPayload;
    }>,
  ) {
    if (!updates.length) {
      return;
    }

    try {
      await Promise.all(
        updates.map((update) =>
          updateEventAssignment(update.idEventAssignments, update.payload),
        ),
      );
      showSuccess(
        eventUiCopy.success.assignmentUpdated,
        eventUiCopy.success.assignmentUpdated,
      );
      await load();
    } catch (error) {
      const message = getHttpErrorMessage(
        error,
        eventUiCopy.errors.updateFallback,
      );
      showError(eventUiCopy.errors.updateFallback, message);
      throw error;
    }
  }

  const handleUpdateEvent = useCallback(
    async (idEvents: string, payload: UpdateEventPayload) => {
      try {
        await updateEvent(idEvents, payload);
        showSuccess(
          eventUiCopy.success.eventUpdated,
          eventUiCopy.success.eventUpdated,
        );
        await load();
      } catch (error) {
        const message = getHttpErrorMessage(
          error,
          eventUiCopy.errors.updateFallback,
        );
        showError(eventUiCopy.errors.updateFallback, message);
        throw error;
      }
    },
    [load, showError, showSuccess],
  );

  const handleUpdateEventStatus = useCallback(
    async (item: EventItem, status: EventStatus) => {
      const currentStatus = item.status;
      if (currentStatus === status) {
        return;
      }

      setUpdatingEventStatusIds((prev) => {
        const next = new Set(prev);
        next.add(item.idEvents);
        return next;
      });

      setItems((prev) =>
        prev.map((eventItem) =>
          eventItem.idEvents === item.idEvents
            ? { ...eventItem, status }
            : eventItem,
        ),
      );

      try {
        await handleUpdateEvent(item.idEvents, { status });
      } catch {
        setItems((prev) =>
          prev.map((eventItem) =>
            eventItem.idEvents === item.idEvents
              ? { ...eventItem, status: currentStatus }
              : eventItem,
          ),
        );
      } finally {
        setUpdatingEventStatusIds((prev) => {
          const next = new Set(prev);
          next.delete(item.idEvents);
          return next;
        });
      }
    },
    [handleUpdateEvent],
  );

  const columns = useMemo(
    () =>
      getEventTableColumns((item, status) => {
        void handleUpdateEventStatus(item, status);
      }, updatingEventStatusIds),
    [updatingEventStatusIds, handleUpdateEventStatus],
  );

  return {
    items,
    allItems,
    loadEvent,
    missingEventId,
    loading,
    filters,
    setFilters,
    clearFilters,
    pagination,
    nextPage,
    prevPage,
    setLimit,
    columns,
    activeStatusTab,
    setActiveStatusTab: handleStatusTabChange,
    handleUpdateEvent,
    handleUpdateAssignment,
    handleUpdateAssignments,
    reload: load,
  };
}
