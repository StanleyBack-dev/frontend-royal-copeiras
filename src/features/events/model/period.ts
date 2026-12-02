/** Period of the event days chosen in the filters of the events list. */
export type EventPeriod =
  | ""
  | "this_month"
  | "next_week"
  | "next_month"
  | "month";

export const eventPeriodOptions: { value: EventPeriod; label: string }[] = [
  { value: "this_month", label: "Este mês" },
  { value: "next_week", label: "Semana que vem" },
  { value: "next_month", label: "Mês que vem" },
  { value: "month", label: "Escolher o mês" },
];

export interface EventDayRange {
  /** YYYY-MM-DD, inclusive. */
  from: string;
  /** YYYY-MM-DD, inclusive. */
  to: string;
}

const pad = (value: number) => String(value).padStart(2, "0");

const toIsoDay = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const monthRange = (year: number, monthIndex: number): EventDayRange => ({
  from: toIsoDay(new Date(year, monthIndex, 1)),
  // Day 0 of the next month is the last day of this one.
  to: toIsoDay(new Date(year, monthIndex + 1, 0)),
});

/**
 * The days of the period, in the local calendar. A week runs from Sunday to
 * Saturday, as in the Brazilian calendar. `month` is YYYY-MM.
 */
export function resolveEventPeriod(
  period: EventPeriod,
  month: string,
  today: Date = new Date(),
): EventDayRange | undefined {
  const year = today.getFullYear();
  const monthIndex = today.getMonth();

  switch (period) {
    case "this_month":
      return monthRange(year, monthIndex);
    case "next_month":
      return monthRange(year, monthIndex + 1);
    case "next_week": {
      const sunday = new Date(
        year,
        monthIndex,
        today.getDate() - today.getDay() + 7,
      );
      const saturday = new Date(
        sunday.getFullYear(),
        sunday.getMonth(),
        sunday.getDate() + 6,
      );
      return { from: toIsoDay(sunday), to: toIsoDay(saturday) };
    }
    case "month": {
      const match = /^(\d{4})-(\d{2})$/.exec(month);
      return match
        ? monthRange(Number(match[1]), Number(match[2]) - 1)
        : undefined;
    }
    default:
      return undefined;
  }
}
