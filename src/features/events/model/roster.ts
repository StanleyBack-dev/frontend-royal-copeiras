import type { Employee } from "@/api/employees/schema";
import type {
  EventAssignment,
  EventRosterEntry,
  EventRosterStatus,
} from "@/api/events/schema";
import type { Tone } from "@/design-system";
import {
  resolveLineGender,
  resolveServiceLine,
  type EventEmployeeGender,
} from "./assignments";
import { eventUiCopy } from "./messages";
import { normalizeEventStatus } from "./constants";

/** A staffing line of the event (position + day) and its planned slots. */
export type EventRosterLine = {
  idBudgetItems: string;
  eventDateIndex: number;
  label: string;
  requiredGender?: EventEmployeeGender;
  slots: number;
};

/** The lines of one event day, in the order the budget lists them. */
export type EventRosterDay = {
  dayIndex: number;
  lines: EventRosterLine[];
};

const rosterCopy = eventUiCopy.detail.roster;

export const rosterStatusMeta: Record<
  EventRosterStatus,
  { label: string; tone: Tone }
> = {
  invited: { label: rosterCopy.status.invited, tone: "info" },
  confirmed: { label: rosterCopy.status.confirmed, tone: "success" },
  declined: { label: rosterCopy.status.declined, tone: "danger" },
};

/**
 * The event's staffing lines, read from its active allocation slots: every
 * slot belongs to one line, so the slot count is what the line asks for.
 * Two lines with the same title on one day get their description appended,
 * so they can be told apart.
 */
export function buildRosterLines(
  assignments: EventAssignment[],
): EventRosterLine[] {
  const lines = new Map<string, EventRosterLine & { description: string }>();

  for (const assignment of assignments) {
    if (!assignment.isActive || !assignment.idBudgetItems) continue;

    const current = lines.get(assignment.idBudgetItems);
    if (current) {
      current.slots += 1;
      continue;
    }

    const description = assignment.budgetItemDescription ?? "";
    const { label } = resolveServiceLine(description);
    lines.set(assignment.idBudgetItems, {
      idBudgetItems: assignment.idBudgetItems,
      eventDateIndex: assignment.eventDateIndex ?? 0,
      label: label || description || rosterCopy.service,
      description,
      requiredGender: resolveLineGender(assignment),
      slots: 1,
    });
  }

  const all = [...lines.values()];
  return all.map(({ description, ...line }) => {
    const repeated = all.some(
      (other) =>
        other.idBudgetItems !== line.idBudgetItems &&
        other.eventDateIndex === line.eventDateIndex &&
        other.label === line.label,
    );
    return repeated && description && description !== line.label
      ? { ...line, label: `${line.label} · ${description}` }
      : line;
  });
}

/**
 * Days that have lines, from the lines themselves: a line whose day falls
 * outside the event dates still shows up instead of vanishing.
 */
export function groupRosterLinesByDay(
  lines: EventRosterLine[],
): EventRosterDay[] {
  const days = new Map<number, EventRosterLine[]>();
  for (const line of lines) {
    const day = days.get(line.eventDateIndex) ?? [];
    day.push(line);
    days.set(line.eventDateIndex, day);
  }

  return [...days.entries()]
    .sort(([left], [right]) => left - right)
    .map(([dayIndex, dayLines]) => ({ dayIndex, lines: dayLines }));
}

/** Holders first, then reserves; inside each group, in the order added. */
export function sortRosterEntries(
  entries: EventRosterEntry[],
): EventRosterEntry[] {
  return [...entries].sort(
    (left, right) =>
      Number(left.isReserve) - Number(right.isReserve) ||
      left.createdAt.localeCompare(right.createdAt),
  );
}

/** Confirmed holders: the people who will fill the paid slots. */
export function countConfirmedHolders(entries: EventRosterEntry[]): number {
  return entries.filter(
    (entry) => entry.status === "confirmed" && !entry.isReserve,
  ).length;
}

/**
 * Slots covered by confirmed holders, line by line: extra people on one line
 * never make up for a missing one on another.
 */
export function countCoveredSlots(
  lines: EventRosterLine[],
  entries: EventRosterEntry[],
): number {
  return lines.reduce((sum, line) => {
    const confirmed = countConfirmedHolders(
      entries.filter((entry) => entry.idBudgetItems === line.idBudgetItems),
    );
    return sum + Math.min(confirmed, line.slots);
  }, 0);
}

/**
 * Entries whose line is no longer an active staffing line of the event (its
 * slots were turned off): they still hold the person's day, so they are
 * shown apart to be removed.
 */
export function findOrphanEntries(
  lines: EventRosterLine[],
  entries: EventRosterEntry[],
): EventRosterEntry[] {
  const known = new Set(lines.map((line) => line.idBudgetItems));
  return entries.filter((entry) => !known.has(entry.idBudgetItems));
}

/**
 * Employees that can still join a line: active, of the gender the line asks
 * for, and not on the roster of that day yet (one entry per person per day).
 */
export function availableEmployeesForLine(
  employees: Employee[],
  line: EventRosterLine,
  entries: EventRosterEntry[],
): Employee[] {
  const onTheDay = new Set(
    entries
      .filter((entry) => entry.eventDateIndex === line.eventDateIndex)
      .map((entry) => entry.idEmployees),
  );

  return employees.filter(
    (employee) =>
      employee.isActive &&
      !onTheDay.has(employee.idEmployees) &&
      (!line.requiredGender || employee.gender === line.requiredGender),
  );
}

/**
 * Lines of the same day a person can move to: the gender asked by the target
 * line must match the person's own (unknown person: only neutral lines).
 */
export function moveTargetsForEntry(
  entry: EventRosterEntry,
  sameDayLines: EventRosterLine[],
  employeeGender: string | null | undefined,
): EventRosterLine[] {
  return sameDayLines.filter(
    (line) =>
      line.idBudgetItems !== entry.idBudgetItems &&
      (!line.requiredGender || line.requiredGender === employeeGender),
  );
}

/** Completed and canceled events keep their roster as it is. */
export function isRosterLocked(eventStatus: string): boolean {
  const status = normalizeEventStatus(eventStatus);
  return status === "completed" || status === "canceled";
}
