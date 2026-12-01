import { Plus, Trash2 } from "lucide-react";
import { cn, inputClasses, invalidFieldClasses } from "@/design-system";
import {
  eventExtraExpenseCategoryOptions,
  type EventExtraExpenseCategory,
} from "@/api/events/schema";
import { formatCurrencyInput } from "@/features/budgets/model/formatters";
import { eventUiCopy } from "../model/messages";

export interface EventExtraExpenseDraft {
  category: EventExtraExpenseCategory | "";
  amount: string;
}

export interface EventExtraExpenseDraftErrors {
  category?: string;
  amount?: string;
}

interface EventExtraExpensesEditorProps {
  expenses: EventExtraExpenseDraft[];
  errors: EventExtraExpenseDraftErrors[];
  onAdd: () => void;
  onRemove: (index: number) => void;
  onUpdate: (index: number, patch: Partial<EventExtraExpenseDraft>) => void;
  disabled?: boolean;
}

const copy = eventUiCopy.detail.extraExpenses;

export default function EventExtraExpensesEditor({
  expenses,
  errors,
  onAdd,
  onRemove,
  onUpdate,
  disabled = false,
}: EventExtraExpensesEditorProps) {
  return (
    <div>
      <div className="mb-3">
        <p className="text-sm font-semibold text-fg">{copy.title}</p>
        <p className="text-xs text-muted">{copy.description}</p>
      </div>

      {expenses.length > 0 ? (
        <ul className="mb-3 space-y-2">
          {expenses.map((expense, index) => {
            const rowErrors = errors[index] ?? {};
            const rowError = rowErrors.category ?? rowErrors.amount;

            return (
              <li key={index}>
                <div className="flex items-center gap-2">
                  <select
                    aria-label={copy.categoryLabel}
                    className={cn(
                      inputClasses,
                      "min-w-0 flex-1",
                      rowErrors.category && invalidFieldClasses,
                    )}
                    aria-invalid={Boolean(rowErrors.category) || undefined}
                    value={expense.category}
                    onChange={(e) =>
                      onUpdate(index, {
                        category: e.target.value as EventExtraExpenseCategory,
                      })
                    }
                    disabled={disabled}
                  >
                    <option value="">{copy.selectCategory}</option>
                    {eventExtraExpenseCategoryOptions.map((category) => (
                      <option key={category} value={category}>
                        {copy.categories[category]}
                      </option>
                    ))}
                  </select>
                  <input
                    aria-label={copy.amountLabel}
                    className={cn(
                      inputClasses,
                      "!w-28 shrink-0 text-right tabular-nums sm:!w-36",
                      rowErrors.amount && invalidFieldClasses,
                    )}
                    aria-invalid={Boolean(rowErrors.amount) || undefined}
                    value={expense.amount}
                    placeholder="R$ 0,00"
                    inputMode="decimal"
                    onChange={(e) =>
                      onUpdate(index, {
                        amount: formatCurrencyInput(e.target.value),
                      })
                    }
                    disabled={disabled}
                  />
                  <button
                    type="button"
                    onClick={() => onRemove(index)}
                    disabled={disabled}
                    title={copy.remove}
                    aria-label={copy.remove}
                    className="grid size-11 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-danger-soft hover:text-danger disabled:opacity-50 sm:size-10"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
                {rowError ? (
                  <p className="mt-1 text-xs font-medium text-danger">
                    {rowError}
                  </p>
                ) : null}
              </li>
            );
          })}
        </ul>
      ) : null}

      <button
        type="button"
        onClick={onAdd}
        disabled={disabled}
        className="flex min-h-11 w-full items-center justify-center gap-2 rounded-md border border-dashed border-border-strong px-3 text-sm font-semibold text-brand-ink transition-colors hover:border-brand hover:bg-surface-muted disabled:opacity-50"
      >
        <Plus size={16} />
        {copy.add}
      </button>
    </div>
  );
}
