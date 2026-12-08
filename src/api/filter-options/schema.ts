import { z } from "zod";

/** The lists whose filters offer related records (a lead, a contract...). */
export type FilterOptionsList =
  | "budgets"
  | "contracts"
  | "events"
  | "payments"
  | "signatures";

const FilterOptionSchema = z.object({
  value: z.string(),
  label: z.string(),
  description: z.string().nullish(),
});

export const ListFilterOptionsSchema = z.object({
  leads: z.array(FilterOptionSchema),
  customers: z.array(FilterOptionSchema),
  budgets: z.array(FilterOptionSchema),
  contracts: z.array(FilterOptionSchema),
  events: z.array(FilterOptionSchema).default([]),
});

export type ListFilterOptions = z.infer<typeof ListFilterOptionsSchema>;
