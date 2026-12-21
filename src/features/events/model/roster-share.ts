import type { Event, EventRosterEntry } from "@/api/events/schema";
import { formatEventDayLong } from "./formatters";
import type { EventRosterLine } from "./roster";

/** A listed person the list can be sent to. */
export type RosterShareContact = {
  idEmployees: string;
  name: string;
  phone?: string;
  email?: string;
  roles: string[];
};

type ShareEvent = Pick<
  Event,
  | "eventNumber"
  | "customerName"
  | "leadName"
  | "eventDates"
  | "eventArrivalTimes"
  | "eventDepartureTimes"
  | "eventLocationPerDay"
>;

function dayTitle(event: ShareEvent, dayIndex: number): string {
  const date = event.eventDates?.[dayIndex];
  if (!date) return `Dia ${dayIndex + 1}`;
  const long = formatEventDayLong(date);
  return long.charAt(0).toUpperCase() + long.slice(1);
}

function activeEntries(entries: EventRosterEntry[]): EventRosterEntry[] {
  return entries.filter((entry) => entry.status !== "declined");
}

function lineLabel(
  entry: EventRosterEntry,
  lineById: Map<string, EventRosterLine>,
): string {
  return (
    lineById.get(entry.idBudgetItems)?.label ||
    entry.positionName ||
    entry.budgetItemDescription ||
    "Equipe"
  );
}

function personSuffix(entry: EventRosterEntry): string {
  const parts = [
    entry.isReserve ? "reserva" : "",
    entry.status === "confirmed" ? "" : "a confirmar",
  ].filter(Boolean);
  return parts.length ? ` (${parts.join(", ")})` : "";
}

/** The WhatsApp message with the event and the team, for a group or anyone. */
export function buildRosterShareText(
  event: ShareEvent,
  lines: EventRosterLine[],
  entries: EventRosterEntry[],
): string {
  const lineById = new Map(lines.map((line) => [line.idBudgetItems, line]));
  const order = new Map(
    lines.map((line, index) => [line.idBudgetItems, index]),
  );
  const listed = activeEntries(entries);
  const days = [...new Set(listed.map((entry) => entry.eventDateIndex))].sort(
    (left, right) => left - right,
  );
  const customer = event.customerName || event.leadName;

  const out: string[] = [
    `*Equipe do evento${event.eventNumber ? ` ${event.eventNumber}` : ""}*`,
  ];
  if (customer) out.push(`Cliente: ${customer}`);

  for (const dayIndex of days) {
    const arrival = event.eventArrivalTimes?.[dayIndex];
    const departure = event.eventDepartureTimes?.[dayIndex];
    const location = event.eventLocationPerDay?.[dayIndex];
    out.push("", `📅 *${dayTitle(event, dayIndex)}*`);
    if (arrival) {
      out.push(`🕒 ${departure ? `${arrival} às ${departure}` : arrival}`);
    }
    if (location) out.push(`📍 ${location}`);

    const ofDay = listed
      .filter((entry) => entry.eventDateIndex === dayIndex)
      .sort(
        (left, right) =>
          (order.get(left.idBudgetItems) ?? 99) -
            (order.get(right.idBudgetItems) ?? 99) ||
          Number(left.isReserve) - Number(right.isReserve),
      );
    let current = "";
    for (const entry of ofDay) {
      const label = lineLabel(entry, lineById);
      if (label !== current) {
        out.push(`*${label}*`);
        current = label;
      }
      out.push(
        `• ${entry.employeeName || "Colaborador"}${personSuffix(entry)}`,
      );
    }
  }

  return out.join("\n");
}

/** The listed people, once each, with where they are listed. */
export function rosterShareContacts(
  event: ShareEvent,
  lines: EventRosterLine[],
  entries: EventRosterEntry[],
): RosterShareContact[] {
  const lineById = new Map(lines.map((line) => [line.idBudgetItems, line]));
  const byEmployee = new Map<string, RosterShareContact>();

  for (const entry of activeEntries(entries)) {
    const contact = byEmployee.get(entry.idEmployees) ?? {
      idEmployees: entry.idEmployees,
      name: entry.employeeName || "Colaborador",
      phone: entry.employeePhone || undefined,
      email: entry.employeeEmail || undefined,
      roles: [],
    };
    contact.roles.push(
      `${lineLabel(entry, lineById)}${entry.isReserve ? " (reserva)" : ""} — ${dayTitle(event, entry.eventDateIndex)}`,
    );
    byEmployee.set(entry.idEmployees, contact);
  }

  return [...byEmployee.values()].sort((left, right) =>
    left.name.localeCompare(right.name, "pt-BR"),
  );
}

/** The general text opened by a greeting and where the person is listed. */
export function buildPersonalShareText(
  contact: RosterShareContact,
  general: string,
): string {
  const firstName = contact.name.split(" ")[0];
  return [
    `Olá, ${firstName}! Você está na lista como:`,
    ...contact.roles.map((role) => `• ${role}`),
    "",
    general,
  ].join("\n");
}

/**
 * wa.me link: with a Brazilian phone it opens that chat, without one it lets
 * the user pick a contact or group.
 */
export function toWhatsAppUrl(text: string, phone?: string): string {
  const query = `?text=${encodeURIComponent(text)}`;
  const digits = (phone ?? "").replace(/\D/g, "");
  if (digits.length < 10) return `https://wa.me/${query}`;
  const withCountry =
    digits.startsWith("55") && digits.length > 11 ? digits : `55${digits}`;
  return `https://wa.me/${withCountry}${query}`;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** How many other addresses one send takes. */
export const MAX_EXTRA_EMAILS = 10;

export type AddEmailResult =
  | { emails: string[] }
  | { error: "invalid" | "duplicate" | "limit" };

/** Adds one typed address to the list, or says why it cannot. */
export function addExtraEmail(emails: string[], raw: string): AddEmailResult {
  const email = raw.trim();
  if (!EMAIL_PATTERN.test(email)) return { error: "invalid" };
  if (emails.some((item) => item.toLowerCase() === email.toLowerCase())) {
    return { error: "duplicate" };
  }
  if (emails.length >= MAX_EXTRA_EMAILS) return { error: "limit" };
  return { emails: [...emails, email] };
}
