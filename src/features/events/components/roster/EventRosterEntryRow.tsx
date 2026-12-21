import { memo, useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import Input from "@/components/atoms/Input";
import Select from "@/components/atoms/Select";
import ConfirmDialog from "@/components/molecules/ConfirmDialog";
import { Badge, ContactLink, Spinner, cn } from "@/design-system";
import {
  eventRosterStatusOptions,
  type EventRosterEntry,
  type EventRosterStatus,
  type UpdateEventRosterEntryPayload,
} from "@/api/events/schema";
import { eventUiCopy } from "../../model/messages";
import { rosterStatusMeta, type EventRosterLine } from "../../model/roster";

const copy = eventUiCopy.detail.roster;

interface EventRosterEntryRowProps {
  entry: EventRosterEntry;
  /** Other lines of the same day the person can move to. */
  moveTargets: EventRosterLine[];
  /** Missing for an entry whose line has no active slots any more. */
  currentLine?: EventRosterLine;
  /** A save of this entry is on its way: shown, but nothing is blocked. */
  busy: boolean;
  disabled: boolean;
  /** Stable callbacks (they take the entry id) so the memoised row skips re-renders. */
  onUpdate: (idEntry: string, payload: UpdateEventRosterEntryPayload) => void;
  onRemove: (idEntry: string) => void;
}

function EventRosterEntryRow({
  entry,
  moveTargets,
  currentLine,
  busy,
  disabled,
  onUpdate,
  onRemove,
}: EventRosterEntryRowProps) {
  const [notes, setNotes] = useState(entry.notes ?? "");
  const [confirmingRemove, setConfirmingRemove] = useState(false);
  // Saves are queued per entry, so the row stays usable while one runs: a
  // click right after leaving the notes field is never lost.
  const locked = disabled;
  const status = rosterStatusMeta[entry.status];
  const idEntry = entry.idEventRosterEntries;
  const idBase = `roster-${idEntry}`;
  const canMove = Boolean(currentLine) && moveTargets.length > 0;
  const update = (payload: UpdateEventRosterEntryPayload) =>
    onUpdate(idEntry, payload);

  useEffect(() => {
    setNotes(entry.notes ?? "");
  }, [entry.notes]);

  function saveNotes() {
    if (notes.trim() !== (entry.notes ?? "").trim()) {
      update({ notes });
    }
  }

  return (
    <li
      className={cn(
        "rounded-md border border-border bg-surface p-3",
        entry.status === "declined" && "opacity-70",
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <p className="break-words text-sm font-semibold text-fg">
            {entry.employeeName || "-"}
          </p>
          <Badge tone={status.tone}>{status.label}</Badge>
          {entry.isReserve ? (
            <Badge tone="neutral">{copy.reserve}</Badge>
          ) : null}
          {busy ? <Spinner /> : null}
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => update({ isReserve: !entry.isReserve })}
            disabled={locked}
            className="min-h-9 rounded-md px-2 text-xs font-semibold text-brand-ink transition-colors hover:bg-brand-soft disabled:opacity-50"
          >
            {entry.isReserve ? copy.makeHolder : copy.makeReserve}
          </button>
          <button
            type="button"
            onClick={() => setConfirmingRemove(true)}
            disabled={locked}
            aria-label={copy.remove}
            title={copy.remove}
            className="grid size-9 place-items-center rounded-full text-danger transition-colors hover:bg-danger-soft disabled:opacity-50"
          >
            <Trash2 aria-hidden size={16} />
          </button>
        </div>
      </div>

      {entry.employeePhone ? (
        <div className="mt-1 text-xs">
          <ContactLink type="phone" value={entry.employeePhone} />
        </div>
      ) : null}

      <div
        className={cn(
          "mt-3 grid grid-cols-1 gap-3",
          canMove ? "sm:grid-cols-3" : "sm:grid-cols-2",
        )}
      >
        <Select
          id={`${idBase}-status`}
          label={copy.statusLabel}
          value={entry.status}
          onChange={(e) =>
            update({ status: e.target.value as EventRosterStatus })
          }
          disabled={locked}
        >
          {eventRosterStatusOptions.map((option) => (
            <option key={option} value={option}>
              {rosterStatusMeta[option].label}
            </option>
          ))}
        </Select>

        {canMove && currentLine ? (
          <Select
            id={`${idBase}-line`}
            label={copy.moveLabel}
            value={entry.idBudgetItems}
            onChange={(e) => update({ idBudgetItems: e.target.value })}
            disabled={locked}
          >
            <option value={currentLine.idBudgetItems}>
              {currentLine.label}
            </option>
            {moveTargets.map((line) => (
              <option key={line.idBudgetItems} value={line.idBudgetItems}>
                {line.label}
              </option>
            ))}
          </Select>
        ) : null}

        <Input
          id={`${idBase}-notes`}
          label={copy.notesLabel}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          onBlur={saveNotes}
          placeholder={copy.notesPlaceholder}
          maxLength={500}
          disabled={locked}
        />
      </div>

      <ConfirmDialog
        open={confirmingRemove}
        variant="warning"
        title={copy.confirmRemoveTitle}
        description={copy.confirmRemoveDescription.replace(
          "{name}",
          entry.employeeName || copy.employee,
        )}
        confirmLabel={copy.confirmRemove}
        onCancel={() => setConfirmingRemove(false)}
        onConfirm={() => {
          setConfirmingRemove(false);
          onRemove(idEntry);
        }}
      />
    </li>
  );
}

export default memo(EventRosterEntryRow);
