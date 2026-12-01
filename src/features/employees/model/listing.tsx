import { Pencil } from "lucide-react";
import ActiveBadge from "../../../components/molecules/ActiveBadge";
import {
  ContactLink,
  RowAction,
  type DataTableColumn,
  type RowActionsVariant,
} from "../../../design-system";
import type { Employee } from "../../../api/employees/schema";
import { employeeRoutePaths } from "../../../router/navigation/paths";
import { formatDateTimeDisplay } from "../../../utils/format";
import { formatEmployeeDocument } from "./formatters";
import { employeeUiCopy } from "./messages";

const { columns } = employeeUiCopy.listing;

function getGenderLabel(gender: Employee["gender"]) {
  if (gender === "MALE") return employeeUiCopy.form.options.male;
  if (gender === "FEMALE") return employeeUiCopy.form.options.female;
  return "-";
}

export function renderEmployeeActions(
  employee: Employee,
  variant: RowActionsVariant,
) {
  return (
    <RowAction
      variant={variant}
      label={employeeUiCopy.listing.actions.edit}
      icon={<Pencil aria-hidden />}
      to={employeeRoutePaths.edit(employee.idEmployees)}
    />
  );
}

export function getEmployeeTableColumns(): DataTableColumn<Employee>[] {
  return [
    {
      key: "name",
      label: columns.name,
      mobile: "title",
      render: (employee) => (
        <span className="font-semibold">{employee.name}</span>
      ),
    },
    {
      key: "position",
      label: columns.position,
      mobile: "subtitle",
      render: (employee) => employee.position || "-",
    },
    {
      key: "phone",
      label: columns.phone,
      render: (employee) => <ContactLink type="phone" value={employee.phone} />,
    },
    {
      key: "email",
      label: columns.email,
      render: (employee) => <ContactLink type="email" value={employee.email} />,
    },
    {
      key: "isActive",
      label: columns.isActive,
      mobile: "control",
      render: (employee) => <ActiveBadge active={employee.isActive} />,
    },
    {
      key: "document",
      label: columns.document,
      desktop: "detail",
      render: (employee) => formatEmployeeDocument(employee.document),
    },
    {
      key: "gender",
      label: columns.gender,
      desktop: "detail",
      render: (employee) => getGenderLabel(employee.gender),
    },
    {
      key: "createdAt",
      label: columns.createdAt,
      desktop: "detail",
      render: (employee) => formatDateTimeDisplay(employee.createdAt),
    },
  ];
}
