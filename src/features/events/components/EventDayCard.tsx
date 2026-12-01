import type { ReactNode } from "react";
import { CalendarDays, Clock, MapPin, Timer, Users } from "lucide-react";

interface EventDayCardProps {
  title: string;
  subtitle?: string;
  location?: string;
  arrival?: string;
  departure?: string;
  guests?: number;
  durationHours?: number;
}

function DayDetail({
  icon,
  className,
  children,
}: {
  icon: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <li className={className}>
      <span className="flex items-start gap-2">
        <span aria-hidden className="mt-0.5 shrink-0 text-brand-ink">
          {icon}
        </span>
        <span className="min-w-0 break-words">{children}</span>
      </span>
    </li>
  );
}

/** One day of an event: when, where and for how many people. */
export default function EventDayCard({
  title,
  subtitle,
  location,
  arrival,
  departure,
  guests,
  durationHours,
}: EventDayCardProps) {
  return (
    <div className="rounded-lg border border-border bg-surface-muted p-4">
      <div className="flex items-start gap-2">
        <CalendarDays
          aria-hidden
          className="mt-0.5 size-4 shrink-0 text-brand-ink"
        />
        <div className="min-w-0">
          <p className="text-sm font-semibold text-fg first-letter:uppercase">
            {title}
          </p>
          {subtitle ? (
            <p className="text-xs text-muted first-letter:uppercase">
              {subtitle}
            </p>
          ) : null}
        </div>
      </div>
      <ul className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-sm text-fg">
        <DayDetail icon={<Clock size={14} />}>
          {arrival || "-"} às {departure || "-"}
        </DayDetail>
        <DayDetail icon={<Timer size={14} />}>
          {durationHours ? `${durationHours}h` : "-"}
        </DayDetail>
        <DayDetail icon={<Users size={14} />}>
          {guests ?? "-"} convidados
        </DayDetail>
        <DayDetail icon={<MapPin size={14} />} className="col-span-2">
          {location || "-"}
        </DayDetail>
      </ul>
    </div>
  );
}
