import { Pencil } from "lucide-react";
import ActiveBadge from "../../../components/molecules/ActiveBadge";
import {
  ContactLink,
  RowAction,
  type DataTableColumn,
  type RowActionsVariant,
} from "../../../design-system";
import type { User } from "../../../api/users/schema";
import { userRoutePaths } from "../../../router/navigation/paths";
import { formatDateTimeDisplay } from "../../../utils/format";
import { userUiCopy } from "./messages";

const { columns, values } = userUiCopy.listing;

function getGroupLabel(group: User["group"]) {
  if (group === "ADMIN") {
    return userUiCopy.form.options.groupAdmin;
  }

  if (group === "ADMIN_MASTER") {
    return userUiCopy.form.options.groupAdminMaster;
  }

  return userUiCopy.form.options.groupUser;
}

export function renderUserActions(user: User, variant: RowActionsVariant) {
  return (
    <RowAction
      variant={variant}
      label={userUiCopy.listing.actions.edit}
      icon={<Pencil aria-hidden />}
      to={userRoutePaths.edit(user.idUsers)}
    />
  );
}

export function getUserTableColumns(): DataTableColumn<User>[] {
  return [
    {
      key: "name",
      label: columns.name,
      mobile: "title",
      render: (user) => <span className="font-semibold">{user.name}</span>,
    },
    {
      key: "username",
      label: columns.username,
      render: (user) => user.username,
    },
    {
      key: "group",
      label: columns.group,
      mobile: "subtitle",
      render: (user) => getGroupLabel(user.group),
    },
    {
      key: "email",
      label: columns.email,
      render: (user) => <ContactLink type="email" value={user.email} />,
    },
    {
      key: "status",
      label: columns.status,
      mobile: "control",
      render: (user) => <ActiveBadge active={user.status} />,
    },
    {
      key: "lastLoginAt",
      label: columns.lastLoginAt,
      render: (user) =>
        formatDateTimeDisplay(user.lastLoginAt ?? undefined) || "-",
    },
    {
      key: "mustChangePassword",
      label: columns.mustChangePassword,
      desktop: "detail",
      render: (user) =>
        user.mustChangePassword ? values.active : values.inactive,
    },
    {
      key: "failedLoginAttempts",
      label: columns.failedLoginAttempts,
      desktop: "detail",
      render: (user) => user.failedLoginAttempts ?? 0,
    },
    {
      key: "lockedUntil",
      label: columns.lockedUntil,
      desktop: "detail",
      render: (user) =>
        formatDateTimeDisplay(user.lockedUntil ?? undefined) || "-",
    },
    {
      key: "createdAt",
      label: columns.createdAt,
      desktop: "detail",
      render: (user) => formatDateTimeDisplay(user.createdAt),
    },
  ];
}
