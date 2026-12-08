import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { budgetRoutePaths } from "../../router/navigation/paths";
import type { Lead } from "../../api/leads/schema";
import type { Budget, CreateBudgetPayload } from "../../api/budgets/schema";
import type { PaginationMeta } from "../../api/shared/contracts";
import { getHttpErrorMessage } from "../../api/shared/http-error";
import {
  fetchBudgetLeadOptions,
  fetchBudgets,
  saveBudget,
  type BudgetListQueryParams,
} from "../../features/budgets/services/budget.service";
import { OPEN_BUDGET_STATUSES } from "../../features/budgets/model/status";
import { getListStatus } from "../../shared/lists/status-filter";
import { budgetUiCopy } from "../../features/budgets/model/messages";
import { useToast } from "../../shared/toast/useToast";

interface BudgetFilters {
  status: string;
  idBudgets: string;
  idLeads: string;
  idContracts: string;
}

export interface UseBudgetsResult {
  budgets: Budget[];
  leads: Lead[];
  loading: boolean;
  saving: boolean;
  error: string | null;
  pagination: PaginationMeta;
  filters: BudgetFilters;
  load: (params?: BudgetListQueryParams) => Promise<void>;
  setPage: (page: number) => Promise<void>;
  setLimit: (limit: number) => Promise<void>;
  setFilters: (filters: Partial<BudgetFilters>) => Promise<void>;
  clearFilters: () => Promise<void>;
  nextPage: () => Promise<void>;
  prevPage: () => Promise<void>;
  save: (
    formData: CreateBudgetPayload,
    editing?: Budget | null,
  ) => Promise<Budget | null>;
  setBudgets: React.Dispatch<React.SetStateAction<Budget[]>>;
}

const DEFAULT_LIMIT = 10;

const EMPTY_PAGINATION: PaginationMeta = {
  total: 0,
  currentPage: 1,
  limit: DEFAULT_LIMIT,
  totalPages: 0,
  hasNextPage: false,
};

function toPositiveInt(value: string | null, fallback: number) {
  const parsed = Number.parseInt(value ?? "", 10);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return fallback;
  }

  return parsed;
}

function readFilters(searchParams: URLSearchParams): BudgetFilters {
  return {
    status: searchParams.get("status") || "",
    idBudgets: searchParams.get("idBudgets") || "",
    idLeads: searchParams.get("idLeads") || "",
    idContracts: searchParams.get("idContracts") || "",
  };
}

function applyOptionalSearchParam(
  params: URLSearchParams,
  key: string,
  value?: string,
) {
  if (value) {
    params.set(key, value);
    return;
  }

  params.delete(key);
}

export function useBudgets(): UseBudgetsResult {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  // The list provider also wraps the create/edit form routes, which drop the
  // `?page`/`?limit` query string. Without a guard the list would reload page 1
  // at the default limit whenever a form opens, evicting rows beyond the first
  // page from `budgets` — leaving the edit form, which reads its record from
  // that array, blank (the by-id fallback fetch would still fire, but this
  // avoids the needless reload and flash). Off the list route we still fetch
  // once (a deep link / refresh straight onto a form), but never again.
  const isListRoute = location.pathname === budgetRoutePaths.list;
  const hasFetchedRef = useRef(false);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] =
    useState<PaginationMeta>(EMPTY_PAGINATION);
  const paginationRef = useRef<PaginationMeta>(EMPTY_PAGINATION);
  const latestRequestRef = useRef(0);
  const prefetchInFlightRef = useRef<Set<string>>(new Set());
  const { showError, showSuccess } = useToast();

  useEffect(() => {
    paginationRef.current = pagination;
  }, [pagination]);

  const loadLeadOptions = useCallback(async () => {
    try {
      const result = await fetchBudgetLeadOptions();
      setLeads(result);
    } catch (err) {
      const message = getHttpErrorMessage(
        err,
        budgetUiCopy.errors.loadLeadsFallback,
      );
      showError(budgetUiCopy.errors.loadLeadsFallback, message);
    }
  }, [showError]);

  const load = useCallback(
    async (params: BudgetListQueryParams = {}) => {
      const request = ++latestRequestRef.current;
      setLoading(true);
      setError(null);

      const requestedPage = params.page ?? paginationRef.current.currentPage;
      const requestedLimit = params.limit ?? paginationRef.current.limit;

      try {
        const data = await fetchBudgets({
          page: requestedPage,
          limit: requestedLimit,
          status: params.status,
          idBudgets: params.idBudgets,
          idLeads: params.idLeads,
          idContracts: params.idContracts,
        });
        if (request !== latestRequestRef.current) return;
        setBudgets(data.items);
        setPagination(data.pagination);
      } catch (err) {
        if (request !== latestRequestRef.current) return;
        const message = getHttpErrorMessage(
          err,
          budgetUiCopy.errors.loadBudgetsFallback,
        );
        setError(message);
        showError(budgetUiCopy.errors.loadBudgetsFallback, message);
      } finally {
        if (request === latestRequestRef.current) setLoading(false);
      }
    },
    [showError],
  );

  const currentPage = toPositiveInt(searchParams.get("page"), 1);
  const currentLimit = toPositiveInt(searchParams.get("limit"), DEFAULT_LIMIT);
  const filters = useMemo(() => readFilters(searchParams), [searchParams]);
  // What the list asks for: only the open ones unless something is chosen.
  const query = useMemo(
    () => ({
      ...filters,
      status: getListStatus(filters, OPEN_BUDGET_STATUSES),
    }),
    [filters],
  );

  useEffect(() => {
    if (!isListRoute && hasFetchedRef.current) {
      return;
    }

    hasFetchedRef.current = true;
    void load({
      page: currentPage,
      limit: currentLimit,
      ...query,
    });
  }, [isListRoute, currentPage, currentLimit, query, load]);

  useEffect(() => {
    void loadLeadOptions();
  }, [loadLeadOptions]);

  useEffect(() => {
    if (!pagination.hasNextPage) {
      return;
    }

    const nextPageNumber = pagination.currentPage + 1;
    const key = `${nextPageNumber}:${pagination.limit}`;

    if (prefetchInFlightRef.current.has(key)) {
      return;
    }

    const inFlightPrefetches = prefetchInFlightRef.current;
    inFlightPrefetches.add(key);
    let isActive = true;

    void fetchBudgets({
      page: nextPageNumber,
      limit: pagination.limit,
      ...query,
    })
      .catch(() => {
        // Best effort prefetch.
      })
      .finally(() => {
        if (isActive) {
          inFlightPrefetches.delete(key);
        }
      });

    return () => {
      isActive = false;
      inFlightPrefetches.delete(key);
    };
  }, [query, pagination.currentPage, pagination.hasNextPage, pagination.limit]);

  useEffect(() => {
    const inFlightPrefetches = prefetchInFlightRef.current;
    return () => {
      inFlightPrefetches.clear();
    };
  }, []);

  const setPage = useCallback(
    async (page: number) => {
      const safePage = Math.max(1, page);
      setSearchParams((previous) => {
        const next = new URLSearchParams(previous);
        next.set("page", String(safePage));
        next.set("limit", String(currentLimit));
        return next;
      });
    },
    [currentLimit, setSearchParams],
  );

  const setLimit = useCallback(
    async (limit: number) => {
      const safeLimit = Math.max(1, limit);
      setSearchParams((previous) => {
        const next = new URLSearchParams(previous);
        next.set("page", "1");
        next.set("limit", String(safeLimit));
        return next;
      });
    },
    [setSearchParams],
  );

  const setFilters = useCallback(
    async (nextFilters: Partial<BudgetFilters>) => {
      setSearchParams((previous) => {
        const next = new URLSearchParams(previous);
        const merged = {
          ...readFilters(previous),
          ...nextFilters,
        };

        next.set("page", "1");
        next.set("limit", String(currentLimit));
        applyOptionalSearchParam(next, "status", merged.status);
        applyOptionalSearchParam(next, "idBudgets", merged.idBudgets);
        applyOptionalSearchParam(next, "idLeads", merged.idLeads);
        applyOptionalSearchParam(next, "idContracts", merged.idContracts);
        return next;
      });
    },
    [currentLimit, setSearchParams],
  );

  const clearFilters = useCallback(async () => {
    await setFilters({
      status: "",
      idBudgets: "",
      idLeads: "",
      idContracts: "",
    });
  }, [setFilters]);

  const nextPage = useCallback(async () => {
    if (!pagination.hasNextPage) {
      return;
    }

    await setPage(pagination.currentPage + 1);
  }, [pagination.currentPage, pagination.hasNextPage, setPage]);

  const prevPage = useCallback(async () => {
    if (pagination.currentPage <= 1) {
      return;
    }

    await setPage(pagination.currentPage - 1);
  }, [pagination.currentPage, setPage]);

  const save = useCallback(
    async (formData: CreateBudgetPayload, editing?: Budget | null) => {
      setSaving(true);
      setError(null);

      try {
        const savedBudget = await saveBudget({ formData, editing });
        showSuccess(
          editing
            ? budgetUiCopy.success.updateBudget
            : budgetUiCopy.success.createBudget,
        );
        await load({
          page: pagination.currentPage,
          limit: pagination.limit,
          ...query,
        });
        return savedBudget;
      } catch (err) {
        const message = getHttpErrorMessage(
          err,
          budgetUiCopy.errors.saveBudgetFallback,
        );
        setError(message);
        showError(budgetUiCopy.errors.saveBudgetFallback, message);
        return null;
      } finally {
        setSaving(false);
      }
    },
    [
      query,
      load,
      pagination.currentPage,
      pagination.limit,
      showError,
      showSuccess,
    ],
  );

  return {
    budgets,
    leads,
    loading,
    saving,
    error,
    pagination,
    filters,
    load,
    setPage,
    setLimit,
    setFilters,
    clearFilters,
    nextPage,
    prevPage,
    save,
    setBudgets,
  };
}
