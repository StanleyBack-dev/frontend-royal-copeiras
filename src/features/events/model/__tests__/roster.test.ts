import { describe, expect, it } from "vitest";
import type { Employee } from "@/api/employees/schema";
import type { EventAssignment, EventRosterEntry } from "@/api/events/schema";
import {
  availableEmployeesForLine,
  buildRosterLines,
  countConfirmedHolders,
  countCoveredSlots,
  findOrphanEntries,
  groupRosterLinesByDay,
  isRosterLocked,
  moveTargetsForEntry,
  sortRosterEntries,
  type EventRosterLine,
} from "../roster";

function slot(overrides: Partial<EventAssignment> = {}): EventAssignment {
  return {
    idEventAssignments: `slot-${Math.random()}`,
    idBudgetItems: "item-copeira",
    allocationIndex: 1,
    employeePayment: 0,
    overtimeHourlyPayment: 30,
    isActive: true,
    budgetItemDescription: "Copeira",
    eventDateIndex: 0,
    requiredGender: "FEMALE",
    createdAt: "2026-12-21T10:00:00",
    updatedAt: "2026-12-21T10:00:00",
    ...overrides,
  };
}

function entry(overrides: Partial<EventRosterEntry> = {}): EventRosterEntry {
  return {
    idEventRosterEntries: `entry-${Math.random()}`,
    idEvents: "event-1",
    idBudgetItems: "item-copeira",
    idEmployees: "employee-1",
    eventDateIndex: 0,
    status: "invited",
    isReserve: false,
    createdAt: "2026-12-21T10:00:00",
    updatedAt: "2026-12-21T10:00:00",
    ...overrides,
  };
}

function employee(overrides: Partial<Employee> = {}): Employee {
  return {
    idEmployees: "employee-1",
    name: "Maria",
    isActive: true,
    gender: "FEMALE",
    ...overrides,
  } as Employee;
}

const copeira: EventRosterLine = {
  idBudgetItems: "item-copeira",
  eventDateIndex: 0,
  label: "Copeira",
  requiredGender: "FEMALE",
  slots: 2,
};

describe("buildRosterLines", () => {
  it("counts the active slots of each line and keeps the backend gender", () => {
    const lines = buildRosterLines([
      slot(),
      slot({ allocationIndex: 2 }),
      slot({ isActive: false, allocationIndex: 3 }),
      slot({
        idBudgetItems: "item-aux",
        budgetItemDescription: "Auxiliar",
        requiredGender: "MALE",
      }),
    ]);

    expect(lines).toEqual([
      expect.objectContaining({
        idBudgetItems: "item-copeira",
        slots: 2,
        requiredGender: "FEMALE",
      }),
      expect.objectContaining({
        idBudgetItems: "item-aux",
        slots: 1,
        requiredGender: "MALE",
      }),
    ]);
  });

  it("tells apart two lines with the same title on one day", () => {
    const lines = buildRosterLines([
      slot({ budgetItemDescription: "Copeira - manhã" }),
      slot({
        idBudgetItems: "item-copeira-2",
        budgetItemDescription: "Copeira - noite",
      }),
    ]);

    const labels = lines.map((line) => line.label);
    expect(new Set(labels).size).toBe(2);
    expect(labels[0]).toContain("manhã");
  });
});

describe("groupRosterLinesByDay", () => {
  it("builds the days from the lines, in order", () => {
    const days = groupRosterLinesByDay([
      { ...copeira, idBudgetItems: "a", eventDateIndex: 2 },
      { ...copeira, idBudgetItems: "b", eventDateIndex: 0 },
      { ...copeira, idBudgetItems: "c", eventDateIndex: 2 },
    ]);

    expect(days.map((day) => day.dayIndex)).toEqual([0, 2]);
    expect(days[1].lines.map((line) => line.idBudgetItems)).toEqual(["a", "c"]);
  });
});

describe("counts", () => {
  it("counts confirmed holders only", () => {
    expect(
      countConfirmedHolders([
        entry({ status: "confirmed" }),
        entry({ status: "confirmed", isReserve: true }),
        entry({ status: "declined" }),
      ]),
    ).toBe(1);
  });

  it("never lets extra people on one line cover another", () => {
    const aux = { ...copeira, idBudgetItems: "item-aux", slots: 1 };
    const covered = countCoveredSlots(
      [copeira, aux],
      [
        entry({ status: "confirmed", idEmployees: "a" }),
        entry({ status: "confirmed", idEmployees: "b" }),
        entry({ status: "confirmed", idEmployees: "c" }),
      ],
    );

    expect(covered).toBe(2);
  });
});

describe("sortRosterEntries", () => {
  it("puts holders before reserves, then by creation", () => {
    const sorted = sortRosterEntries([
      entry({ idEventRosterEntries: "reserve", isReserve: true }),
      entry({
        idEventRosterEntries: "late",
        createdAt: "2026-12-21T12:00:00",
      }),
      entry({ idEventRosterEntries: "early" }),
    ]);

    expect(sorted.map((item) => item.idEventRosterEntries)).toEqual([
      "early",
      "late",
      "reserve",
    ]);
  });
});

describe("availableEmployeesForLine", () => {
  it("offers active people of the line's gender not yet on that day", () => {
    const available = availableEmployeesForLine(
      [
        employee({ idEmployees: "free" }),
        employee({ idEmployees: "busy" }),
        employee({ idEmployees: "inactive", isActive: false }),
        employee({ idEmployees: "man", gender: "MALE" }),
        employee({ idEmployees: "other-day" }),
      ],
      copeira,
      [
        entry({ idEmployees: "busy", idBudgetItems: "item-aux" }),
        entry({ idEmployees: "other-day", eventDateIndex: 1 }),
      ],
    );

    expect(available.map((item) => item.idEmployees)).toEqual([
      "free",
      "other-day",
    ]);
  });

  it("offers everyone active on a neutral line", () => {
    const available = availableEmployeesForLine(
      [employee(), employee({ idEmployees: "man", gender: "MALE" })],
      { ...copeira, requiredGender: undefined },
      [],
    );

    expect(available).toHaveLength(2);
  });
});

describe("moveTargetsForEntry", () => {
  const neutral = { ...copeira, idBudgetItems: "neutral" };
  const lines: EventRosterLine[] = [
    copeira,
    { ...neutral, requiredGender: undefined },
    { ...copeira, idBudgetItems: "garcom", requiredGender: "MALE" },
  ];

  it("follows the person's gender, not the current line's", () => {
    const targets = moveTargetsForEntry(
      entry({ idBudgetItems: "neutral" }),
      lines,
      "MALE",
    );

    expect(targets.map((line) => line.idBudgetItems)).toEqual(["garcom"]);
  });

  it("offers only neutral lines when the person is unknown", () => {
    const targets = moveTargetsForEntry(entry(), lines, undefined);

    expect(targets.map((line) => line.idBudgetItems)).toEqual(["neutral"]);
  });
});

describe("findOrphanEntries", () => {
  it("finds entries whose line has no active slots", () => {
    const orphans = findOrphanEntries(
      [copeira],
      [entry(), entry({ idEventRosterEntries: "x", idBudgetItems: "gone" })],
    );

    expect(orphans.map((item) => item.idEventRosterEntries)).toEqual(["x"]);
  });
});

describe("isRosterLocked", () => {
  it("locks completed and canceled events only", () => {
    expect(isRosterLocked("COMPLETED")).toBe(true);
    expect(isRosterLocked("canceled")).toBe(true);
    expect(isRosterLocked("scheduled")).toBe(false);
  });
});
