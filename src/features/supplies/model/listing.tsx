import { Pencil } from "lucide-react";
import ActiveBadge from "../../../components/molecules/ActiveBadge";
import {
  RowAction,
  type DataTableColumn,
  type RowActionsVariant,
} from "../../../design-system";
import type { Supply } from "../../../api/supplies/schema";
import { supplyRoutePaths } from "../../../router/navigation/paths";
import { formatDateTimeDisplay } from "../../../utils/format";
import { supplyUiCopy } from "./messages";

const { columns } = supplyUiCopy.listing;

export function renderSupplyActions(
  supply: Supply,
  variant: RowActionsVariant,
) {
  return (
    <RowAction
      variant={variant}
      label={supplyUiCopy.listing.actions.edit}
      icon={<Pencil aria-hidden />}
      to={supplyRoutePaths.edit(supply.idSupplies)}
    />
  );
}

export function getSupplyTableColumns(): DataTableColumn<Supply>[] {
  return [
    {
      key: "name",
      label: columns.name,
      mobile: "title",
      render: (supply) => <span className="font-semibold">{supply.name}</span>,
    },
    {
      key: "defaultUnit",
      label: columns.defaultUnit,
      mobile: "subtitle",
      render: (supply) => supply.defaultUnit || "-",
    },
    {
      key: "isActive",
      label: columns.isActive,
      mobile: "control",
      render: (supply) => <ActiveBadge active={supply.isActive} />,
    },
    {
      key: "createdAt",
      label: columns.createdAt,
      render: (supply) => formatDateTimeDisplay(supply.createdAt),
    },
  ];
}
