import type { Customer } from "../../../api/customers/schema";
import type { ComboboxOption } from "../../../design-system";

export function toCustomerOption(customer: Customer): ComboboxOption {
  return {
    value: customer.idCustomers,
    label: customer.name,
    description: customer.phone || undefined,
  };
}
