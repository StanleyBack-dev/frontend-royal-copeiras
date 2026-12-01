import type { EventStatus } from "../../../api/events/schema";
import type { Tone } from "../../../design-system";

export const EVENT_STATUS_LABELS: Record<EventStatus, string> = {
  scheduled: "Agendado",
  in_progress: "Em andamento",
  completed: "Concluído",
  canceled: "Cancelado",
};

export const EVENT_STATUS_TONES: Record<EventStatus, Tone> = {
  scheduled: "info",
  in_progress: "warning",
  completed: "success",
  canceled: "neutral",
};

export const ALL_EVENT_STATUSES: EventStatus[] = [
  "scheduled",
  "in_progress",
  "completed",
  "canceled",
];

const EVENT_STATUS_ALIASES: Record<string, EventStatus> = {
  scheduled: "scheduled",
  scheduling: "scheduled",
  in_progress: "in_progress",
  inprogress: "in_progress",
  completed: "completed",
  canceled: "canceled",
  cancelled: "canceled",
};

export function normalizeEventStatus(status: string): EventStatus | undefined {
  const normalized = status.trim().toLowerCase();
  return EVENT_STATUS_ALIASES[normalized];
}

export function getEventStatusLabel(status: string): string {
  const normalizedStatus = normalizeEventStatus(status);
  if (!normalizedStatus) return status;
  return EVENT_STATUS_LABELS[normalizedStatus];
}

export function getEventStatusTone(status: string): Tone {
  const normalizedStatus = normalizeEventStatus(status);
  return normalizedStatus ? EVENT_STATUS_TONES[normalizedStatus] : "neutral";
}
