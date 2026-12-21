import { describe, expect, it } from "vitest";
import {
  groupPaymentItems,
  markItemAsPaid,
  parsePaymentFormTab,
  sumAmounts,
  validatePaymentItems,
  visiblePaymentTabs,
  type PaymentItemFormValues,
} from "../form-tabs";
import { paymentValidationMessages } from "../messages";

function item(
  overrides: Partial<PaymentItemFormValues>,
): PaymentItemFormValues {
  return {
    origin: "budget_advance",
    plannedAmount: "R$ 100,00",
    status: "pendente",
    paidAmount: "R$ 0,00",
    dueDate: "",
    paymentDate: "2026-12-21",
    proofUrl: "",
    notes: "",
    ...overrides,
  };
}

const contractItems = [
  item({}),
  item({ origin: "budget_total", plannedAmount: "R$ 300,00" }),
];

describe("payment form tabs", () => {
  it("groups items by type and shows only the tabs that have items", () => {
    const items = [...contractItems, item({ origin: "overtime" })];

    expect(groupPaymentItems(items)).toEqual({
      entrada: [0],
      "valor-final": [1],
      outros: [2],
    });
    expect(visiblePaymentTabs(contractItems)).toEqual([
      "dados",
      "entrada",
      "valor-final",
      "resumo",
    ]);
  });

  it("falls back to the first tab for an unknown or hidden one", () => {
    const visible = visiblePaymentTabs(contractItems);
    expect(parsePaymentFormTab("valor-final", visible)).toBe("valor-final");
    expect(parsePaymentFormTab("outros", visible)).toBe("dados");
    expect(parsePaymentFormTab(null, visible)).toBe("dados");
  });
});

describe("sumAmounts", () => {
  it("adds planned, paid and balance, leaving canceled items out", () => {
    expect(
      sumAmounts([
        item({ status: "parcial", paidAmount: "R$ 40,00" }),
        item({ plannedAmount: "R$ 300,00" }),
        item({ status: "cancelado", plannedAmount: "R$ 999,00" }),
      ]),
    ).toEqual({ planned: 400, paid: 40, balance: 360 });
  });
});

describe("markItemAsPaid", () => {
  it("pays the whole planned amount and keeps a given date", () => {
    expect(markItemAsPaid(item({}), "2026-12-22")).toEqual({
      status: "pago",
      paidAmount: "R$ 100,00",
      paymentDate: "2026-12-21",
    });
    expect(
      markItemAsPaid(item({ paymentDate: "" }), "2026-12-22").paymentDate,
    ).toBe("2026-12-22");
  });
});

describe("validatePaymentItems", () => {
  it("asks for at least one item with a planned amount", () => {
    expect(
      validatePaymentItems([item({ plannedAmount: "" })], "create"),
    ).toEqual({ message: paymentValidationMessages.itemsRequired });
  });

  it("points at the item to fix", () => {
    expect(
      validatePaymentItems(
        [item({}), item({ status: "pendente", paidAmount: "R$ 10,00" })],
        "create",
      ),
    ).toEqual({
      message: paymentValidationMessages.zeroPaidAmountRequired,
      index: 1,
    });
    expect(
      validatePaymentItems(
        [item({ status: "parcial", paidAmount: "R$ 100,00" })],
        "create",
      ),
    ).toEqual({
      message:
        paymentValidationMessages.partialPaidAmountMustBeLowerThanPlanned,
      index: 0,
    });
  });

  it("needs the payment date only when editing", () => {
    const noDate = [item({ paymentDate: "" })];
    expect(validatePaymentItems(noDate, "create")).toBeNull();
    expect(validatePaymentItems(noDate, "edit")?.message).toBe(
      paymentValidationMessages.paymentDateRequired,
    );
  });
});
