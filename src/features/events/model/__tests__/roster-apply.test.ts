import { describe, expect, it } from "vitest";
import type { EventRosterEntry } from "@/api/events/schema";
import {
  countApplicableHolders,
  describeRosterApplication,
} from "../roster-apply";

function entry(overrides: Partial<EventRosterEntry>): EventRosterEntry {
  return {
    idEventRosterEntries: "e",
    idEvents: "event",
    idBudgetItems: "line",
    idEmployees: "employee",
    eventDateIndex: 0,
    status: "confirmed",
    isReserve: false,
    ...overrides,
  } as EventRosterEntry;
}

describe("countApplicableHolders", () => {
  it("counts only confirmed holders", () => {
    expect(
      countApplicableHolders([
        entry({}),
        entry({ isReserve: true }),
        entry({ status: "invited" }),
        entry({ status: "declined" }),
        entry({}),
      ]),
    ).toBe(2);
  });
});

describe("describeRosterApplication", () => {
  const base = {
    idEvents: "event",
    filledSlots: 0,
    alreadyInSlots: 0,
    withoutSlot: 0,
    skippedInactive: 0,
    openSlots: 0,
  };

  it("says how many slots were filled", () => {
    expect(describeRosterApplication({ ...base, filledSlots: 1 })).toBe(
      "1 vaga preenchida",
    );
  });

  it("lists only the counts that happened", () => {
    expect(
      describeRosterApplication({
        ...base,
        filledSlots: 2,
        withoutSlot: 1,
        openSlots: 3,
      }),
    ).toBe("2 vagas preenchidas · 1 sem vaga livre · 3 vaga(s) ainda vazia(s)");
  });
});
