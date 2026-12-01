import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { supplyRoutePaths } from "../../router/navigation/paths";
import type { PaginationMeta } from "../../api/shared/contracts";
import type { SupplyListQueryParams } from "../../api/supplies/methods/get";
import { RECORD_FILTER_PARAM } from "../list/useRecordFilter";
import { getHttpErrorMessage } from "../../api/shared/http-error";
import {
  type CreateSupplyPayload,
  type Supply,
} from "../../api/supplies/schema";
import {
  fetchSupplies,
  saveSupply,
} from "../../features/supplies/services/supply.service";
import { supplyUiCopy } from "../../features/supplies/model/messages";
import { useToast } from "../../shared/toast/useToast";

export interface UseSuppliesResult {
  supplies: Supply[];
  loading: boolean;
  saving: boolean;
  error: string | null;
  pagination: PaginationMeta;
  load: (params?: SupplyListQueryParams) => Promise<void>;
  setPage: (page: number) => Promise<void>;
  setLimit: (limit: number) => Promise<void>;
  nextPage: () => Promise<void>;
  prevPage: () => Promise<void>;
  /** Whether it was saved (a failure is already told to the person). */
  save: (
    formData: CreateSupplyPayload,
    editing?: Supply | null,
  ) => Promise<boolean>;
  setSupplies: React.Dispatch<React.SetStateAction<Supply[]>>;
}

const DEFAULT_LIMIT = 10;

const EMPTY_PAGINATION: PaginationMeta = {
  total: 0,
  currentPage: 1,
  limit: DEFAULT_LIMIT,
  totalPages: 0,
  hasNextPage: false,
};

function toPositiveInt(value: string | null, fallback: number): number {
  const parsed = Number.parseInt(value ?? "", 10);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return fallback;
  }

  return parsed;
}

export function useSupplies(): UseSuppliesResult {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  // The list provider also wraps the create/edit form routes, which drop the
  // `?page`/`?limit` query string. Without a guard the list would reload page 1
  // at the default limit whenever a form opens, evicting rows beyond the first
  // page from `supplies` — leaving the edit form, which reads its record from
  // that array, blank. Off the list route we still fetch once (a deep link /
  // refresh straight onto a form), but never again.
  const isListRoute = location.pathname === supplyRoutePaths.list;
  const hasFetchedRef = useRef(false);
  const [supplies, setSupplies] = useState<Supply[]>([]);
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

  const load = useCallback(
    async (params: SupplyListQueryParams = {}) => {
      const request = ++latestRequestRef.current;
      setLoading(true);
      setError(null);

      const requestedPage = params.page ?? paginationRef.current.currentPage;
      const requestedLimit = params.limit ?? paginationRef.current.limit;

      try {
        const data = await fetchSupplies({
          page: requestedPage,
          limit: requestedLimit,
          idSupplies: params.idSupplies,
        });
        if (request !== latestRequestRef.current) return;
        setSupplies(data.items);
        setPagination(data.pagination);
      } catch (err) {
        if (request !== latestRequestRef.current) return;
        const message = getHttpErrorMessage(
          err,
          supplyUiCopy.errors.loadSuppliesFallback,
        );
        setError(message);
        showError(supplyUiCopy.errors.loadSuppliesFallback, message);
      } finally {
        if (request === latestRequestRef.current) setLoading(false);
      }
    },
    [showError],
  );

  const currentPage = toPositiveInt(searchParams.get("page"), 1);
  const currentLimit = toPositiveInt(searchParams.get("limit"), DEFAULT_LIMIT);
  const currentRecord = searchParams.get(RECORD_FILTER_PARAM) || undefined;

  useEffect(() => {
    if (!isListRoute && hasFetchedRef.current) {
      return;
    }

    hasFetchedRef.current = true;
    void load({
      page: currentPage,
      limit: currentLimit,
      idSupplies: currentRecord,
    });
  }, [isListRoute, currentPage, currentLimit, currentRecord, load]);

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

    void fetchSupplies({
      page: nextPageNumber,
      limit: pagination.limit,
      idSupplies: currentRecord,
    })
      .catch(() => {
        // Prefetch is best-effort and must not impact visible flow.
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
    currentRecord,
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
    async (formData: CreateSupplyPayload, editing?: Supply | null) => {
      setSaving(true);
      setError(null);

      try {
        await saveSupply({ formData, editing });
        showSuccess(
          editing
            ? supplyUiCopy.success.updateSupply
            : supplyUiCopy.success.createSupply,
        );
        await load({
          page: pagination.currentPage,
          limit: pagination.limit,
          idSupplies: currentRecord,
        });
        return true;
      } catch (err) {
        const message = getHttpErrorMessage(
          err,
          supplyUiCopy.errors.saveSupplyFallback,
        );
        setError(message);
        showError(supplyUiCopy.errors.saveSupplyFallback, message);
        return false;
      } finally {
        setSaving(false);
      }
    },
    [
      currentRecord,
      load,
      showError,
      showSuccess,
      pagination.currentPage,
      pagination.limit,
    ],
  );

  return {
    supplies,
    loading,
    saving,
    error,
    pagination,
    load,
    setPage,
    setLimit,
    nextPage,
    prevPage,
    save,
    setSupplies,
  };
}
