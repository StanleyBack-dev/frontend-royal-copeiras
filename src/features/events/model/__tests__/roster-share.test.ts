import { describe, expect, it } from "vitest";
import type { EventRosterEntry } from "@/api/events/schema";
import {
  buildPersonalShareText,
  buildRosterShareText,
  addExtraEmail,
  rosterShareContacts,
  toWhatsAppUrl,
} from "../roster-share";
import type { EventRosterLine } from "../roster";

const event = {
  eventNumber: "EVT-2026-00034",
  customerName: "Benuá",
  leadName: null,
  eventDates: ["2027-09-05"],
  eventArrivalTimes: ["16:00"],
  eventDepartureTimes: ["23:00"],
  eventLocationPerDay: ["Espaço Nobre"],
};

const lines: EventRosterLine[] = [
  { idBudgetItems: "copeira", eventDateIndex: 0, label: "Copeira", slots: 2 },
  { idBudgetItems: "garcom", eventDateIndex: 0, label: "Garçom", slots: 1 },
];

function entry(overrides: Partial<EventRosterEntry>): EventRosterEntry {
  return {
    idEventRosterEntries: "e",
    idEvents: "event",
    idBudgetItems: "copeira",
    idEmployees: "bia",
    eventDateIndex: 0,
    status: "confirmed",
    isReserve: false,
    employeeName: "Bia Souza",
    employeePhone: "(61) 99999-0000",
    employeeEmail: "bia@example.com",
    ...overrides,
  } as EventRosterEntry;
}

const entries = [
  entry({
    idBudgetItems: "garcom",
    idEmployees: "joao",
    employeeName: "João",
    employeePhone: null,
    status: "invited",
  }),
  entry({ idEmployees: "carla", employeeName: "Carla", isReserve: true }),
  entry({}),
  entry({ idEmployees: "ana", employeeName: "Ana", status: "declined" }),
];

describe("buildRosterShareText", () => {
  it("lists the event and the team per position, without declined people", () => {
    const text = buildRosterShareText(event, lines, entries);

    expect(text).toContain("*Equipe do evento EVT-2026-00034*");
    expect(text).toContain("Cliente: Benuá");
    expect(text).toContain("🕒 16:00 às 23:00");
    expect(text).toContain("📍 Espaço Nobre");
    expect(text).not.toContain("Ana");
    const copeira = text.indexOf("*Copeira*");
    const garcom = text.indexOf("*Garçom*");
    expect(copeira).toBeGreaterThan(-1);
    expect(garcom).toBeGreaterThan(copeira);
    expect(text.indexOf("• Bia Souza")).toBeLessThan(
      text.indexOf("• Carla (reserva)"),
    );
    expect(text).toContain("• João (a confirmar)");
  });
});

describe("rosterShareContacts", () => {
  it("lists each person once with where they are listed", () => {
    const contacts = rosterShareContacts(event, lines, entries);

    expect(contacts.map((contact) => contact.name)).toEqual([
      "Bia Souza",
      "Carla",
      "João",
    ]);
    expect(contacts[1].roles[0]).toMatch(/^Copeira \(reserva\) — /);
    expect(contacts[2].phone).toBeUndefined();
  });

  it("opens the personal text with a greeting", () => {
    const [bia] = rosterShareContacts(event, lines, entries);
    const text = buildPersonalShareText(bia, "GERAL");

    expect(text.startsWith("Olá, Bia! Você está na lista como:")).toBe(true);
    expect(text.endsWith("GERAL")).toBe(true);
  });
});

describe("toWhatsAppUrl", () => {
  it("adds the country code to a Brazilian phone", () => {
    expect(toWhatsAppUrl("oi", "(61) 99999-0000")).toBe(
      "https://wa.me/5561999990000?text=oi",
    );
    expect(toWhatsAppUrl("oi", "+55 61 99999-0000")).toBe(
      "https://wa.me/5561999990000?text=oi",
    );
  });

  it("lets the user pick the chat without a phone", () => {
    expect(toWhatsAppUrl("a b")).toBe("https://wa.me/?text=a%20b");
  });
});

describe("addExtraEmail", () => {
  it("adds a valid address and refuses invalid, repeated or past the limit", () => {
    expect(addExtraEmail([], " a@x.com ")).toEqual({ emails: ["a@x.com"] });
    expect(addExtraEmail([], "nao-email")).toEqual({ error: "invalid" });
    expect(addExtraEmail(["a@x.com"], "A@x.com")).toEqual({
      error: "duplicate",
    });
    const ten = Array.from({ length: 10 }, (_, i) => `p${i}@x.com`);
    expect(addExtraEmail(ten, "novo@x.com")).toEqual({ error: "limit" });
  });
});
