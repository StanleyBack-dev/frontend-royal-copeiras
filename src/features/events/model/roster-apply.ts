import type { ApplyEventRosterResult } from "@/api/events/schema";
import type { EventRosterEntry } from "@/api/events/schema";
import { eventUiCopy } from "./messages";

const copy = eventUiCopy.detail.roster.apply;

/** Confirmed holders: the only ones "Aplicar ao evento" puts into slots. */
export function countApplicableHolders(entries: EventRosterEntry[]): number {
  return entries.filter(
    (entry) => entry.status === "confirmed" && !entry.isReserve,
  ).length;
}

/** One line telling what applying did, for the toast. */
export function describeRosterApplication(
  result: ApplyEventRosterResult,
): string {
  const parts = [
    result.filledSlots === 1
      ? copy.filledOne
      : copy.filledMany.replace("{count}", String(result.filledSlots)),
  ];
  if (result.alreadyInSlots > 0) {
    parts.push(copy.already.replace("{count}", String(result.alreadyInSlots)));
  }
  if (result.withoutSlot > 0) {
    parts.push(copy.noSlot.replace("{count}", String(result.withoutSlot)));
  }
  if (result.skippedInactive > 0) {
    parts.push(
      copy.inactive.replace("{count}", String(result.skippedInactive)),
    );
  }
  if (result.openSlots > 0) {
    parts.push(copy.open.replace("{count}", String(result.openSlots)));
  }
  return parts.join(" · ");
}
