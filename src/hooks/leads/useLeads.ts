import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { leadRoutePaths } from "../../router/navigation/paths";
import type { CreateLeadPayload, Lead } from "../../api/leads/schema";
import type { PaginationMeta } from "../../api/shared/contracts";
import { getHttpErrorMessage } from "../../api/shared/http-error";
import {
  fetchLeadById,
  fetchLeads,
  saveLead,
  type LeadListQueryParams,
} from "../../features/leads/services/lead.service";
import { leadUiCopy } from "../../features/leads/model/messages";
import { useToast } from "../../shared/toast/useToast";

interface LeadFilters {
  status: string;
  idLeads: string;
}

export interface UseLeadsResult {
  leads: Lead[];
  loading: boolean;
  saving: boolean;
  error: string | null;
  pagination: PaginationMeta;
  filters: LeadFilters;
  load: (params?: LeadListQueryParams) => Promise<void>;
  ensureLeadLoaded: (id: string) => Promise<void>;
  setPage: (page: number) => Promise<void>;
  setLimit: (limit: number) => Promise<void>;
  setFilters: (filters: Partial<LeadFilters>) => Promise<void>;
  clearFilters: () => Promise<void>;
  nextPage: () => Promise<void>;
  prevPage: () => Promise<void>;
  /** Whether it was saved (a failure is already told to the person). */
  save: (
    formData: CreateLeadPayload,
    editing?: Lead | null,
  ) => Promise<boolean>;
  setLeads: React.Dispatch<React.SetStateAction<Lead[]>>;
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

function readFilters(searchParams: URLSearchParams): LeadFilters {
  return {
    status: searchParams.get("status") || "",
    idLeads: searchParams.get("idLeads") || "",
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

export function useLeads(): UseLeadsResult {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  // The list provider also wraps the create/edit form routes, but those URLs
  // drop the `?page`/`?limit` query string. Without a guard the list would
  // silently reload page 1 at the default limit whenever a form opens,
  // evicting any row beyond the first page from `leads` — so the edit form,
  // which reads its record from that array, would render blank. Off the list
  // route we still fetch once (a deep link / refresh straight onto a form),
  // but never again, so an already-loaded list is preserved.
  const isListRoute = location.pathname === leadRoutePaths.list;
  const hasFetchedRef = useRef(false);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] =
    useState<PaginationMeta>(EMPTY_PAGINATION);
  const paginationRef = useRef<PaginationMeta>(EMPTY_PAGINATION);
  const latestRequestRef = useRef(0);
  const prefetchInFlightRef = useRef<Set<string>>(new Set());
  const leadsRef = useRef<Lead[]>([]);
  const ensureInFlightRef = useRef<Set<string>>(new Set());
  const { showError, showSuccess } = useToast();

  useEffect(() => {
    paginationRef.current = pagination;
  }, [pagination]);

  useEffect(() => {
    leadsRef.current = leads;
  }, [leads]);

  const load = useCallback(
    async (params: LeadListQueryParams = {}) => {
      const request = ++latestRequestRef.current;
      setLoading(true);
      setError(null);

      const requestedPage = params.page ?? paginationRef.current.currentPage;
      const requestedLimit = params.limit ?? paginationRef.current.limit;

      try {
        const data = await fetchLeads({
          page: requestedPage,
          limit: requestedLimit,
          status: params.status,
          idLeads: params.idLeads,
        });
        if (request !== latestRequestRef.current) return;
        setLeads(data.items);
        setPagination(data.pagination);
      } catch (err) {
        if (request !== latestRequestRef.current) return;
        const message = getHttpErrorMessage(
          err,
          leadUiCopy.errors.loadLeadsFallback,
        );
        setError(message);
        showError(leadUiCopy.errors.loadLeadsFallback, message);
      } finally {
        if (request === latestRequestRef.current) setLoading(false);
      }
    },
    [showError],
  );

  // Guarantees a specific lead is present in `leads` even when it falls outside
  // the current list page/filter — the edit form derives its values from this
  // array, so without this a direct visit to /leads/:id/edit renders blank.
  const ensureLeadLoaded = useCallback(
    async (id: string) => {
      if (!id || leadsRef.current.some((lead) => lead.idLeads === id)) {
        return;
      }

      if (ensureInFlightRef.current.has(id)) {
        return;
      }

      ensureInFlightRef.current.add(id);
      setLoading(true);
      setError(null);

      try {
        const lead = await fetchLeadById(id);
        if (lead) {
          setLeads((current) =>
            current.some((existing) => existing.idLeads === lead.idLeads)
              ? current
              : [lead, ...current],
          );
        }
      } catch (err) {
        const message = getHttpErrorMessage(
          err,
          leadUiCopy.errors.loadLeadsFallback,
        );
        setError(message);
        showError(leadUiCopy.errors.loadLeadsFallback, message);
      } finally {
        ensureInFlightRef.current.delete(id);
        setLoading(false);
      }
    },
    [showError],
  );

  const currentPage = toPositiveInt(searchParams.get("page"), 1);
  const currentLimit = toPositiveInt(searchParams.get("limit"), DEFAULT_LIMIT);
  const filters = useMemo(() => readFilters(searchParams), [searchParams]);

  useEffect(() => {
    if (!isListRoute && hasFetchedRef.current) {
      return;
    }

    hasFetchedRef.current = true;
    void load({
      page: currentPage,
      limit: currentLimit,
      ...filters,
    });
  }, [isListRoute, currentPage, currentLimit, filters, load]);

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

    void fetchLeads({
      page: nextPageNumber,
      limit: pagination.limit,
      ...filters,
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
  }, [
    filters,
    pagination.currentPage,
    pagination.hasNextPage,
    pagination.limit,
  ]);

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
    async (nextFilters: Partial<LeadFilters>) => {
      setSearchParams((previous) => {
        const next = new URLSearchParams(previous);
        const merged = {
          ...readFilters(previous),
          ...nextFilters,
        };

        next.set("page", "1");
        next.set("limit", String(currentLimit));
        applyOptionalSearchParam(next, "status", merged.status);
        applyOptionalSearchParam(next, "idLeads", merged.idLeads);
        return next;
      });
    },
    [currentLimit, setSearchParams],
  );

  const clearFilters = useCallback(async () => {
    await setFilters({ status: "", idLeads: "" });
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
    async (formData: CreateLeadPayload, editing?: Lead | null) => {
      setSaving(true);
      setError(null);

      try {
        await saveLead({ formData, editing });
        showSuccess(
          editing
            ? leadUiCopy.success.updateLead
            : leadUiCopy.success.createLead,
        );
        await load({
          page: pagination.currentPage,
          limit: pagination.limit,
          ...filters,
        });
        return true;
      } catch (err) {
        const message = getHttpErrorMessage(
          err,
          leadUiCopy.errors.saveLeadFallback,
        );
        setError(message);
        showError(leadUiCopy.errors.saveLeadFallback, message);
        return false;
      } finally {
        setSaving(false);
      }
    },
    [
      filters,
      load,
      pagination.currentPage,
      pagination.limit,
      showError,
      showSuccess,
    ],
  );

  return {
    leads,
    loading,
    saving,
    error,
    pagination,
    filters,
    load,
    ensureLeadLoaded,
    setPage,
    setLimit,
    setFilters,
    clearFilters,
    nextPage,
    prevPage,
    save,
    setLeads,
  };
}
