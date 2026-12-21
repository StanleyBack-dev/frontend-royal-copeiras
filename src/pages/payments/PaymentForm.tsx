import { ArrowLeft } from "lucide-react";
import {
  Badge,
  Button as DsButton,
  Spinner,
  Tabs,
  TabPanel,
  type TabItem,
} from "@/design-system";
import ManagementPanelTemplate from "@/components/templates/management/ManagementPanelTemplate";
import SectionCard from "@/components/organisms/SectionCard";
import CollapsiblePageHeader from "@/components/molecules/CollapsiblePageHeader";
import FormActionBar from "@/components/molecules/FormActionBar";
import Button from "@/components/atoms/Button";
import Input from "@/components/atoms/Input";
import Select from "@/components/atoms/Select";
import Textarea from "@/components/atoms/Textarea";
import {
  type CreatePaymentItemPayload,
  type CreatePaymentPayload,
  type Payment,
  type UpdatePaymentPayload,
} from "@/api/payments/schema";
import {
  fetchPaymentById,
  paymentValidationMessages,
  paymentUiCopy,
} from "@/features/payments";
import { fetchBudgetLeadOptions } from "@/features/budgets/services/budget.service";
import { usePaymentsContext } from "@/features/payments/context/usePaymentsContext";
import PaymentItemCard from "@/features/payments/components/PaymentItemCard";
import PaymentSummary from "@/features/payments/components/PaymentSummary";
import {
  PAYMENT_STATUS_TONES,
  type PaymentItemFormValues,
  groupOfOrigin,
  groupPaymentItems,
  markItemAsPaid,
  parsePaymentFormTab,
  sumAmounts,
  validatePaymentItems,
  visiblePaymentTabs,
  type PaymentFormTab,
  type PaymentItemGroup,
} from "@/features/payments/model/form-tabs";
import type { Lead } from "@/api/leads/schema";
import {
  parseCurrencyInput,
  formatCurrencyFromDecimal,
} from "@/features/payments/model/formatters";
import { formatCurrency } from "@/utils/format";
import { paymentRoutePaths } from "@/router";
import { useToast } from "@/shared/toast/useToast";
import { type FormEvent, useEffect, useId, useMemo, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";

type PaymentFormValues = {
  idLeads: string;
  idBudgets: string;
  idContracts: string;
  idEvents: string;
  notes: string;
};

type PaymentFormErrors = Partial<Record<keyof PaymentFormValues, string>>;

const defaultValues: PaymentFormValues = {
  idLeads: "",
  idBudgets: "",
  idContracts: "",
  idEvents: "",
  notes: "",
};

function getTodayLocalDate() {
  function padDatePart(value: number) {
    return String(value).padStart(2, "0");
  }

  function toIsoDateString(date = new Date()) {
    return `${date.getFullYear()}-${padDatePart(date.getMonth() + 1)}-${padDatePart(date.getDate())}`;
  }

  return toIsoDateString();
}

function createDefaultPaymentItem(): PaymentItemFormValues {
  return {
    origin: "budget_advance",
    plannedAmount: "",
    status: "pendente",
    paidAmount: "",
    dueDate: "",
    paymentDate: getTodayLocalDate(),
    proofUrl: "",
    notes: "",
  };
}

function toFormDate(value?: string) {
  if (!value) {
    return "";
  }

  const match = value.match(/^(\d{4}-\d{2}-\d{2})/);
  return match ? match[1] : "";
}

const formCopy = paymentUiCopy.form;

const GROUP_TAB_LABELS: Record<PaymentItemGroup, string> = {
  entrada: formCopy.tabs.advance,
  "valor-final": formCopy.tabs.final,
  outros: formCopy.tabs.others,
};

function InfoField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-w-0">
      <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted">
        {label}
      </dt>
      <dd className="mt-1 truncate text-sm text-fg">{children}</dd>
    </div>
  );
}

export default function PaymentForm({ mode }: { mode: "create" | "edit" }) {
  const { id } = useParams();
  const paymentId = id ?? "";
  const navigate = useNavigate();
  const { showError } = useToast();
  const { payments, budgets, contracts, events, save, saving } =
    usePaymentsContext();
  const [searchParams, setSearchParams] = useSearchParams();
  const tabsId = useId();

  // Coming from a contract's/event's "Registrar pagamento" action: the four
  // relationships are already tied together there, so there's no reason to
  // make the user pick them again — the form arrives pre-filled and locked.
  const prefill =
    mode === "create"
      ? {
          idLeads: searchParams.get("leadId") || "",
          idBudgets: searchParams.get("budgetId") || "",
          idContracts: searchParams.get("contractId") || "",
          idEvents: searchParams.get("eventId") || "",
        }
      : null;
  const isPrefilledFromContract = Boolean(prefill?.idLeads);

  const [leads, setLeads] = useState<Lead[]>([]);
  const [values, setValues] = useState<PaymentFormValues>(
    prefill ? { ...defaultValues, ...prefill } : defaultValues,
  );
  const [paymentItems, setPaymentItems] = useState<PaymentItemFormValues[]>([
    createDefaultPaymentItem(),
  ]);
  const [errors, setErrors] = useState<PaymentFormErrors>({});
  const [itemErrorIndex, setItemErrorIndex] = useState<number | null>(null);
  const [loadingPayment, setLoadingPayment] = useState(mode === "edit");
  const [editingPayment, setEditingPayment] = useState<Payment | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadLeadOptions() {
      try {
        const nextLeads = await fetchBudgetLeadOptions();

        if (!isMounted) {
          return;
        }

        setLeads(nextLeads);
      } catch (error) {
        void error;

        if (!isMounted) {
          return;
        }

        showError(
          paymentUiCopy.errors.loadCollectionFallback,
          paymentUiCopy.errors.loadCollectionFallback,
        );
      }
    }

    void loadLeadOptions();

    return () => {
      isMounted = false;
    };
  }, [showError]);

  useEffect(() => {
    if (mode !== "edit" || !paymentId) {
      return;
    }

    let isMounted = true;

    async function loadPayment() {
      setLoadingPayment(true);

      try {
        const fromContext = payments.find(
          (payment) => payment.idPayments === paymentId,
        );
        const payment = fromContext ?? (await fetchPaymentById(paymentId));

        if (!isMounted) {
          return;
        }

        setEditingPayment(payment);

        setValues({
          idLeads: payment.idLeads || "",
          idBudgets: payment.idBudgets || "",
          idContracts: payment.idContracts || "",
          idEvents: payment.idEvents || "",
          notes: payment.notes || "",
        });

        const mappedItems = (payment.paymentItems ?? []).map((item) => ({
          origin: item.origin,
          plannedAmount: formatCurrencyFromDecimal(
            Number(item.plannedAmount) || 0,
          ),
          status: item.status,
          paidAmount:
            item.paidAmount != null
              ? formatCurrencyFromDecimal(Number(item.paidAmount))
              : "",
          dueDate: toFormDate(item.dueDate),
          paymentDate: toFormDate(item.paymentDate) || getTodayLocalDate(),
          proofUrl: item.proofUrl || "",
          notes: item.notes || "",
        }));

        setPaymentItems(
          mappedItems.length > 0 ? mappedItems : [createDefaultPaymentItem()],
        );
      } catch {
        if (!isMounted) {
          return;
        }

        showError(
          paymentUiCopy.errors.loadPaymentsFallback,
          paymentUiCopy.form.notices.loadSelectedPaymentFallback,
        );
        navigate(paymentRoutePaths.list, { replace: true });
      } finally {
        if (isMounted) {
          setLoadingPayment(false);
        }
      }
    }

    void loadPayment();

    return () => {
      isMounted = false;
    };
  }, [mode, navigate, paymentId, payments, showError]);

  const budgetOptions = useMemo(() => {
    if (!values.idLeads) {
      return budgets;
    }

    return budgets.filter((budget) => budget.idLeads === values.idLeads);
  }, [budgets, values.idLeads]);

  const contractOptions = useMemo(() => {
    if (!values.idBudgets) {
      return contracts;
    }

    return contracts.filter(
      (contract) => contract.idBudgets === values.idBudgets,
    );
  }, [contracts, values.idBudgets]);

  const selectedLead = useMemo(() => {
    return leads.find((lead) => lead.idLeads === values.idLeads);
  }, [leads, values.idLeads]);

  const selectedBudget = useMemo(() => {
    return budgets.find((budget) => budget.idBudgets === values.idBudgets);
  }, [budgets, values.idBudgets]);

  const selectedContract = useMemo(() => {
    return contracts.find(
      (contract) => contract.idContracts === values.idContracts,
    );
  }, [contracts, values.idContracts]);

  const selectedEvent = useMemo(() => {
    return events.find((event) => event.idEvents === values.idEvents);
  }, [events, values.idEvents]);

  const showRelationshipFields = mode === "create" && !isPrefilledFromContract;
  const visibleTabs = useMemo(
    () => visiblePaymentTabs(paymentItems),
    [paymentItems],
  );
  const activeTab = parsePaymentFormTab(searchParams.get("aba"), visibleTabs);
  const groups = useMemo(() => groupPaymentItems(paymentItems), [paymentItems]);
  const totals = useMemo(() => sumAmounts(paymentItems), [paymentItems]);

  function selectTab(tab: PaymentFormTab) {
    setSearchParams(
      (params) => {
        const next = new URLSearchParams(params);
        if (tab === visibleTabs[0]) next.delete("aba");
        else next.set("aba", tab);
        return next;
      },
      { replace: true },
    );
  }

  function validateCreateForm(formValues: PaymentFormValues) {
    const nextErrors: PaymentFormErrors = {};

    if (!formValues.idLeads) {
      nextErrors.idLeads = paymentValidationMessages.leadRequired;
    }

    if (!formValues.idContracts && !formValues.idEvents) {
      nextErrors.idContracts =
        paymentValidationMessages.contractOrEventRequired;
    }

    return nextErrors;
  }

  function updatePaymentItem(
    index: number,
    patch: Partial<PaymentItemFormValues>,
  ) {
    setPaymentItems((previous) =>
      previous.map((item, itemIndex) =>
        itemIndex === index ? { ...item, ...patch } : item,
      ),
    );
    if (itemErrorIndex === index) setItemErrorIndex(null);
    // A new type may move the item to another tab: follow it there.
    if (patch.origin) selectTab(groupOfOrigin(patch.origin));
  }

  function markPaymentItemAsPaid(index: number) {
    const item = paymentItems[index];
    if (item)
      updatePaymentItem(index, markItemAsPaid(item, getTodayLocalDate()));
  }

  function buildItemsPayload(): CreatePaymentItemPayload[] {
    return paymentItems.reduce<CreatePaymentItemPayload[]>(
      (acc, item, index) => {
        const plannedAmount = parseCurrencyInput(item.plannedAmount);
        const paidAmount = parseCurrencyInput(item.paidAmount);

        if (!plannedAmount || plannedAmount <= 0) {
          return acc;
        }

        if (
          !item.status?.trim() ||
          (mode === "edit" && !item.paymentDate?.trim()) ||
          paidAmount == null
        ) {
          return acc;
        }

        acc.push({
          origin: item.origin as CreatePaymentItemPayload["origin"],
          plannedAmount,
          status: item.status as CreatePaymentItemPayload["status"],
          paidAmount,
          paymentDate: mode === "edit" ? item.paymentDate : undefined,
          dueDate: item.dueDate || undefined,
          proofUrl: item.proofUrl || undefined,
          notes: item.notes || undefined,
          sortOrder: index,
        });

        return acc;
      },
      [],
    );
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();

    const formErrors = validateCreateForm(values);
    setErrors(formErrors);

    if (Object.keys(formErrors).length > 0) {
      selectTab("dados");
      showError(
        paymentUiCopy.errors.invalidFormData,
        paymentValidationMessages.reviewRequiredFields,
      );
      return;
    }

    const itemsError = validatePaymentItems(paymentItems, mode);
    if (itemsError) {
      setItemErrorIndex(itemsError.index ?? null);
      if (itemsError.index != null) {
        selectTab(groupOfOrigin(paymentItems[itemsError.index].origin));
      }
      showError(paymentUiCopy.errors.invalidFormData, itemsError.message);
      return;
    }
    setItemErrorIndex(null);

    const itemsPayload = buildItemsPayload();
    if (itemsPayload.length === 0) {
      showError(
        paymentUiCopy.errors.invalidFormData,
        paymentValidationMessages.itemsRequired,
      );
      return;
    }

    if (mode === "create") {
      const payload: CreatePaymentPayload = {
        idLeads: values.idLeads,
        idBudgets: values.idBudgets || undefined,
        idContracts: values.idContracts || undefined,
        idEvents: values.idEvents || undefined,
        notes: values.notes || undefined,
        paymentItems: itemsPayload,
      };

      const result = await save(payload, null);
      if (result) {
        navigate(paymentRoutePaths.edit(result.idPayments));
      }
      return;
    }

    const updatePayload: UpdatePaymentPayload = {
      notes: values.notes || undefined,
      paymentItems: itemsPayload,
    };

    if (!editingPayment) {
      showError(
        paymentUiCopy.errors.invalidPaymentData,
        paymentUiCopy.form.notices.missingPaymentForUpdate,
      );
      return;
    }

    await save(updatePayload, editingPayment);
  }

  if (loadingPayment) {
    return (
      <ManagementPanelTemplate
        title={paymentUiCopy.form.editTitle}
        description={paymentUiCopy.form.notices.loadingPayment}
      >
        <div className="grid h-64 place-items-center text-brand">
          <Spinner />
        </div>
      </ManagementPanelTemplate>
    );
  }

  const headerTitle =
    selectedLead?.name ||
    (mode === "create" ? formCopy.header.newPayment : formCopy.header.payment);
  const overallStatus = editingPayment?.status;

  const tabItems: TabItem<PaymentFormTab>[] = visibleTabs.map((tab) => {
    if (tab === "dados") {
      return {
        key: tab,
        label: formCopy.tabs.data,
        hasError: Object.keys(errors).length > 0,
      };
    }
    if (tab === "resumo") return { key: tab, label: formCopy.tabs.summary };
    const indexes = groups[tab];
    const paidCount = indexes.filter(
      (index) => paymentItems[index].status === "pago",
    ).length;
    return {
      key: tab,
      label: GROUP_TAB_LABELS[tab],
      counter: `${paidCount}/${indexes.length}`,
      hasError: itemErrorIndex != null && indexes.includes(itemErrorIndex),
    };
  });

  const backButton = (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={() => navigate(paymentRoutePaths.list)}
      aria-label={formCopy.actions.backToList}
      title={formCopy.actions.backToList}
    >
      <ArrowLeft aria-hidden size={14} />
      <span className="hidden sm:inline">{formCopy.actions.backToList}</span>
    </Button>
  );

  function renderGroup(group: PaymentItemGroup, description: string) {
    return (
      <TabPanel baseId={tabsId} tabKey={group} active={activeTab === group}>
        <p className="mb-3 text-sm text-muted">{description}</p>
        <div className="flex flex-col gap-4">
          {groups[group].map((index) => (
            <PaymentItemCard
              key={index}
              item={paymentItems[index]}
              index={index}
              onUpdate={updatePaymentItem}
              onMarkPaid={markPaymentItemAsPaid}
              disabled={saving}
              lockReference={mode === "edit"}
              hasError={itemErrorIndex === index}
            />
          ))}
        </div>
      </TabPanel>
    );
  }

  return (
    <>
      <CollapsiblePageHeader title={headerTitle} action={backButton}>
        {showRelationshipFields ? (
          <p className="text-sm text-muted">{formCopy.tabDescriptions.data}</p>
        ) : (
          <dl className="grid grid-cols-2 gap-x-4 gap-y-4 lg:grid-cols-5">
            <InfoField label={formCopy.labels.idLeads}>
              {selectedLead?.name || "-"}
            </InfoField>
            <InfoField label={formCopy.header.overallStatus}>
              {overallStatus ? (
                <Badge tone={PAYMENT_STATUS_TONES[overallStatus] ?? "neutral"}>
                  {formCopy.options.statuses[
                    overallStatus as keyof typeof formCopy.options.statuses
                  ] ?? overallStatus}
                </Badge>
              ) : (
                "-"
              )}
            </InfoField>
            <InfoField label={formCopy.labels.idBudgets}>
              {selectedBudget?.budgetNumber || "-"}
            </InfoField>
            <InfoField label={formCopy.labels.idContracts}>
              {selectedContract?.contractNumber || "-"}
            </InfoField>
            <InfoField label={formCopy.labels.idEvents}>
              {selectedEvent?.eventNumber || values.idEvents || "-"}
            </InfoField>
          </dl>
        )}
      </CollapsiblePageHeader>

      <form onSubmit={onSubmit} noValidate>
        <Tabs
          id={tabsId}
          label={formCopy.tabs.label}
          items={tabItems}
          active={activeTab}
          onChange={selectTab}
          sticky
          className="mb-4"
        />

        <TabPanel baseId={tabsId} tabKey="dados" active={activeTab === "dados"}>
          <SectionCard
            title={formCopy.sections.infoSection}
            description={formCopy.tabDescriptions.data}
          >
            {showRelationshipFields ? (
              <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                <Select
                  label={`${formCopy.labels.idLeads} *`}
                  value={values.idLeads}
                  onChange={(e) =>
                    setValues({
                      ...values,
                      idLeads: e.target.value,
                      idBudgets: "",
                      idContracts: "",
                    })
                  }
                  error={errors.idLeads}
                  disabled={saving}
                >
                  <option value="">{formCopy.placeholders.lead}</option>
                  {leads.map((lead) => (
                    <option key={lead.idLeads} value={lead.idLeads}>
                      {lead.name}
                    </option>
                  ))}
                </Select>
                <Select
                  label={formCopy.labels.idBudgets}
                  value={values.idBudgets}
                  onChange={(e) =>
                    setValues({
                      ...values,
                      idBudgets: e.target.value,
                      idContracts: "",
                    })
                  }
                  disabled={saving}
                >
                  <option value="">{formCopy.placeholders.budget}</option>
                  {budgetOptions.map((budget) => (
                    <option key={budget.idBudgets} value={budget.idBudgets}>
                      {budget.budgetNumber}
                    </option>
                  ))}
                </Select>
                <Select
                  label={formCopy.labels.idContracts}
                  value={values.idContracts}
                  onChange={(e) =>
                    setValues({ ...values, idContracts: e.target.value })
                  }
                  error={errors.idContracts}
                  disabled={saving}
                >
                  <option value="">{formCopy.placeholders.contract}</option>
                  {contractOptions.map((contract) => (
                    <option
                      key={contract.idContracts}
                      value={contract.idContracts}
                    >
                      {contract.contractNumber}
                    </option>
                  ))}
                </Select>
                <Input
                  label={formCopy.labels.idEvents}
                  placeholder={formCopy.placeholders.event}
                  value={values.idEvents}
                  onChange={(e) =>
                    setValues({ ...values, idEvents: e.target.value })
                  }
                  disabled={saving}
                />
              </div>
            ) : null}
            <Textarea
              label={formCopy.labels.notes}
              value={values.notes}
              onChange={(e) => setValues({ ...values, notes: e.target.value })}
              placeholder={formCopy.placeholders.notes}
              rows={4}
              disabled={saving}
            />
          </SectionCard>
        </TabPanel>

        {renderGroup("entrada", formCopy.tabDescriptions.advance)}
        {renderGroup("valor-final", formCopy.tabDescriptions.final)}
        {renderGroup("outros", formCopy.tabDescriptions.others)}

        <TabPanel
          baseId={tabsId}
          tabKey="resumo"
          active={activeTab === "resumo"}
        >
          <SectionCard
            title={formCopy.tabs.summary}
            description={formCopy.tabDescriptions.summary}
          >
            <PaymentSummary items={paymentItems} />
          </SectionCard>
        </TabPanel>

        <FormActionBar>
          <div className="flex min-w-0 flex-col justify-center sm:mr-auto">
            <span className="truncate text-sm font-bold tabular-nums text-success">
              {formCopy.summary.totalPaid} {formatCurrency(totals.paid)}
            </span>
            <span className="truncate text-xs tabular-nums text-muted">
              {formCopy.summary.totalBalance} {formatCurrency(totals.balance)}
            </span>
          </div>
          <DsButton
            type="button"
            variant="cancel"
            onClick={() => navigate(paymentRoutePaths.list)}
            disabled={saving}
            className="hidden sm:inline-flex"
          >
            {formCopy.actions.cancel}
          </DsButton>
          <Button type="submit" loading={saving}>
            {saving ? formCopy.actions.saving : formCopy.actions.save}
          </Button>
        </FormActionBar>
      </form>
    </>
  );
}
