/** Tabs of the event detail, in display order; the first is the default. */
export const EVENT_DETAIL_TABS = [
  "resumo",
  "pre-evento",
  "equipe",
  "extras",
  "financeiro",
] as const;

export type EventDetailTab = (typeof EVENT_DETAIL_TABS)[number];

/** Reads the `aba` query value, falling back to the first tab. */
export function parseEventDetailTab(value: string | null): EventDetailTab {
  return (EVENT_DETAIL_TABS as readonly string[]).includes(value ?? "")
    ? (value as EventDetailTab)
    : EVENT_DETAIL_TABS[0];
}
