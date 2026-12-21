import { memo, useMemo, useState } from "react";
import { UserPlus } from "lucide-react";
import Button from "@/components/atoms/Button";
import Checkbox from "@/components/atoms/Checkbox";
import { Badge, Combobox } from "@/design-system";
import type { Employee } from "@/api/employees/schema";
import type {
  AddEventRosterEntryPayload,
  EventRosterEntry,
  UpdateEventRosterEntryPayload,
} from "@/api/events/schema";
import { eventUiCopy } from "../../model/messages";
import {
  availableEmployeesForLine,
  countConfirmedHolders,
  moveTargetsForEntry,
  sortRosterEntries,
  type EventRosterLine,
} from "../../model/roster";
import EventRosterEntryRow from "./EventRosterEntryRow";

const copy = eventUiCopy.detail.roster;

interface EventRosterLineCardProps {
  line: EventRosterLine;
  /** Every entry of the event: the per-day rule looks across lines. */
  allEntries: EventRosterEntry[];
  /** Lines of the same day, for moving a person. */
  sameDayLines: EventRosterLine[];
  employees: Employee[];
  employeeGenderById: Map<string, string | null | undefined>;
  adding: boolean;
  busyEntryIds: Set<string>;
  disabled: boolean;
  onAdd: (payload: AddEventRosterEntryPayload) => Promise<boolean>;
  onUpdate: (idEntry: string, payload: UpdateEventRosterEntryPayload) => void;
  onRemove: (idEntry: string) => void;
}

function EventRosterLineCard({
  line,
  allEntries,
  sameDayLines,
  employees,
  employeeGenderById,
  adding,
  busyEntryIds,
  disabled,
  onAdd,
  onUpdate,
  onRemove,
}: EventRosterLineCardProps) {
  const [selectedEmployee, setSelectedEmployee] = useState<string | null>(null);
  const [asReserve, setAsReserve] = useState(false);

  const entries = useMemo(
    () =>
      sortRosterEntries(
        allEntries.filter(
          (entry) => entry.idBudgetItems === line.idBudgetItems,
        ),
      ),
    [allEntries, line.idBudgetItems],
  );
  const options = useMemo(
    () =>
      availableEmployeesForLine(employees, line, allEntries).map(
        (employee) => ({
          value: employee.idEmployees,
          label: employee.name,
          description: employee.phone ?? undefined,
        }),
      ),
    [employees, line, allEntries],
  );
  const confirmed = countConfirmedHolders(entries);
  const slotsLabel =
    line.slots === 1
      ? copy.slot
      : copy.slots.replace("{count}", String(line.slots));

  async function handleAdd() {
    if (!selectedEmployee) return;
    const added = await onAdd({
      idBudgetItems: line.idBudgetItems,
      idEmployees: selectedEmployee,
      isReserve: asReserve,
    });
    if (added) {
      setSelectedEmployee(null);
      setAsReserve(false);
    }
  }

  return (
    <div className="rounded-lg border border-border bg-surface-muted p-3.5 sm:p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 items-baseline gap-2">
          <p className="break-words text-sm font-semibold text-fg">
            {line.label}
          </p>
          <span className="whitespace-nowrap text-xs text-muted">
            {slotsLabel}
          </span>
        </div>
        <Badge tone={confirmed >= line.slots ? "success" : "warning"}>
          {copy.progress
            .replace("{done}", String(Math.min(confirmed, line.slots)))
            .replace("{total}", String(line.slots))}
        </Badge>
      </div>

      {/* Picking comes first; the people already listed follow below. */}
      {disabled ? null : (
        <div className="mb-3 grid grid-cols-1 items-end gap-3 border-b border-border pb-3 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
          <Combobox
            label={copy.employee}
            placeholder={copy.selectEmployee}
            options={options}
            value={selectedEmployee}
            onSelect={setSelectedEmployee}
            emptyText={copy.noEmployees}
            disabled={adding}
          />
          <Checkbox
            label={copy.reserve}
            checked={asReserve}
            onChange={(e) => setAsReserve(e.target.checked)}
            disabled={adding}
          />
          <Button
            type="button"
            variant="outline"
            onClick={() => void handleAdd()}
            disabled={!selectedEmployee || adding}
          >
            <UserPlus aria-hidden size={16} />
            {copy.add}
          </Button>
        </div>
      )}

      {entries.length === 0 ? (
        <p className="text-sm text-muted">{copy.empty}</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {entries.map((entry) => (
            <EventRosterEntryRow
              key={entry.idEventRosterEntries}
              entry={entry}
              currentLine={line}
              moveTargets={moveTargetsForEntry(
                entry,
                sameDayLines,
                employeeGenderById.get(entry.idEmployees),
              )}
              busy={busyEntryIds.has(entry.idEventRosterEntries)}
              disabled={disabled}
              onUpdate={onUpdate}
              onRemove={onRemove}
            />
          ))}
        </ul>
      )}
    </div>
  );
}

export default memo(EventRosterLineCard);
