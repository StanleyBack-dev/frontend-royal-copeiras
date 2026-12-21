import { describe, expect, it } from "vitest";
import type { EventAssignment } from "@/api/events/schema";
import { resolveAssignmentSlot, resolveLineGender } from "../assignments";

function slot(overrides: Partial<EventAssignment> = {}): EventAssignment {
  return {
    idEventAssignments: "slot-1",
    idBudgetItems: "item-1",
    allocationIndex: 2,
    employeePayment: 0,
    overtimeHourlyPayment: 30,
    isActive: true,
    budgetItemDescription: "Copeira",
    eventDateIndex: 0,
    createdAt: "2026-12-21T10:00:00",
    updatedAt: "2026-12-21T10:00:00",
    ...overrides,
  };
}

describe("slot gender", () => {
  it("uses the gender sent by the backend over the description", () => {
    expect(resolveLineGender(slot({ requiredGender: "MALE" }))).toBe("MALE");
    expect(resolveLineGender(slot({ requiredGender: null }))).toBeUndefined();
  });

  it("falls back to the description when the backend sent none", () => {
    expect(resolveLineGender(slot())).toBe("FEMALE");
  });

  it("numbers the slot title", () => {
    expect(resolveAssignmentSlot(slot()).label).toMatch(/ 2$/);
  });
});
