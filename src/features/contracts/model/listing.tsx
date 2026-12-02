import { Pencil } from "lucide-react";
import type { Contract } from "@/api/contracts/schema";
import {
  Badge,
  RowAction,
  TextLink,
  type DataTableColumn,
  type RowActionsVariant,
} from "@/design-system";
import {
  budgetRoutePaths,
  contractRoutePaths,
} from "@/router/navigation/paths";
import { formatDateTimeDisplay, formatEventDates } from "@/utils/format";
import { contractUiCopy } from "./messages";
import { getContractStatusLabel, getContractStatusTone } from "./status";

const { columns } = contractUiCopy.list;

export function renderContractActions(
  contract: Contract,
  variant: RowActionsVariant,
) {
  return (
    <RowAction
      variant={variant}
      label="Abrir contrato"
      icon={<Pencil aria-hidden />}
      to={contractRoutePaths.edit(contract.idContracts)}
    />
  );
}

export function getContractTableColumns(
  resolveLeadName: (contract: Contract) => string,
): DataTableColumn<Contract>[] {
  return [
    {
      key: "contractNumber",
      label: columns.contractNumber,
      className: "whitespace-nowrap",
      mobile: "subtitle",
      render: (contract) => (
        <span className="md:font-semibold">{contract.contractNumber}</span>
      ),
    },
    {
      key: "lead",
      label: columns.lead,
      mobile: "title",
      render: (contract) => resolveLeadName(contract) || "-",
      renderMobile: (contract) =>
        resolveLeadName(contract) || contract.contractNumber,
    },
    {
      key: "budgetNumber",
      label: columns.budgetNumber,
      render: (contract) => (
        <TextLink to={budgetRoutePaths.edit(contract.idBudgets)}>
          {contract.budgetNumber}
        </TextLink>
      ),
    },
    {
      key: "status",
      label: columns.status,
      mobile: "control",
      render: (contract) => (
        <Badge tone={getContractStatusTone(contract.status)}>
          {getContractStatusLabel(contract.status)}
        </Badge>
      ),
    },
    {
      key: "issueDate",
      label: columns.issueDate,
      render: (contract) => formatDateTimeDisplay(contract.issueDate),
    },
    {
      key: "validUntil",
      label: columns.validUntil,
      render: (contract) =>
        contract.validUntil ? formatDateTimeDisplay(contract.validUntil) : "-",
    },
    {
      key: "eventDates",
      label: columns.eventDates,
      desktop: "detail",
      render: (contract) => formatEventDates(contract.eventDates),
    },
    {
      key: "createdAt",
      label: columns.createdAt,
      desktop: "detail",
      render: (contract) => formatDateTimeDisplay(contract.createdAt),
    },
  ];
}
