import { CheckCircle2 } from "lucide-react";
import Button from "@/components/atoms/Button";
import Input from "@/components/atoms/Input";
import { Badge, cn, inputClasses } from "@/design-system";
import {
  paymentOriginOptions,
  paymentStatusOptions,
} from "@/api/payments/schema";
import { formatCurrencyInput } from "../model/formatters";
import {
  PAYMENT_STATUS_TONES,
  itemAmounts,
  type PaymentItemFormValues,
} from "../model/form-tabs";
import { paymentUiCopy } from "../model/messages";
import { formatCurrency } from "@/utils/format";

const copy = paymentUiCopy.form;
const labelClassName =
  "mb-1 block text-xs font-semibold uppercase tracking-wide text-muted";

interface PaymentItemCardProps {
  item: PaymentItemFormValues;
  index: number;
  onUpdate: (index: number, patch: Partial<PaymentItemFormValues>) => void;
  onMarkPaid: (index: number) => void;
  disabled?: boolean;
  /** Type and planned amount come from the contract once saved. */
  lockReference?: boolean;
  /** Highlights the item that failed validation. */
  hasError?: boolean;
}

function AmountTile({
  label,
  value,
  emphasis,
}: {
  label: string;
  value: number;
  emphasis?: "success" | "warning";
}) {
  return (
    <div className="min-w-0 rounded-lg border border-border bg-surface px-3 py-2">
      <p className="truncate text-[11px] font-semibold uppercase tracking-wide text-muted">
        {label}
      </p>
      <p
        className={cn(
          "truncate text-sm font-bold tabular-nums text-fg sm:text-base",
          emphasis === "success" && "text-success",
          emphasis === "warning" && "text-warning",
        )}
      >
        {formatCurrency(value)}
      </p>
    </div>
  );
}

// One payment type (entrada, saldo, material…): what was expected, what was
// paid and what is left, with the fields to record the payment.
export default function PaymentItemCard({
  item,
  index,
  onUpdate,
  onMarkPaid,
  disabled = false,
  lockReference = false,
  hasError = false,
}: PaymentItemCardProps) {
  const { planned, paid, balance } = itemAmounts(item);
  const originLabel =
    copy.options.origins[item.origin as keyof typeof copy.options.origins] ??
    item.origin;
  const statusLabel =
    copy.options.statuses[item.status as keyof typeof copy.options.statuses] ??
    item.status;
  const partialReachedTotal =
    item.status === "parcial" && planned > 0 && paid >= planned;
  const canMarkPaid =
    !disabled &&
    planned > 0 &&
    item.status !== "pago" &&
    item.status !== "cancelado";
  const statusGroupId = `payment-item-${index}-status`;

  return (
    <section
      className={cn(
        "rounded-2xl border bg-surface-muted p-4",
        hasError ? "border-danger" : "border-border",
      )}
      aria-labelledby={`payment-item-${index}-title`}
    >
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3
            id={`payment-item-${index}-title`}
            className="text-base font-bold text-fg"
          >
            {originLabel}
          </h3>
          {item.notes ? (
            <p className="truncate text-xs text-muted">{item.notes}</p>
          ) : null}
        </div>
        <Badge tone={PAYMENT_STATUS_TONES[item.status] ?? "neutral"}>
          {statusLabel}
        </Badge>
      </div>

      <div className="mb-4 grid grid-cols-3 gap-2">
        <AmountTile label={copy.tiles.planned} value={planned} />
        <AmountTile
          label={copy.tiles.paid}
          value={paid}
          emphasis={paid > 0 ? "success" : undefined}
        />
        <AmountTile
          label={copy.tiles.balance}
          value={item.status === "cancelado" ? 0 : balance}
          emphasis={
            balance > 0 && item.status !== "cancelado" ? "warning" : undefined
          }
        />
      </div>

      {canMarkPaid ? (
        <Button
          type="button"
          variant="outline"
          className="mb-4 w-full sm:w-auto"
          onClick={() => onMarkPaid(index)}
        >
          <CheckCircle2 aria-hidden size={16} />
          {copy.actions.markPaid}
        </Button>
      ) : null}

      <div className="space-y-4">
        <div>
          <span id={statusGroupId} className={labelClassName}>
            {copy.labels.status} *
          </span>
          <div
            role="radiogroup"
            aria-labelledby={statusGroupId}
            className="grid grid-cols-2 gap-2 sm:grid-cols-4"
          >
            {paymentStatusOptions.map((status) => {
              const selected = item.status === status;
              return (
                <button
                  key={status}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  disabled={disabled}
                  onClick={() => onUpdate(index, { status })}
                  className={cn(
                    "min-h-11 rounded-lg border px-3 text-sm font-semibold transition-colors sm:min-h-10",
                    selected
                      ? "border-brand bg-brand text-brand-fg"
                      : "border-border-strong bg-surface text-fg hover:border-brand",
                  )}
                >
                  {copy.options.statuses[status]}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {lockReference ? null : (
            <div>
              <label
                htmlFor={`payment-item-${index}-origin`}
                className={labelClassName}
              >
                {copy.labels.origin} *
              </label>
              <select
                id={`payment-item-${index}-origin`}
                className={inputClasses}
                value={item.origin}
                onChange={(event) =>
                  onUpdate(index, { origin: event.target.value })
                }
                disabled={disabled}
              >
                {paymentOriginOptions.map((origin) => (
                  <option key={origin} value={origin}>
                    {copy.options.origins[origin]}
                  </option>
                ))}
              </select>
            </div>
          )}
          {lockReference ? null : (
            <Input
              label={`${copy.labels.plannedAmount} *`}
              labelClassName={labelClassName}
              value={item.plannedAmount}
              onChange={(event) =>
                onUpdate(index, {
                  plannedAmount: formatCurrencyInput(event.target.value),
                })
              }
              inputMode="decimal"
              placeholder={copy.placeholders.plannedAmount}
              disabled={disabled}
            />
          )}
          <Input
            label={`${copy.labels.paidAmount} *`}
            labelClassName={labelClassName}
            value={item.paidAmount}
            onChange={(event) =>
              onUpdate(index, {
                paidAmount: formatCurrencyInput(event.target.value),
              })
            }
            inputMode="decimal"
            placeholder={copy.placeholders.paidAmount}
            disabled={disabled}
          />
          <Input
            label={`${copy.labels.paymentDate} *`}
            labelClassName={labelClassName}
            type="date"
            value={item.paymentDate}
            onChange={(event) =>
              onUpdate(index, { paymentDate: event.target.value })
            }
            disabled={disabled}
          />
          <Input
            label={copy.labels.dueDate}
            labelClassName={labelClassName}
            type="date"
            value={item.dueDate}
            onChange={(event) =>
              onUpdate(index, { dueDate: event.target.value })
            }
            disabled={disabled}
          />
          <Input
            label={copy.labels.proofUrl}
            labelClassName={labelClassName}
            type="url"
            value={item.proofUrl}
            onChange={(event) =>
              onUpdate(index, { proofUrl: event.target.value })
            }
            placeholder={copy.placeholders.proofUrl}
            disabled={disabled}
          />
        </div>

        {partialReachedTotal ? (
          <div className="rounded-lg border border-warning-border bg-warning-soft px-3 py-2.5 text-sm font-medium text-warning">
            {copy.notices.partialReachedTotal}
          </div>
        ) : null}

        <div>
          <label
            htmlFor={`payment-item-${index}-notes`}
            className={labelClassName}
          >
            {copy.sections.itemNotes}
          </label>
          <textarea
            id={`payment-item-${index}-notes`}
            className={cn(inputClasses, "!h-auto py-2.5")}
            rows={2}
            value={item.notes}
            onChange={(event) => onUpdate(index, { notes: event.target.value })}
            disabled={disabled}
          />
        </div>
      </div>
    </section>
  );
}
