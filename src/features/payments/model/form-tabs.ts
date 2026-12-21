import type { Tone } from "@/design-system";
import { parseCurrencyInput } from "./formatters";
import { paymentValidationMessages } from "./messages";

/** One payment type as the form edits it (amounts as typed, "R$ 1.234,56"). */
export type PaymentItemFormValues = {
  origin: string;
  plannedAmount: string;
  status: string;
  paidAmount: string;
  dueDate: string;
  paymentDate: string;
  proofUrl: string;
  notes: string;
};

export const PAYMENT_STATUS_TONES: Record<string, Tone> = {
  pendente: "warning",
  parcial: "info",
  pago: "success",
  cancelado: "danger",
};

/** Tabs of the payment form, in display order; the first is the default. */
export const PAYMENT_FORM_TABS = [
  "dados",
  "entrada",
  "valor-final",
  "outros",
  "resumo",
] as const;

export type PaymentFormTab = (typeof PAYMENT_FORM_TABS)[number];

/** The tabs that hold payment items. */
export type PaymentItemGroup = "entrada" | "valor-final" | "outros";

const GROUP_BY_ORIGIN: Record<string, PaymentItemGroup> = {
  budget_advance: "entrada",
  budget_total: "valor-final",
  contract: "valor-final",
  material: "outros",
  overtime: "outros",
};

export function groupOfOrigin(origin: string): PaymentItemGroup {
  return GROUP_BY_ORIGIN[origin] ?? "outros";
}

/** The item indexes of each group, keeping their order. */
export function groupPaymentItems(
  items: PaymentItemFormValues[],
): Record<PaymentItemGroup, number[]> {
  const groups: Record<PaymentItemGroup, number[]> = {
    entrada: [],
    "valor-final": [],
    outros: [],
  };
  items.forEach((item, index) =>
    groups[groupOfOrigin(item.origin)].push(index),
  );
  return groups;
}

/** The tabs to show: data, each group that has items, and the summary. */
export function visiblePaymentTabs(
  items: PaymentItemFormValues[],
): PaymentFormTab[] {
  const groups = groupPaymentItems(items);
  return PAYMENT_FORM_TABS.filter(
    (tab) =>
      tab === "dados" ||
      tab === "resumo" ||
      groups[tab as PaymentItemGroup].length > 0,
  );
}

/** Reads the `aba` query value, falling back to the first visible tab. */
export function parsePaymentFormTab(
  value: string | null,
  visible: PaymentFormTab[],
): PaymentFormTab {
  return visible.includes(value as PaymentFormTab)
    ? (value as PaymentFormTab)
    : visible[0];
}

export type PaymentAmounts = {
  planned: number;
  paid: number;
  balance: number;
};

export function itemAmounts(item: PaymentItemFormValues): PaymentAmounts {
  const planned = parseCurrencyInput(item.plannedAmount) ?? 0;
  const paid = parseCurrencyInput(item.paidAmount) ?? 0;
  return { planned, paid, balance: Math.max(planned - paid, 0) };
}

export function sumAmounts(
  items: PaymentItemFormValues[],
  indexes?: number[],
): PaymentAmounts {
  const chosen = indexes ? indexes.map((index) => items[index]) : items;
  return chosen.reduce<PaymentAmounts>(
    (total, item) => {
      if (item.status === "cancelado") return total;
      const amounts = itemAmounts(item);
      return {
        planned: total.planned + amounts.planned,
        paid: total.paid + amounts.paid,
        balance: total.balance + amounts.balance,
      };
    },
    { planned: 0, paid: 0, balance: 0 },
  );
}

/** "Paid in full": status pago and the whole planned amount as paid. */
export function markItemAsPaid(
  item: PaymentItemFormValues,
  today: string,
): Partial<PaymentItemFormValues> {
  return {
    status: "pago",
    paidAmount: item.plannedAmount,
    paymentDate: item.paymentDate || today,
  };
}

export type PaymentItemsError = { message: string; index?: number };

/**
 * The first problem in the items, with the item it is in, so the form can
 * open that item's tab. Items without a planned amount are ignored.
 */
export function validatePaymentItems(
  items: PaymentItemFormValues[],
  mode: "create" | "edit",
): PaymentItemsError | null {
  const filled = items
    .map((item, index) => ({ item, index, ...itemAmounts(item) }))
    .filter(({ planned }) => planned > 0);

  if (filled.length === 0) {
    return { message: paymentValidationMessages.itemsRequired };
  }

  const checks: Array<{
    fails: (entry: (typeof filled)[number]) => boolean;
    message: string;
  }> = [
    {
      fails: ({ item }) => !item.status?.trim(),
      message: paymentValidationMessages.statusRequired,
    },
    {
      fails: ({ item }) => mode === "edit" && !item.paymentDate?.trim(),
      message: paymentValidationMessages.paymentDateRequired,
    },
    {
      fails: ({ item }) => parseCurrencyInput(item.paidAmount) == null,
      message: paymentValidationMessages.paidAmountRequired,
    },
    {
      fails: ({ item, paid }) =>
        ["pendente", "cancelado"].includes(item.status) && paid > 0,
      message: paymentValidationMessages.zeroPaidAmountRequired,
    },
    {
      fails: ({ item, paid, planned }) =>
        item.status === "parcial" && paid >= planned,
      message:
        paymentValidationMessages.partialPaidAmountMustBeLowerThanPlanned,
    },
  ];

  for (const check of checks) {
    const failing = filled.find(check.fails);
    if (failing) return { message: check.message, index: failing.index };
  }
  return null;
}
