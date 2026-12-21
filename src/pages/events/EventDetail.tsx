import { fetchAllPages } from "@/api/shared/fetch-all-pages";
import { useEffect, useId, useMemo, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import {
  Badge,
  Card,
  cn,
  EmptyState,
  Spinner,
  TabPanel,
  Tabs,
  type TabItem,
} from "@/design-system";
import FormActionBar from "@/components/molecules/FormActionBar";
import CollapsiblePageHeader from "@/components/molecules/CollapsiblePageHeader";
import ManagementPanelTemplate from "@/components/templates/management/ManagementPanelTemplate";
import SectionCard from "@/components/organisms/SectionCard";
import Button from "@/components/atoms/Button";
import Input from "@/components/atoms/Input";
import Select from "@/components/atoms/Select";
import {
  useEventsContext,
  eventUiCopy,
  getEventStatusLabel,
} from "@/features/events";
import { getEventStatusTone } from "@/features/events/model/constants";
import { useToast } from "@/shared/toast/useToast";
import { getEmployees } from "@/api/employees/methods/get";
import type { Employee } from "@/api/employees/schema";
import { eventRoutePaths } from "@/router/navigation/paths";
import type {
  Event,
  EventAssignment,
  EventExtraExpense,
  UpdateEventAssignmentPayload,
} from "@/api/events/schema";
import {
  formatCurrencyInput,
  parseCurrencyInput,
} from "@/features/budgets/model/formatters";
import {
  eventOvertimeOptions,
  formatOvertimeMinutes,
  toCurrencyInputValue,
} from "@/features/events/model/overtime";
import {
  formatCurrencyBRL,
  formatEventDayLong,
  formatEventDayLabel,
  formatEventDayShort,
} from "@/features/events/model/formatters";
import EventExtraExpensesEditor, {
  type EventExtraExpenseDraft,
  type EventExtraExpenseDraftErrors,
} from "@/features/events/components/EventExtraExpensesEditor";
import EventAssignmentCard, {
  type EventAssignmentDraft,
  type EventAssignmentDraftErrors,
} from "@/features/events/components/EventAssignmentCard";
import EventDayCard from "@/features/events/components/EventDayCard";
import EventFinancialSummary from "@/features/events/components/EventFinancialSummary";
import EventServicesStatement from "@/features/events/components/EventServicesStatement";
import EventRosterSection from "@/features/events/components/roster/EventRosterSection";
import { useEventRoster } from "@/features/events/hooks/useEventRoster";
import {
  buildRosterLines,
  countCoveredSlots,
} from "@/features/events/model/roster";
import {
  EVENT_DETAIL_TABS,
  parseEventDetailTab,
  type EventDetailTab,
} from "@/features/events/model/detail-tabs";
import { resolveAssignmentSlot } from "@/features/events/model/assignments";
import { EmployeeCreateModal } from "@/features/employees";

type AssignmentUpdate = {
  idEventAssignments: string;
  payload: UpdateEventAssignmentPayload;
};

const detailCopy = eventUiCopy.detail;
const EMPTY_ASSIGNMENT_DRAFT: EventAssignmentDraft = {
  selectedEmployee: "",
  payment: "",
  overtimePayment: "",
};

function toExtraExpenseDrafts(
  expenses: EventExtraExpense[],
): EventExtraExpenseDraft[] {
  return expenses.map((expense) => ({
    category: expense.category,
    amount: toCurrencyInputValue(expense.amount),
  }));
}

function parseAmount(value: string): number {
  return parseCurrencyInput(value) ?? 0;
}

function hasAmountChanged(next: number, current: number) {
  return Math.abs(next - current) > 0.000001;
}

export default function EventDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    allItems,
    loading,
    loadEvent,
    missingEventId,
    handleUpdateAssignments,
    handleUpdateEvent,
    reload,
  } = useEventsContext();
  const { showError } = useToast();

  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loadingEmployees, setLoadingEmployees] = useState(false);
  const [saving, setSaving] = useState(false);
  const [overtimeMinutesDraft, setOvertimeMinutesDraft] = useState(0);
  const [overtimeRateDraft, setOvertimeRateDraft] = useState("");
  const [overtimeRateError, setOvertimeRateError] = useState<string>();
  const [extraExpenseDrafts, setExtraExpenseDrafts] = useState<
    EventExtraExpenseDraft[]
  >([]);
  const [extraExpenseErrors, setExtraExpenseErrors] = useState<
    EventExtraExpenseDraftErrors[]
  >([]);
  const [assignmentDrafts, setAssignmentDrafts] = useState<
    Record<string, EventAssignmentDraft>
  >({});
  const [creatingEmployeeFor, setCreatingEmployeeFor] =
    useState<EventAssignment | null>(null);
  const [assignmentErrors, setAssignmentErrors] = useState<
    Record<string, EventAssignmentDraftErrors>
  >({});

  const event: Event | undefined = allItems.find((e) => e.idEvents === id);
  const isMissing = missingEventId === id;

  const tabsId = useId();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = parseEventDetailTab(searchParams.get("aba"));
  const roster = useEventRoster(event?.idEvents);
  const eventAssignments = event?.assignments;
  const rosterLines = useMemo(
    () => buildRosterLines(eventAssignments ?? []),
    [eventAssignments],
  );

  // The tab lives in the URL: a reload or a shared link opens the same one.
  function selectTab(tab: EventDetailTab) {
    setSearchParams(
      (params) => {
        const next = new URLSearchParams(params);
        if (tab === EVENT_DETAIL_TABS[0]) next.delete("aba");
        else next.set("aba", tab);
        return next;
      },
      { replace: true },
    );
  }

  useEffect(() => {
    if (id && !loading && !event && !isMissing) {
      void loadEvent(id);
    }
  }, [event, id, isMissing, loadEvent, loading]);

  useEffect(() => {
    if (!event?.assignments) {
      setAssignmentDrafts({});
      return;
    }

    const nextDrafts = event.assignments.reduce<
      Record<string, EventAssignmentDraft>
    >((acc, assignment) => {
      acc[assignment.idEventAssignments] = {
        selectedEmployee: assignment.idEmployees ?? "",
        payment: toCurrencyInputValue(assignment.employeePayment),
        overtimePayment: toCurrencyInputValue(assignment.overtimeHourlyPayment),
      };
      return acc;
    }, {});

    setAssignmentDrafts(nextDrafts);
    setAssignmentErrors({});
  }, [event?.idEvents, event?.assignments]);

  useEffect(() => {
    setOvertimeMinutesDraft(event?.overtimeMinutes ?? 0);
  }, [event?.idEvents, event?.overtimeMinutes]);

  useEffect(() => {
    setOvertimeRateDraft(toCurrencyInputValue(event?.overtimeHourlyRate));
    setOvertimeRateError(undefined);
  }, [event?.idEvents, event?.overtimeHourlyRate]);

  useEffect(() => {
    setExtraExpenseDrafts(toExtraExpenseDrafts(event?.extraExpenses ?? []));
    setExtraExpenseErrors([]);
  }, [event?.idEvents, event?.extraExpenses]);

  useEffect(() => {
    setLoadingEmployees(true);
    fetchAllPages(getEmployees)
      .then((items) => {
        setEmployees(items.filter((emp) => emp.isActive));
      })
      .catch(() => {
        setEmployees([]);
      })
      .finally(() => {
        setLoadingEmployees(false);
      });
  }, []);

  if (loading || (!event && !isMissing)) {
    return (
      <div className="grid h-64 place-items-center text-brand">
        <Spinner />
      </div>
    );
  }

  if (!event) {
    return (
      <ManagementPanelTemplate
        title={detailCopy.title}
        description={detailCopy.description}
      >
        <Card>
          <EmptyState title="Evento não encontrado." />
        </Card>
      </ManagementPanelTemplate>
    );
  }

  const eventId = event.idEvents;

  const draftAssignments = event.assignments ?? [];
  const detailedServices = [...(event.serviceBreakdown ?? [])].sort(
    (left, right) => left.sortOrder - right.sortOrder,
  );
  const serviceUnitPriceByItemId = new Map(
    detailedServices.map((service) => [
      service.idBudgetItems,
      service.unitPrice,
    ]),
  );

  const eventDates = event.eventDates ?? [];
  const eventDayCount = eventDates.length || 1;
  const isMultiDayEvent = eventDayCount > 1;

  function dayLabel(dayIndex: number): string {
    return formatEventDayLabel(eventDates, dayIndex);
  }

  const assignmentsByDay = Array.from(
    { length: eventDayCount },
    (_, dayIndex) =>
      draftAssignments.filter(
        (assignment) => (assignment.eventDateIndex ?? 0) === dayIndex,
      ),
  );

  // ── Financials (live, from drafts) ────────────────────────────────────────
  const activeAssignments = draftAssignments.filter(
    (assignment) => assignment.isActive,
  );
  const overtimeHoursDraft = overtimeMinutesDraft / 60;

  const teamCost = draftAssignments.reduce(
    (acc, assignment) =>
      acc +
      parseAmount(
        assignmentDrafts[assignment.idEventAssignments]?.payment ?? "",
      ),
    0,
  );
  const overtimeCost = activeAssignments.reduce(
    (acc, assignment) =>
      acc +
      overtimeHoursDraft *
        parseAmount(
          assignmentDrafts[assignment.idEventAssignments]?.overtimePayment ??
            "",
        ),
    0,
  );
  const extraExpensesTotal = extraExpenseDrafts.reduce(
    (acc, expense) => acc + parseAmount(expense.amount),
    0,
  );
  const overtimeRevenue =
    activeAssignments.length *
    overtimeHoursDraft *
    parseAmount(overtimeRateDraft);
  const servicesRevenue =
    event.totalRevenue - Number(event.overtimeAmount || 0);
  const totalRevenue = servicesRevenue + overtimeRevenue;
  const totalCost = teamCost + overtimeCost + extraExpensesTotal;
  const companyReceivable = totalRevenue - totalCost;

  // ── Pending changes ───────────────────────────────────────────────────────
  // An employee may work several days of the same event, but only one
  // allocation per day — so the "already taken" set is scoped per event day.
  function getSameDayEmployeeIds(assignment: EventAssignment): Set<string> {
    const dayIndex = assignment.eventDateIndex ?? 0;

    return new Set(
      draftAssignments
        .filter(
          (other) =>
            other.idEventAssignments !== assignment.idEventAssignments &&
            (other.eventDateIndex ?? 0) === dayIndex,
        )
        .map(
          (other) =>
            assignmentDrafts[other.idEventAssignments]?.selectedEmployee,
        )
        .filter((employeeId): employeeId is string => Boolean(employeeId)),
    );
  }

  const pendingUpdates = draftAssignments
    .map((assignment): AssignmentUpdate | null => {
      const draft = assignmentDrafts[assignment.idEventAssignments];
      if (!draft) {
        return null;
      }

      const nextPayment = parseAmount(draft.payment);
      const nextOvertimePayment = parseAmount(draft.overtimePayment);

      const employeeChanged =
        draft.selectedEmployee !== (assignment.idEmployees ?? "");
      const paymentChanged = hasAmountChanged(
        nextPayment,
        Number(assignment.employeePayment || 0),
      );
      const overtimePaymentChanged = hasAmountChanged(
        nextOvertimePayment,
        Number(assignment.overtimeHourlyPayment || 0),
      );

      if (!employeeChanged && !paymentChanged && !overtimePaymentChanged) {
        return null;
      }

      return {
        idEventAssignments: assignment.idEventAssignments,
        payload: {
          idEmployees: draft.selectedEmployee,
          employeePayment: nextPayment,
          overtimeHourlyPayment: nextOvertimePayment,
        },
      };
    })
    .filter((update): update is AssignmentUpdate => update !== null);

  // Rows without a category are blocked by validation before saving; they are
  // skipped here and still flagged as pending through the length comparison.
  const nextExtraExpenses: EventExtraExpense[] = extraExpenseDrafts.flatMap(
    (expense) =>
      expense.category
        ? [{ category: expense.category, amount: parseAmount(expense.amount) }]
        : [],
  );

  const pendingEventChanges = {
    overtimeMinutes: overtimeMinutesDraft !== (event.overtimeMinutes ?? 0),
    overtimeHourlyRate: hasAmountChanged(
      parseAmount(overtimeRateDraft),
      Number(event.overtimeHourlyRate || 0),
    ),
    extraExpenses:
      extraExpenseDrafts.length !== (event.extraExpenses ?? []).length ||
      JSON.stringify(nextExtraExpenses) !==
        JSON.stringify(event.extraExpenses ?? []),
  };
  const hasPendingEventChanges =
    Object.values(pendingEventChanges).some(Boolean);
  const hasPendingChanges = pendingUpdates.length > 0 || hasPendingEventChanges;

  const filledSlots = activeAssignments.filter(
    (assignment) =>
      assignmentDrafts[assignment.idEventAssignments]?.selectedEmployee,
  ).length;

  const rosterTotalSlots = rosterLines.reduce(
    (sum, line) => sum + line.slots,
    0,
  );
  const rosterCovered = countCoveredSlots(rosterLines, roster.entries);
  const hasAssignmentErrors = Object.values(assignmentErrors).some((errors) =>
    Object.values(errors ?? {}).some(Boolean),
  );
  const hasFinancialErrors =
    Boolean(overtimeRateError) ||
    extraExpenseErrors.some((errors) => errors.category || errors.amount);

  // ── Validation ────────────────────────────────────────────────────────────
  function validateAssignmentDrafts() {
    const nextErrors: Record<string, EventAssignmentDraftErrors> = {};

    for (const assignment of activeAssignments) {
      const draft = assignmentDrafts[assignment.idEventAssignments];
      const rowErrors: EventAssignmentDraftErrors = {};

      if (!draft?.selectedEmployee?.trim()) {
        rowErrors.employee = "Funcionário é obrigatório.";
      }

      if (!draft?.payment?.trim()) {
        rowErrors.payment = "Pagamento é obrigatório.";
      }

      if (!draft?.overtimePayment?.trim()) {
        rowErrors.overtimePayment = "Valor da hora extra é obrigatório.";
      }

      if (Object.keys(rowErrors).length > 0) {
        nextErrors[assignment.idEventAssignments] = rowErrors;
      }
    }

    setAssignmentErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function validateFinancialDrafts() {
    const rateError = overtimeRateDraft.trim()
      ? undefined
      : eventUiCopy.errors.required;
    const expenseErrors = extraExpenseDrafts.map((expense) => ({
      category: expense.category
        ? undefined
        : detailCopy.extraExpenses.categoryRequired,
      amount:
        parseAmount(expense.amount) > 0
          ? undefined
          : detailCopy.extraExpenses.amountRequired,
    }));

    setOvertimeRateError(rateError);
    setExtraExpenseErrors(expenseErrors);

    return (
      !rateError &&
      expenseErrors.every((errors) => !errors.category && !errors.amount)
    );
  }

  // ── Draft updates ─────────────────────────────────────────────────────────
  function updateAssignmentDraft(
    idEventAssignments: string,
    patch: Partial<EventAssignmentDraft>,
    field: keyof EventAssignmentDraftErrors,
  ) {
    setAssignmentDrafts((prev) => ({
      ...prev,
      [idEventAssignments]: { ...prev[idEventAssignments], ...patch },
    }));
    setAssignmentErrors((prev) => ({
      ...prev,
      [idEventAssignments]: { ...prev[idEventAssignments], [field]: undefined },
    }));
  }

  function updateExtraExpense(
    index: number,
    patch: Partial<EventExtraExpenseDraft>,
  ) {
    setExtraExpenseDrafts((prev) =>
      prev.map((expense, i) =>
        i === index ? { ...expense, ...patch } : expense,
      ),
    );
    setExtraExpenseErrors((prev) =>
      prev.map((errors, i) =>
        i === index
          ? {
              ...errors,
              ...(patch.category !== undefined ? { category: undefined } : {}),
              ...(patch.amount !== undefined ? { amount: undefined } : {}),
            }
          : errors,
      ),
    );
  }

  function addExtraExpense() {
    setExtraExpenseDrafts((prev) => [...prev, { category: "", amount: "" }]);
    setExtraExpenseErrors((prev) => [...prev, {}]);
  }

  function removeExtraExpense(index: number) {
    setExtraExpenseDrafts((prev) => prev.filter((_, i) => i !== index));
    setExtraExpenseErrors((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSave() {
    const assignmentsValid = validateAssignmentDrafts();
    const financialValid = validateFinancialDrafts();

    if (!assignmentsValid || !financialValid) {
      selectTab(!assignmentsValid ? "equipe" : "extras");
      showError(
        eventUiCopy.errors.updateFallback,
        !assignmentsValid
          ? eventUiCopy.errors.assignmentRequiredFields
          : eventUiCopy.errors.financialRequiredFields,
      );
      return;
    }

    if (!hasPendingChanges) {
      return;
    }

    setSaving(true);
    try {
      if (hasPendingEventChanges) {
        await handleUpdateEvent(eventId, {
          ...(pendingEventChanges.overtimeMinutes
            ? { overtimeMinutes: overtimeMinutesDraft }
            : {}),
          ...(pendingEventChanges.overtimeHourlyRate
            ? { overtimeHourlyRate: parseAmount(overtimeRateDraft) }
            : {}),
          ...(pendingEventChanges.extraExpenses
            ? { extraExpenses: nextExtraExpenses }
            : {}),
        });
      }

      if (pendingUpdates.length) {
        await handleUpdateAssignments(pendingUpdates);
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleApplyRoster() {
    if (!event) return;
    const result = await roster.applyToEvent();
    if (!result) return;
    // The event may come from the list page or from a direct load.
    await Promise.all([reload(), loadEvent(event.idEvents)]);
    if (result.filledSlots > 0) selectTab("equipe");
  }

  function renderAssignment(assignment: EventAssignment) {
    const { idEventAssignments } = assignment;

    return (
      <EventAssignmentCard
        key={idEventAssignments}
        assignment={assignment}
        employees={employees}
        draft={assignmentDrafts[idEventAssignments] ?? EMPTY_ASSIGNMENT_DRAFT}
        errors={assignmentErrors[idEventAssignments]}
        chargedAmount={
          serviceUnitPriceByItemId.get(assignment.idBudgetItems ?? "") ?? 0
        }
        overtimeMinutes={overtimeMinutesDraft}
        sameDayEmployeeIds={getSameDayEmployeeIds(assignment)}
        disabled={saving}
        onSelectedEmployeeChange={(value) =>
          updateAssignmentDraft(
            idEventAssignments,
            { selectedEmployee: value },
            "employee",
          )
        }
        onPaymentChange={(value) =>
          updateAssignmentDraft(
            idEventAssignments,
            { payment: formatCurrencyInput(value) },
            "payment",
          )
        }
        onOvertimePaymentChange={(value) =>
          updateAssignmentDraft(
            idEventAssignments,
            { overtimePayment: formatCurrencyInput(value) },
            "overtimePayment",
          )
        }
        onCreateEmployee={() => setCreatingEmployeeFor(assignment)}
      />
    );
  }

  function handleEmployeeCreated(employee: Employee) {
    const target = creatingEmployeeFor;
    setCreatingEmployeeFor(null);

    if (employee.isActive) {
      setEmployees((prev) =>
        [...prev, employee].sort((left, right) =>
          left.name.localeCompare(right.name, "pt-BR"),
        ),
      );
    }

    if (target) {
      updateAssignmentDraft(
        target.idEventAssignments,
        { selectedEmployee: employee.idEmployees },
        "employee",
      );
    }
  }

  const saveButton = (
    <Button
      type="button"
      variant="primary"
      className="w-full"
      onClick={() => {
        void handleSave();
      }}
      loading={saving}
      disabled={!hasPendingChanges}
    >
      {saving ? detailCopy.assignment.saving : detailCopy.summary.save}
    </Button>
  );
  const saveStatus = (
    <p
      className={cn(
        "text-xs xl:text-center",
        hasPendingChanges ? "font-medium text-warning" : "text-muted",
      )}
    >
      {hasPendingChanges
        ? detailCopy.summary.pendingChanges
        : detailCopy.summary.noChanges}
    </p>
  );

  const tabItems: TabItem<EventDetailTab>[] = [
    { key: "resumo", label: detailCopy.tabs.summary },
    {
      key: "pre-evento",
      label: detailCopy.tabs.roster,
      counter: rosterLines.length
        ? `${rosterCovered}/${rosterTotalSlots}`
        : undefined,
    },
    {
      key: "equipe",
      label: detailCopy.tabs.team,
      counter: activeAssignments.length
        ? `${filledSlots}/${activeAssignments.length}`
        : undefined,
      hasError: hasAssignmentErrors,
      hasPending: pendingUpdates.length > 0,
    },
    {
      key: "extras",
      label: detailCopy.tabs.adjustments,
      hasError: hasFinancialErrors,
      hasPending: hasPendingEventChanges,
    },
    { key: "financeiro", label: detailCopy.tabs.financial },
  ];

  const financialSummary = (
    <EventFinancialSummary
      totals={{
        servicesRevenue,
        overtimeRevenue,
        totalRevenue,
        teamCost,
        overtimeCost,
        extraExpenses: extraExpensesTotal,
        totalCost,
        companyReceivable,
      }}
      overtimeLabel={
        overtimeMinutesDraft > 0
          ? formatOvertimeMinutes(overtimeMinutesDraft)
          : undefined
      }
      footer={
        <div className="hidden flex-col gap-2 xl:flex">
          {saveButton}
          {saveStatus}
        </div>
      }
    />
  );

  const customerName = event.customerName || event.leadName || "";
  const eventDatesLabel = eventDates.length
    ? eventDates.map((date) => formatEventDayShort(date)).join(", ")
    : "-";

  return (
    <>
      <CollapsiblePageHeader
        title={
          customerName ||
          (event.eventNumber ? `Evento ${event.eventNumber}` : detailCopy.title)
        }
        action={
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => navigate(eventRoutePaths.list)}
            aria-label={detailCopy.back}
            title={detailCopy.back}
          >
            <ArrowLeft aria-hidden size={14} />
            <span className="hidden sm:inline">{detailCopy.back}</span>
          </Button>
        }
      >
        <dl className="grid grid-cols-2 gap-x-4 gap-y-4 lg:grid-cols-6">
          <Fact
            label={detailCopy.fields.eventNumber}
            value={event.eventNumber || "-"}
          />
          <div className="min-w-0">
            <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted">
              {detailCopy.fields.status}
            </dt>
            <dd className="mt-1">
              <Badge tone={getEventStatusTone(event.status)}>
                {getEventStatusLabel(event.status)}
              </Badge>
            </dd>
          </div>
          <Fact
            label={detailCopy.fields.contract}
            value={event.contractNumber || "-"}
          />
          <Fact
            label={detailCopy.fields.budget}
            value={event.budgetNumber || "-"}
          />
          <Fact label={detailCopy.fields.dates} value={eventDatesLabel} />
          <Fact
            label={detailCopy.fields.location}
            value={event.eventLocation || "-"}
          />
        </dl>
      </CollapsiblePageHeader>

      <Tabs
        id={tabsId}
        label={detailCopy.tabs.label}
        items={tabItems}
        active={activeTab}
        onChange={selectTab}
        sticky
        className="mb-4"
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0">
          <TabPanel
            baseId={tabsId}
            tabKey="resumo"
            active={activeTab === "resumo"}
          >
            <SectionCard title={detailCopy.daysSection}>
              <div
                className={`grid grid-cols-1 gap-3 ${isMultiDayEvent ? "md:grid-cols-2" : ""}`}
              >
                {Array.from({ length: eventDayCount }, (_, dayIndex) => (
                  <EventDayCard
                    key={dayIndex}
                    title={
                      isMultiDayEvent
                        ? dayLabel(dayIndex)
                        : formatEventDayLong(eventDates[dayIndex])
                    }
                    subtitle={
                      isMultiDayEvent
                        ? formatEventDayLong(eventDates[dayIndex])
                        : undefined
                    }
                    location={event.eventLocationPerDay?.[dayIndex]}
                    arrival={event.eventArrivalTimes?.[dayIndex]}
                    departure={event.eventDepartureTimes?.[dayIndex]}
                    guests={event.guestCountPerDay?.[dayIndex]}
                    durationHours={event.durationHoursPerDay?.[dayIndex]}
                  />
                ))}
              </div>

              {event.notes ? (
                <div className="mt-4 rounded-lg bg-surface-muted px-4 py-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                    {detailCopy.fields.notes}
                  </p>
                  <p className="mt-1 whitespace-pre-line text-sm text-fg">
                    {event.notes}
                  </p>
                </div>
              ) : null}
            </SectionCard>
          </TabPanel>

          <TabPanel
            baseId={tabsId}
            tabKey="pre-evento"
            active={activeTab === "pre-evento"}
          >
            <EventRosterSection
              roster={roster}
              event={event}
              lines={rosterLines}
              employees={employees}
              loadingEmployees={loadingEmployees}
              eventDates={event.eventDates}
              applyBlockedReason={
                pendingUpdates.length > 0
                  ? detailCopy.roster.apply.unsaved
                  : undefined
              }
              onApply={() => void handleApplyRoster()}
            />
          </TabPanel>

          <TabPanel
            baseId={tabsId}
            tabKey="equipe"
            active={activeTab === "equipe"}
          >
            <SectionCard
              title={detailCopy.sections.team}
              description={detailCopy.sections.teamDescription}
              action={
                activeAssignments.length > 0 ? (
                  <Badge
                    tone={
                      filledSlots === activeAssignments.length
                        ? "success"
                        : "warning"
                    }
                  >
                    {detailCopy.sections.teamProgress
                      .replace("{done}", String(filledSlots))
                      .replace("{total}", String(activeAssignments.length))}
                  </Badge>
                ) : null
              }
            >
              {loadingEmployees ? (
                <div className="grid h-16 place-items-center text-brand">
                  <Spinner />
                </div>
              ) : draftAssignments.length === 0 ? (
                <p className="text-sm text-muted">{detailCopy.noAssignments}</p>
              ) : isMultiDayEvent ? (
                <div className="flex flex-col gap-6">
                  {assignmentsByDay.map((dayAssignments, dayIndex) =>
                    dayAssignments.length > 0 ? (
                      <div key={dayIndex}>
                        <div className="mb-3 flex items-center gap-3">
                          <p className="text-xs font-semibold uppercase tracking-wider text-brand-ink">
                            {dayLabel(dayIndex)}
                          </p>
                          <div className="h-px flex-1 bg-surface-sunken" />
                        </div>
                        <div className="flex flex-col gap-3">
                          {dayAssignments.map(renderAssignment)}
                        </div>
                      </div>
                    ) : null,
                  )}
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {draftAssignments.map(renderAssignment)}
                </div>
              )}
            </SectionCard>
          </TabPanel>

          <TabPanel
            baseId={tabsId}
            tabKey="extras"
            active={activeTab === "extras"}
          >
            <SectionCard
              title={detailCopy.sections.adjustments}
              description={detailCopy.sections.adjustmentsDescription}
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Select
                  label={detailCopy.fields.overtime}
                  value={String(overtimeMinutesDraft)}
                  onChange={(e) => {
                    const parsedMinutes = Number(e.target.value);
                    setOvertimeMinutesDraft(
                      Number.isFinite(parsedMinutes) ? parsedMinutes : 0,
                    );
                  }}
                  disabled={saving}
                >
                  <option value="0">Sem horas extras</option>
                  {eventOvertimeOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </Select>

                <Input
                  label={detailCopy.fields.overtimeHourlyRate}
                  value={overtimeRateDraft}
                  onChange={(e) => {
                    setOvertimeRateDraft(formatCurrencyInput(e.target.value));
                    setOvertimeRateError(undefined);
                  }}
                  placeholder="R$ 0,00"
                  inputMode="decimal"
                  error={overtimeRateError}
                  disabled={saving}
                />
              </div>

              <div className="my-5 h-px bg-surface-sunken" />

              <EventExtraExpensesEditor
                expenses={extraExpenseDrafts}
                errors={extraExpenseErrors}
                onAdd={addExtraExpense}
                onRemove={removeExtraExpense}
                onUpdate={updateExtraExpense}
                disabled={saving}
              />
            </SectionCard>
          </TabPanel>

          <TabPanel
            baseId={tabsId}
            tabKey="financeiro"
            active={activeTab === "financeiro"}
            className="flex flex-col gap-6"
          >
            {/* Phones and tablets: the summary lives in this tab. */}
            <div className="xl:hidden">{financialSummary}</div>
            <SectionCard title={detailCopy.sections.services}>
              <EventServicesStatement
                services={detailedServices}
                dayCount={eventDayCount}
                dayLabel={dayLabel}
                displacementFee={Number(event.displacementFee || 0)}
                discountTotal={Number(event.discountTotal || 0)}
              />
            </SectionCard>
          </TabPanel>
        </div>

        {/* Desktop: the summary and the save button stay beside every tab. */}
        <aside className="hidden min-w-0 xl:sticky xl:top-36 xl:block xl:self-start">
          {financialSummary}
        </aside>
      </div>

      {/* On smaller screens the summary scrolls away: saving stays in sight,
          stuck above the bottom menu. It must sit straight in the page (not
          in a wrapper of its own height) for sticky to have room. */}
      <FormActionBar className="xl:hidden">
        <div className="flex min-w-0 flex-col justify-center">
          <span className="truncate text-sm font-bold tabular-nums text-fg">
            {formatCurrencyBRL(companyReceivable)}
          </span>
          {saveStatus}
        </div>
        {saveButton}
      </FormActionBar>

      {creatingEmployeeFor ? (
        <EmployeeCreateModal
          initialValues={{
            gender: resolveAssignmentSlot(creatingEmployeeFor).requiredGender,
          }}
          onClose={() => setCreatingEmployeeFor(null)}
          onCreated={handleEmployeeCreated}
        />
      ) : null}
    </>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted">
        {label}
      </dt>
      <dd className="mt-1 break-words text-sm font-medium text-fg">{value}</dd>
    </div>
  );
}
