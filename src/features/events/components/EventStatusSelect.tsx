import type { Event, EventStatus } from "../../../api/events/schema";
import { cn, inputClasses, Spinner } from "../../../design-system";
import {
  ALL_EVENT_STATUSES,
  EVENT_STATUS_LABELS,
  normalizeEventStatus,
} from "../model/constants";

interface EventStatusSelectProps {
  event: Event;
  updating: boolean;
  onChange: (event: Event, status: EventStatus) => void;
}

/** Changes the status of an event straight from the list. */
export default function EventStatusSelect({
  event,
  updating,
  onChange,
}: EventStatusSelectProps) {
  const status = normalizeEventStatus(event.status) ?? ALL_EVENT_STATUSES[0];

  return (
    <span className="inline-flex w-full max-w-[200px] items-center gap-2">
      <select
        aria-label="Status do evento"
        value={status}
        disabled={updating}
        onChange={(change) => {
          const next = change.target.value as EventStatus;
          if (next !== status) onChange(event, next);
        }}
        className={cn(inputClasses, "!rounded-full font-semibold sm:!h-9")}
      >
        {ALL_EVENT_STATUSES.map((option) => (
          <option key={option} value={option}>
            {EVENT_STATUS_LABELS[option]}
          </option>
        ))}
      </select>
      {updating ? <Spinner size="sm" label="Atualizando" /> : null}
    </span>
  );
}
