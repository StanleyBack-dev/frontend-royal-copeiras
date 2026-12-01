import { Pencil } from "lucide-react";
import type { Budget } from "@/api/budgets/schema";
import type { Contract } from "@/api/contracts/schema";
import type { Event } from "@/api/events/schema";
import type { Lead } from "@/api/leads/schema";
import type { Payment } from "@/api/payments/schema";
import {
  Badge,
  RowAction,
  type DataTableColumn,
  type RowActionsVariant,
  type Tone,
} from "@/design-system";
import { paymentRoutePaths } from "@/router/navigation/paths";
import { formatCurrency, formatDateTimeDisplay } from "@/utils/format";
import { paymentUiCopy } from "./messages";

const { columns } = paymentUiCopy.list;

type PaymentLookupData = {
  budgets: Budget[];
  contracts: Contract[];
  events: Event[];
  leads: Lead[];
};

const STATUS_TONES: Record<string, Tone> = {
  pendente: "warning",
  parcial: "info",
  pago: "success",
  cancelado: "danger",
};

function getPaymentOriginLabel(origin: Payment["origin"]) {
  return paymentUiCopy.form.options.origins[origin] || origin;
}

function getPaymentTypesSummary(payment: Payment) {
  const items = payment.paymentItems ?? [];
  if (!items.length) {
    return getPaymentOriginLabel(payment.origin);
  }

  return [...items]
    .sort((left, right) => left.sortOrder - right.sortOrder)
    .map((item) => getPaymentOriginLabel(item.origin))
    .join(", ");
}

export function renderPaymentActions(
  payment: Payment,
  variant: RowActionsVariant,
) {
  return (
    <RowAction
      variant={variant}
      label="Editar pagamento"
      shortLabel="Abrir pagamento"
      icon={<Pencil aria-hidden />}
      to={paymentRoutePaths.edit(payment.idPayments)}
    />
  );
}

export function getPaymentTableColumns(
  lookup: PaymentLookupData,
): DataTableColumn<Payment>[] {
  const eventNumber = (payment: Payment) =>
    lookup.events.find((event) => event.idEvents === payment.idEvents)
      ?.eventNumber || "-";
  const contractNumber = (payment: Payment) =>
    lookup.contracts.find(
      (contract) => contract.idContracts === payment.idContracts,
    )?.contractNumber || "-";
  const budgetNumber = (payment: Payment) =>
    lookup.budgets.find((budget) => budget.idBudgets === payment.idBudgets)
      ?.budgetNumber || "-";
  const leadName = (payment: Payment) =>
    lookup.leads.find((lead) => lead.idLeads === payment.idLeads)?.name;

  return [
    {
      key: "lead",
      label: columns.customerName,
      mobile: "title",
      render: (payment) => (
        <span className="font-semibold">{leadName(payment) || "-"}</span>
      ),
      renderMobile: (payment) => leadName(payment) || eventNumber(payment),
    },
    {
      key: "eventNumber",
      label: columns.eventNumber,
      render: eventNumber,
    },
    {
      key: "contractNumber",
      label: columns.contractNumber,
      render: contractNumber,
    },
    {
      key: "status",
      label: columns.status,
      mobile: "control",
      render: (payment) => (
        <Badge tone={STATUS_TONES[payment.status] ?? "neutral"}>
          {paymentUiCopy.form.options.statuses[payment.status] ||
            payment.status}
        </Badge>
      ),
    },
    {
      key: "summary",
      label: columns.paidAmount,
      desktop: "hidden",
      mobile: "subtitle",
      render: (payment) =>
        `${formatCurrency(payment.paidAmount)} de ${formatCurrency(payment.plannedAmount)}`,
    },
    {
      key: "plannedAmount",
      label: columns.plannedAmount,
      className: "whitespace-nowrap tabular-nums",
      render: (payment) => formatCurrency(payment.plannedAmount),
    },
    {
      key: "paidAmount",
      label: columns.paidAmount,
      className: "whitespace-nowrap tabular-nums",
      render: (payment) => formatCurrency(payment.paidAmount),
    },
    {
      key: "budgetNumber",
      label: columns.budgetNumber,
      desktop: "detail",
      render: budgetNumber,
    },
    {
      key: "origin",
      label: columns.origin,
      desktop: "detail",
      render: getPaymentTypesSummary,
    },
    {
      key: "createdAt",
      label: columns.createdAt,
      desktop: "detail",
      render: (payment) => formatDateTimeDisplay(payment.createdAt),
    },
  ];
}
