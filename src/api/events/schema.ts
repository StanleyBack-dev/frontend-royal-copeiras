import { z } from "zod";

export const eventStatusOptions = [
  "scheduled",
  "in_progress",
  "completed",
  "canceled",
] as const;

export type EventStatus = (typeof eventStatusOptions)[number];

export const EventAssignmentSchema = z.object({
  idEventAssignments: z.string(),
  idBudgetItems: z.string().nullable().optional(),
  idEmployees: z.string().nullable().optional(),
  allocationIndex: z.number(),
  employeePayment: z.number(),
  overtimeHourlyPayment: z.number(),
  isActive: z.boolean(),
  budgetItemDescription: z.string().nullable().optional(),
  budgetItemQuantity: z.number().nullable().optional(),
  eventDateIndex: z.number().int().min(0).optional().default(0),
  /** Gender the slot's line asks for, as the backend enforces it. */
  requiredGender: z.enum(["MALE", "FEMALE"]).nullable().optional(),
  employeeName: z.string().nullable().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const EventServiceBreakdownSchema = z.object({
  idBudgetItems: z.string(),
  serviceDescription: z.string(),
  quantity: z.number(),
  unitPrice: z.number(),
  totalPrice: z.number(),
  sortOrder: z.number(),
  eventDateIndex: z.number().int().min(0).optional().default(0),
});

export const eventExtraExpenseCategoryOptions = [
  "FOOD",
  "TRANSPORT",
  "FUEL",
  "PARKING",
  "TOLL",
  "SUPPLIES",
  "OTHER",
] as const;

export type EventExtraExpenseCategory =
  (typeof eventExtraExpenseCategoryOptions)[number];

export const EventExtraExpenseSchema = z.object({
  category: z.enum(eventExtraExpenseCategoryOptions),
  amount: z.number(),
});

export const EventSchema = z.object({
  idEvents: z.string(),
  eventNumber: z.string().nullable().optional(),
  idContracts: z.string(),
  idBudgets: z.string(),
  idLeads: z.string().nullable().optional(),
  idCustomers: z.string().nullable().optional(),
  status: z.string(),
  notes: z.string().nullable().optional(),
  contractNumber: z.string().nullable().optional(),
  budgetNumber: z.string().nullable().optional(),
  customerName: z.string().nullable().optional(),
  leadName: z.string().nullable().optional(),
  eventDates: z.array(z.string()).nullable().optional(),
  eventLocation: z.string().nullable().optional(),
  eventArrivalTimes: z.array(z.string()).optional().default([]),
  eventDepartureTimes: z.array(z.string()).optional().default([]),
  eventLocationPerDay: z.array(z.string()).optional().default([]),
  guestCountPerDay: z.array(z.number()).optional().default([]),
  durationHoursPerDay: z.array(z.number()).optional().default([]),
  displacementFee: z.number().optional().default(0),
  discountTotal: z.number().optional().default(0),
  overtimeMinutes: z.number().int().min(0).optional().default(0),
  overtimeHourlyRate: z.number(),
  overtimeAmount: z.number().optional().default(0),
  overtimeCost: z.number().optional().default(0),
  extraExpenses: z.array(EventExtraExpenseSchema).optional().default([]),
  extraExpensesTotal: z.number().optional().default(0),
  serviceBreakdown: z.array(EventServiceBreakdownSchema).optional().default([]),
  totalRevenue: z.number(),
  totalCost: z.number(),
  companyReceivable: z.number(),
  createdAt: z.string(),
  updatedAt: z.string(),
  assignments: z.array(EventAssignmentSchema).optional().default([]),
});

export const UpdateEventAssignmentPayloadSchema = z.object({
  idEmployees: z.string().min(1),
  employeePayment: z.number(),
  overtimeHourlyPayment: z.number().min(0).optional(),
});

export const UpdateEventPayloadSchema = z.object({
  overtimeMinutes: z.number().int().min(0).optional(),
  overtimeHourlyRate: z.number().min(0).optional(),
  extraExpenses: z.array(EventExtraExpenseSchema).optional(),
  status: z.enum(eventStatusOptions).optional(),
});

export type Event = z.infer<typeof EventSchema>;
export type EventAssignment = z.infer<typeof EventAssignmentSchema>;
export type EventExtraExpense = z.infer<typeof EventExtraExpenseSchema>;
export type UpdateEventAssignmentPayload = z.infer<
  typeof UpdateEventAssignmentPayloadSchema
>;
export type UpdateEventPayload = z.infer<typeof UpdateEventPayloadSchema>;

export const eventRosterStatusOptions = [
  "invited",
  "confirmed",
  "declined",
] as const;

export type EventRosterStatus = (typeof eventRosterStatusOptions)[number];

export const EventRosterEntrySchema = z.object({
  idEventRosterEntries: z.string(),
  idEvents: z.string(),
  idBudgetItems: z.string(),
  idEmployees: z.string(),
  eventDateIndex: z.number().int().min(0).optional().default(0),
  // The backend answers with the GraphQL enum key (INVITED…).
  status: z.preprocess(
    (value) => (typeof value === "string" ? value.toLowerCase() : value),
    z.enum(eventRosterStatusOptions),
  ),
  isReserve: z.boolean(),
  notes: z.string().nullable().optional(),
  employeeName: z.string().nullable().optional(),
  employeePhone: z.string().nullable().optional(),
  employeeEmail: z.string().nullable().optional(),
  positionName: z.string().nullable().optional(),
  budgetItemDescription: z.string().nullable().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const EventRosterSchema = z.object({
  idEvents: z.string(),
  entries: z.array(EventRosterEntrySchema),
});

export const AddEventRosterEntryPayloadSchema = z.object({
  idBudgetItems: z.string().min(1),
  idEmployees: z.string().min(1),
  isReserve: z.boolean().optional(),
  notes: z.string().optional(),
});

export const UpdateEventRosterEntryPayloadSchema = z.object({
  idBudgetItems: z.string().min(1).optional(),
  status: z.enum(eventRosterStatusOptions).optional(),
  isReserve: z.boolean().optional(),
  notes: z.string().optional(),
});

export type EventRosterEntry = z.infer<typeof EventRosterEntrySchema>;
export type EventRoster = z.infer<typeof EventRosterSchema>;

export const ApplyEventRosterResultSchema = z.object({
  idEvents: z.string(),
  filledSlots: z.number(),
  alreadyInSlots: z.number(),
  withoutSlot: z.number(),
  skippedInactive: z.number(),
  openSlots: z.number(),
});

export const SendEventRosterEmailResultSchema = z.object({
  idEvents: z.string(),
  sentCount: z.number(),
  employeesWithoutEmail: z.array(z.string()),
  failedEmails: z.array(z.string()),
});

export type SendEventRosterEmailResult = z.infer<
  typeof SendEventRosterEmailResultSchema
>;

export type SendEventRosterEmailPayload = {
  includeEmployees: boolean;
  extraEmails: string[];
};

export type ApplyEventRosterResult = z.infer<
  typeof ApplyEventRosterResultSchema
>;
export type AddEventRosterEntryPayload = z.infer<
  typeof AddEventRosterEntryPayloadSchema
>;
export type UpdateEventRosterEntryPayload = z.infer<
  typeof UpdateEventRosterEntryPayloadSchema
>;
