import { Copy, Pencil } from "lucide-react";
import {
  Badge,
  RowAction,
  TextLink,
  type DataTableColumn,
  type RowActionsVariant,
} from "../../../design-system";
import type { Budget } from "../../../api/budgets/schema";
import {
  budgetRoutePaths,
  contractRoutePaths,
} from "../../../router/navigation/paths";
import {
  formatCurrency,
  formatDateTimeDisplay,
  formatEventDates,
} from "../../../utils/format";
import BudgetPreviewAction from "../components/BudgetPreviewAction";
import { budgetUiCopy } from "./messages";
import { getBudgetStatusLabel, getBudgetStatusTone } from "./status";

const { columns } = budgetUiCopy.list;

interface BudgetContract {
  idContracts: string;
  contractNumber: string;
}

export function renderBudgetActions(
  budget: Budget,
  variant: RowActionsVariant,
  onDuplicate: (budget: Budget) => void,
) {
  return (
    <>
      <RowAction
        variant={variant}
        label="Editar orçamento"
        shortLabel="Editar"
        icon={<Pencil aria-hidden />}
        to={budgetRoutePaths.edit(budget.idBudgets)}
      />
      <RowAction
        variant={variant}
        label="Duplicar orçamento"
        shortLabel="Duplicar"
        icon={<Copy aria-hidden />}
        onClick={() => onDuplicate(budget)}
      />
      <BudgetPreviewAction budget={budget} variant={variant} />
    </>
  );
}

export function getBudgetTableColumns(
  resolveLeadName: (idLeads?: string) => string,
  resolveContract: (idBudgets: string) => BudgetContract | undefined,
): DataTableColumn<Budget>[] {
  return [
    {
      key: "budgetNumber",
      label: columns.budgetNumber,
      className: "whitespace-nowrap",
      mobile: "hidden",
      render: (budget) => (
        <span className="font-semibold">{budget.budgetNumber}</span>
      ),
    },
    {
      key: "lead",
      label: columns.lead,
      mobile: "title",
      render: (budget) => resolveLeadName(budget.idLeads),
    },
    {
      key: "summary",
      label: columns.totalAmount,
      desktop: "hidden",
      mobile: "subtitle",
      render: (budget) =>
        `${budget.budgetNumber} · ${formatCurrency(budget.totalAmount)}`,
    },
    {
      key: "contract",
      label: columns.contract,
      render: (budget) => {
        const contract = resolveContract(budget.idBudgets);
        if (!contract) return "-";

        return (
          <TextLink to={contractRoutePaths.edit(contract.idContracts)}>
            {contract.contractNumber}
          </TextLink>
        );
      },
    },
    {
      key: "status",
      label: columns.status,
      mobile: "control",
      render: (budget) => (
        <Badge tone={getBudgetStatusTone(budget.status)}>
          {getBudgetStatusLabel(budget.status)}
        </Badge>
      ),
    },
    {
      key: "totalAmount",
      label: columns.totalAmount,
      className: "whitespace-nowrap tabular-nums",
      render: (budget) => formatCurrency(budget.totalAmount),
    },
    {
      key: "validUntil",
      label: columns.validUntil,
      render: (budget) => formatDateTimeDisplay(budget.validUntil),
    },
    {
      key: "eventDates",
      label: columns.eventDates,
      desktop: "detail",
      render: (budget) => formatEventDates(budget.eventDates),
    },
    {
      key: "eventLocation",
      label: columns.eventLocation,
      desktop: "detail",
      render: (budget) =>
        Array.from(new Set((budget.eventLocation || []).filter(Boolean))).join(
          " / ",
        ) || "-",
    },
    {
      key: "createdAt",
      label: columns.createdAt,
      desktop: "detail",
      render: (budget) => formatDateTimeDisplay(budget.createdAt),
    },
  ];
}
