import { Pencil } from "lucide-react";
import ActiveBadge from "../../../components/molecules/ActiveBadge";
import {
  RowAction,
  type DataTableColumn,
  type RowActionsVariant,
} from "../../../design-system";
import type { Position } from "../../../api/positions/schema";
import { positionRoutePaths } from "../../../router/navigation/paths";
import { formatDateTimeDisplay } from "../../../utils/format";
import { positionUiCopy } from "./messages";

const { columns, values } = positionUiCopy.listing;

export function renderPositionActions(
  position: Position,
  variant: RowActionsVariant,
) {
  return (
    <RowAction
      variant={variant}
      label={positionUiCopy.listing.actions.edit}
      icon={<Pencil aria-hidden />}
      to={positionRoutePaths.edit(position.idPositions)}
    />
  );
}

export function getPositionTableColumns(): DataTableColumn<Position>[] {
  return [
    {
      key: "name",
      label: columns.name,
      mobile: "title",
      render: (position) => (
        <span className="font-semibold">{position.name}</span>
      ),
    },
    {
      key: "isActive",
      label: columns.isActive,
      mobile: "control",
      render: (position) => <ActiveBadge active={position.isActive} />,
    },
    {
      key: "allocatesStaff",
      label: columns.allocatesStaff,
      render: (position) =>
        position.allocatesStaff ? values.active : values.inactive,
    },
    {
      key: "createdAt",
      label: columns.createdAt,
      render: (position) => formatDateTimeDisplay(position.createdAt),
    },
  ];
}
