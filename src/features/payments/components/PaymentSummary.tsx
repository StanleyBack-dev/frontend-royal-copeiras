import { Badge } from "@/design-system";
import { formatCurrency } from "@/utils/format";
import {
  PAYMENT_STATUS_TONES,
  itemAmounts,
  sumAmounts,
  type PaymentItemFormValues,
} from "../model/form-tabs";
import { paymentUiCopy } from "../model/messages";

const copy = paymentUiCopy.form;

// Every payment type side by side: expected, paid and what is left.
export default function PaymentSummary({
  items,
}: {
  items: PaymentItemFormValues[];
}) {
  if (items.length === 0) {
    return <p className="text-sm text-muted">{copy.summary.empty}</p>;
  }
  const total = sumAmounts(items);

  return (
    <div className="flex flex-col gap-3">
      <ul className="flex flex-col divide-y divide-border rounded-xl border border-border bg-surface">
        {items.map((item, index) => {
          const { planned, paid, balance } = itemAmounts(item);
          return (
            <li
              key={index}
              className="flex flex-wrap items-center justify-between gap-2 px-4 py-3"
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold text-fg">
                  {copy.options.origins[
                    item.origin as keyof typeof copy.options.origins
                  ] ?? item.origin}
                </p>
                <p className="text-xs text-muted tabular-nums">
                  {copy.summary.paidOf
                    .replace("{paid}", formatCurrency(paid))
                    .replace("{planned}", formatCurrency(planned))}
                  {balance > 0 && item.status !== "cancelado"
                    ? ` · ${copy.summary.totalBalance} ${formatCurrency(balance)}`
                    : ""}
                </p>
              </div>
              <Badge tone={PAYMENT_STATUS_TONES[item.status] ?? "neutral"}>
                {copy.options.statuses[
                  item.status as keyof typeof copy.options.statuses
                ] ?? item.status}
              </Badge>
            </li>
          );
        })}
      </ul>
      <dl className="grid grid-cols-3 gap-2 rounded-xl border border-brand/30 bg-brand/5 p-3 text-center">
        <div>
          <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted">
            {copy.summary.total}
          </dt>
          <dd className="text-sm font-bold tabular-nums text-fg">
            {formatCurrency(total.planned)}
          </dd>
        </div>
        <div>
          <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted">
            {copy.summary.totalPaid}
          </dt>
          <dd className="text-sm font-bold tabular-nums text-success">
            {formatCurrency(total.paid)}
          </dd>
        </div>
        <div>
          <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted">
            {copy.summary.totalBalance}
          </dt>
          <dd className="text-sm font-bold tabular-nums text-warning">
            {formatCurrency(total.balance)}
          </dd>
        </div>
      </dl>
    </div>
  );
}
