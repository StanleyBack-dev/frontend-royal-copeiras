import type { EventAssignment } from "@/api/events/schema";
import {
  getBudgetServiceDisplayLabel,
  inferBudgetServiceType,
  inferServiceGenderFromDescription,
  type BudgetServiceType,
} from "@/features/budgets/model/service-items";
import { eventUiCopy } from "./messages";

export type EventEmployeeGender = "MALE" | "FEMALE";

/**
 * Title of a staffing line ("Copeira") and the employee gender its service
 * requires, read from the line's description. `label` is empty when the
 * description names no known service.
 */
export function resolveServiceLine(description?: string | null): {
  label: string;
  requiredGender?: EventEmployeeGender;
} {
  const text = description ?? "";
  const serviceType = text ? inferBudgetServiceType(text) : "";

  if (!serviceType) {
    return { label: "" };
  }

  const gender = inferServiceGenderFromDescription(
    text,
    serviceType as BudgetServiceType,
  );

  return {
    label: getBudgetServiceDisplayLabel(
      serviceType as BudgetServiceType,
      1,
      gender,
    ),
    requiredGender:
      gender === "Feminino"
        ? "FEMALE"
        : gender === "Masculino"
          ? "MALE"
          : undefined,
  };
}

/**
 * Slot title ("Copeira 2") and the employee gender its service requires. The
 * gender sent by the backend wins; the description is only read for data
 * served before the backend sent it.
 */
export function resolveAssignmentSlot(assignment: EventAssignment): {
  label: string;
  requiredGender?: EventEmployeeGender;
} {
  const { label, requiredGender } = resolveServiceLine(
    assignment.budgetItemDescription,
  );

  return {
    label: `${label || eventUiCopy.detail.assignment.service} ${assignment.allocationIndex}`,
    requiredGender: resolveSlotGender(assignment, requiredGender),
  };
}

function resolveSlotGender(
  assignment: EventAssignment,
  fromDescription?: EventEmployeeGender,
): EventEmployeeGender | undefined {
  if (assignment.requiredGender !== undefined) {
    return assignment.requiredGender ?? undefined;
  }
  return fromDescription;
}

/** The gender a line asks for, read from any of its slots. */
export function resolveLineGender(
  assignment: EventAssignment,
): EventEmployeeGender | undefined {
  return resolveSlotGender(
    assignment,
    resolveServiceLine(assignment.budgetItemDescription).requiredGender,
  );
}
