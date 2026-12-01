import { Calculator, Target } from "lucide-react";
import type { PublicIntakeCodeListItem } from "@/api/public-intake/schema";
import {
  Badge,
  RowAction,
  type DataTableColumn,
  type RowActionsVariant,
} from "@/design-system";
import { budgetRoutePaths, leadRoutePaths } from "@/router/navigation/paths";
import { formatDateTimeDisplay } from "@/utils/format";
import { publicIntakeUiCopy } from "./messages";
import {
  getPublicIntakeCodeStatusLabel,
  getPublicIntakeCodeStatusTone,
} from "./status";

const { columns } = publicIntakeUiCopy.list;

/** What the client's answer created: the lead and its budget. */
export function renderPublicIntakeActions(
  item: PublicIntakeCodeListItem,
  variant: RowActionsVariant,
) {
  if (!item.resultingLeadId) {
    return variant === "bar" ? (
      <span className="flex min-h-12 flex-1 items-center justify-center text-[13px] text-soft">
        Sem resposta do cliente
      </span>
    ) : null;
  }

  return (
    <>
      <RowAction
        variant={variant}
        label="Ver lead"
        icon={<Target aria-hidden />}
        to={leadRoutePaths.edit(item.resultingLeadId)}
      />
      {item.resultingBudgetId ? (
        <RowAction
          variant={variant}
          label="Ver orçamento"
          icon={<Calculator aria-hidden />}
          to={budgetRoutePaths.edit(item.resultingBudgetId)}
        />
      ) : null}
    </>
  );
}

export function getPublicIntakeCodeTableColumns(): DataTableColumn<PublicIntakeCodeListItem>[] {
  return [
    {
      key: "code",
      label: columns.code,
      mobile: "title",
      render: (item) => (
        <span className="font-mono font-semibold tracking-wider">
          {item.code}
        </span>
      ),
    },
    {
      key: "status",
      label: columns.status,
      mobile: "control",
      render: (item) => (
        <Badge tone={getPublicIntakeCodeStatusTone(item.status)}>
          {getPublicIntakeCodeStatusLabel(item.status)}
        </Badge>
      ),
    },
    {
      key: "expiresAt",
      label: columns.expiresAt,
      render: (item) => formatDateTimeDisplay(item.expiresAt),
    },
    {
      key: "createdAt",
      label: columns.createdAt,
      mobile: "subtitle",
      render: (item) => formatDateTimeDisplay(item.createdAt),
    },
  ];
}
