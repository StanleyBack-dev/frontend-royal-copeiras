import { paymentUiCopy } from "./messages";

/** Not paid yet: what the list shows by default. */
export const OPEN_PAYMENT_STATUSES = "pendente,parcial";

const statusLabels = paymentUiCopy.form.options.statuses;

export const paymentStatusFilterOptions = (
  Object.keys(statusLabels) as Array<keyof typeof statusLabels>
).map((status) => ({ value: status, label: statusLabels[status] }));
