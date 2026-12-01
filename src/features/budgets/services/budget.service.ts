import { fetchAllPages } from "@/api/shared/fetch-all-pages";
import { createBudget } from "../../../api/budgets/methods/create";
import {
  getBudgets,
  getBudgetById,
  type BudgetListQueryParams,
} from "../../../api/budgets/methods/get";
import { updateBudget } from "../../../api/budgets/methods/update";
import { fetchLeads } from "../../leads/services/lead.service";
import type { PaginationMeta } from "../../../api/shared/contracts";
import {
  BudgetSchema,
  CreateBudgetPayloadSchema,
  UpdateBudgetPayloadSchema,
  type Budget,
  type CreateBudgetPayload,
} from "../../../api/budgets/schema";
import type { Lead } from "../../../api/leads/schema";
import { budgetUiCopy } from "../model/messages";

interface SaveBudgetParams {
  formData: CreateBudgetPayload;
  editing?: Budget | null;
}

export type { BudgetListQueryParams };

export interface BudgetsCollectionResult {
  items: Budget[];
  pagination: PaginationMeta;
}

export async function fetchBudgets(
  params: BudgetListQueryParams = {},
): Promise<BudgetsCollectionResult> {
  const response = await getBudgets(params);
  const parsed = BudgetSchema.array().safeParse(response.items);

  if (!parsed.success) {
    throw new Error(budgetUiCopy.errors.invalidCollectionData);
  }

  return {
    items: parsed.data,
    pagination: {
      total: response.total,
      currentPage: response.currentPage,
      limit: response.limit,
      totalPages: response.totalPages,
      hasNextPage: response.hasNextPage,
    },
  };
}

export async function fetchBudgetById(idBudgets: string): Promise<Budget> {
  const response = await getBudgetById(idBudgets);
  const parsed = BudgetSchema.safeParse(response);

  if (!parsed.success) {
    throw new Error(budgetUiCopy.errors.invalidBudgetData);
  }

  return parsed.data;
}

export async function fetchBudgetLeadOptions(): Promise<Lead[]> {
  return fetchAllPages(fetchLeads);
}

export async function saveBudget({
  formData,
  editing,
}: SaveBudgetParams): Promise<Budget> {
  const response = editing
    ? await (() => {
        const parsedPayload = UpdateBudgetPayloadSchema.safeParse(formData);

        if (!parsedPayload.success) {
          console.error(
            "[DEBUG] UpdateBudgetPayloadSchema validation failed:",
            parsedPayload.error.flatten().fieldErrors,
          );
          throw new Error(budgetUiCopy.errors.invalidBudgetData);
        }

        return updateBudget(editing.idBudgets, parsedPayload.data);
      })()
    : await (() => {
        const parsedPayload = CreateBudgetPayloadSchema.safeParse(formData);

        if (!parsedPayload.success) {
          console.error(
            "[DEBUG] CreateBudgetPayloadSchema validation failed:",
            parsedPayload.error.flatten().fieldErrors,
          );
          console.error("[DEBUG] Payload data:", formData);
          throw new Error(budgetUiCopy.errors.invalidBudgetData);
        }

        return createBudget(parsedPayload.data);
      })();

  const parsedBudget = BudgetSchema.safeParse(response);

  if (!parsedBudget.success) {
    throw new Error(budgetUiCopy.errors.invalidBudgetResponse);
  }

  return parsedBudget.data;
}
