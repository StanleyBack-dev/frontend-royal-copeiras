import { memo, useMemo, useState } from "react";
import { Share2 } from "lucide-react";
import SectionCard from "@/components/organisms/SectionCard";
import Button from "@/components/atoms/Button";
import { Badge, Notice, Spinner } from "@/design-system";
import type { Employee } from "@/api/employees/schema";
import type { EventRosterState } from "../../hooks/useEventRoster";
import { eventUiCopy } from "../../model/messages";
import { formatEventDayLabel } from "../../model/formatters";
import {
  countCoveredSlots,
  findOrphanEntries,
  groupRosterLinesByDay,
  isRosterLocked,
  type EventRosterLine,
} from "../../model/roster";
import EventRosterLineCard from "./EventRosterLineCard";
import EventRosterEntryRow from "./EventRosterEntryRow";
import EventRosterApplyBar from "./EventRosterApplyBar";
import EventRosterShareDialog from "./EventRosterShareDialog";
import type { Event } from "@/api/events/schema";
import { countApplicableHolders } from "../../model/roster-apply";

const copy = eventUiCopy.detail.roster;

interface EventRosterSectionProps {
  /** Loaded by the page, so the tab bar can show the progress too. */
  roster: EventRosterState;
  event: Event;
  lines: EventRosterLine[];
  employees: Employee[];
  loadingEmployees: boolean;
  /** The event days; with more than one, each day gets a title. */
  eventDates?: string[] | null;
  /** Set while applying must wait (e.g. unsaved team changes). */
  applyBlockedReason?: string;
  onApply: () => void;
}

// Pre-event list: who is expected to work each position, per day, before the
// paid slots of the team section are filled.
function EventRosterSection({
  roster,
  event,
  lines,
  employees,
  loadingEmployees,
  eventDates,
  applyBlockedReason,
  onApply,
}: EventRosterSectionProps) {
  const multiDay = (eventDates?.length ?? 0) > 1;
  const days = useMemo(() => groupRosterLinesByDay(lines), [lines]);
  const employeeGenderById = useMemo(
    () =>
      new Map(
        employees.map((employee) => [employee.idEmployees, employee.gender]),
      ),
    [employees],
  );
  const orphans = findOrphanEntries(lines, roster.entries);
  const locked = isRosterLocked(event.status);
  const [sharing, setSharing] = useState(false);
  const canShare =
    event.status !== "canceled" &&
    roster.entries.some((entry) => entry.status !== "declined");
  const totalSlots = lines.reduce((sum, line) => sum + line.slots, 0);
  const covered = countCoveredSlots(lines, roster.entries);

  function renderBody() {
    if (roster.loading || loadingEmployees) {
      return (
        <div className="grid h-16 place-items-center text-brand">
          <Spinner />
        </div>
      );
    }

    if (roster.loadError) {
      return (
        <Notice tone="danger" title={copy.loadError}>
          <p>{roster.loadError}</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-3"
            onClick={roster.reload}
          >
            {copy.retry}
          </Button>
        </Notice>
      );
    }

    if (lines.length === 0 && orphans.length === 0) {
      return <p className="text-sm text-muted">{copy.noLines}</p>;
    }

    return (
      <div className="flex flex-col gap-6">
        <Button
          type="button"
          variant="outline"
          onClick={() => setSharing(true)}
          disabled={!canShare}
          title={canShare ? undefined : copy.share.empty}
        >
          <Share2 aria-hidden size={16} />
          {copy.share.button}
        </Button>
        {locked ? (
          <Notice tone="warning">{copy.locked}</Notice>
        ) : (
          <EventRosterApplyBar
            holders={countApplicableHolders(roster.entries)}
            applying={roster.applying}
            blockedReason={applyBlockedReason}
            onApply={onApply}
          />
        )}
        {days.map((day) => (
          <div key={day.dayIndex}>
            {multiDay ? (
              <div className="mb-3 flex items-center gap-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-brand-ink">
                  {formatEventDayLabel(eventDates, day.dayIndex)}
                </p>
                <div className="h-px flex-1 bg-surface-sunken" />
              </div>
            ) : null}
            <div className="flex flex-col gap-3">
              {day.lines.map((line) => (
                <EventRosterLineCard
                  key={line.idBudgetItems}
                  line={line}
                  allEntries={roster.entries}
                  sameDayLines={day.lines}
                  employees={employees}
                  employeeGenderById={employeeGenderById}
                  adding={roster.adding}
                  busyEntryIds={roster.busyEntryIds}
                  disabled={locked}
                  onAdd={roster.addEntry}
                  onUpdate={roster.updateEntry}
                  onRemove={roster.removeEntry}
                />
              ))}
            </div>
          </div>
        ))}

        {orphans.length > 0 ? (
          <Notice tone="warning" title={copy.orphanTitle}>
            <p>{copy.orphanDescription}</p>
            <ul className="mt-3 flex flex-col gap-2">
              {orphans.map((entry) => (
                <EventRosterEntryRow
                  key={entry.idEventRosterEntries}
                  entry={entry}
                  moveTargets={[]}
                  busy={roster.busyEntryIds.has(entry.idEventRosterEntries)}
                  disabled={locked}
                  onUpdate={roster.updateEntry}
                  onRemove={roster.removeEntry}
                />
              ))}
            </ul>
          </Notice>
        ) : null}
      </div>
    );
  }

  return (
    <SectionCard
      title={copy.title}
      description={copy.description}
      action={
        totalSlots > 0 && !roster.loadError ? (
          <Badge tone={covered >= totalSlots ? "success" : "warning"}>
            {copy.progress
              .replace("{done}", String(covered))
              .replace("{total}", String(totalSlots))}
          </Badge>
        ) : null
      }
    >
      {renderBody()}
      {sharing ? (
        <EventRosterShareDialog
          open
          onClose={() => setSharing(false)}
          event={event}
          lines={lines}
          entries={roster.entries}
          sendingEmail={roster.sendingEmail}
          onSendEmail={roster.sendEmail}
        />
      ) : null}
    </SectionCard>
  );
}

export default memo(EventRosterSection);
