/** The GraphQL name of each payment status the screens use. */
const PAYMENT_STATUS_TO_GRAPHQL = {
  pendente: "PENDING",
  parcial: "PARTIAL",
  pago: "PAID",
  cancelado: "CANCELED",
};

/**
 * A list filter: one status or several, separated by commas. Several go as
 * `statuses`, the GraphQL enum; a single one keeps the plain `status`.
 */
export function mapPaymentListInputToGraphql({ status, ...input } = {}) {
  const statuses = String(status ?? "")
    .split(",")
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean);

  if (statuses.length === 0) return input;
  if (statuses.length === 1) return { ...input, status: statuses[0] };

  const mapped = statuses
    .map((value) => PAYMENT_STATUS_TO_GRAPHQL[value])
    .filter(Boolean);

  return mapped.length > 0 ? { ...input, statuses: mapped } : input;
}
