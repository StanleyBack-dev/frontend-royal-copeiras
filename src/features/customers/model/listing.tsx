import { Pencil } from "lucide-react";
import ActiveBadge from "../../../components/molecules/ActiveBadge";
import {
  ContactLink,
  RowAction,
  type DataTableColumn,
  type RowActionsVariant,
} from "../../../design-system";
import type { Customer } from "../../../api/customers/schema";
import { customerRoutePaths } from "../../../router/navigation/paths";
import {
  formatBrazilianDocument,
  formatDateTimeDisplay,
} from "../../../utils/format";
import { customerUiCopy } from "./messages";

const { columns } = customerUiCopy.listing;

export function renderCustomerActions(
  customer: Customer,
  variant: RowActionsVariant,
) {
  return (
    <RowAction
      variant={variant}
      label={customerUiCopy.listing.actions.edit}
      icon={<Pencil aria-hidden />}
      to={customerRoutePaths.edit(customer.idCustomers)}
    />
  );
}

export function getCustomerTableColumns(): DataTableColumn<Customer>[] {
  return [
    {
      key: "name",
      label: columns.name,
      mobile: "title",
      render: (customer) => (
        <span className="font-semibold">{customer.name}</span>
      ),
    },
    {
      key: "document",
      label: columns.document,
      mobile: "subtitle",
      render: (customer) =>
        customer.document ? formatBrazilianDocument(customer.document) : "-",
    },
    {
      key: "type",
      label: columns.type,
      render: (customer) =>
        customer.type === "company"
          ? customerUiCopy.form.options.company
          : customerUiCopy.form.options.person,
    },
    {
      key: "email",
      label: columns.email,
      render: (customer) => <ContactLink type="email" value={customer.email} />,
    },
    {
      key: "phone",
      label: columns.phone,
      render: (customer) => <ContactLink type="phone" value={customer.phone} />,
    },
    {
      key: "isActive",
      label: columns.isActive,
      mobile: "control",
      render: (customer) => <ActiveBadge active={customer.isActive} />,
    },
    {
      key: "createdAt",
      label: columns.createdAt,
      desktop: "detail",
      render: (customer) => formatDateTimeDisplay(customer.createdAt),
    },
  ];
}
