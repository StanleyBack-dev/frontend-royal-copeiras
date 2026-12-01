import { useCallback, useEffect, useRef, useState } from "react";
import type { PaginationMeta } from "../../api/shared/contracts";
import type { CustomerListQueryParams } from "../../api/customers/methods/get";
import { RECORD_FILTER_PARAM } from "../list/useRecordFilter";
import { getHttpErrorMessage } from "../../api/shared/http-error";
import { useLocation, useSearchParams } from "react-router-dom";
import { customerRoutePaths } from "../../router/navigation/paths";
import {
  type Customer,
  type CreateCustomerPayload,
} from "../../api/customers/schema";
import {
  fetchCustomers,
  saveCustomer,
} from "../../features/customers/services/customer.service";
import { customerUiCopy } from "../../features/customers/model/messages";
import { useToast } from "../../shared/toast/useToast";

export interface UseCustomersResult {
  customers: Customer[];
  loading: boolean;
  saving: boolean;
  error: string | null;
  pagination: PaginationMeta;
  load: (params?: CustomerListQueryParams) => Promise<void>;
  setPage: (page: number) => Promise<void>;
  setLimit: (limit: number) => Promise<void>;
  nextPage: () => Promise<void>;
  prevPage: () => Promise<void>;
  /** Whether it was saved (a failure is already told to the person). */
  save: (
    formData: CreateCustomerPayload,
    editing?: Customer | null,
  ) => Promise<boolean>;
  setCustomers: React.Dispatch<React.SetStateAction<Customer[]>>;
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

export function useCustomers(): UseCustomersResult {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  // The list provider also wraps the create/edit form routes, which drop the
  // `?page`/`?limit` query string. Without a guard the list would reload page 1
  // at the default limit whenever a form opens, evicting rows beyond the first
  // page from `customers` — leaving the edit form, which reads its record from
  // that array, blank. Off the list route we still fetch once (a deep link /
  // refresh straight onto a form), but never again.
  const isListRoute = location.pathname === customerRoutePaths.list;
  const hasFetchedRef = useRef(false);
  const [customers, setCustomers] = useState<Customer[]>([]);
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
    async (params: CustomerListQueryParams = {}) => {
      const request = ++latestRequestRef.current;
      setLoading(true);
      setError(null);

      const requestedPage = params.page ?? paginationRef.current.currentPage;
      const requestedLimit = params.limit ?? paginationRef.current.limit;

      try {
        const data = await fetchCustomers({
          page: requestedPage,
          limit: requestedLimit,
          idCustomers: params.idCustomers,
        });
        if (request !== latestRequestRef.current) return;
        setCustomers(data.items);
        setPagination(data.pagination);
      } catch (err) {
        if (request !== latestRequestRef.current) return;
        const message = getHttpErrorMessage(
          err,
          customerUiCopy.errors.loadCustomersFallback,
        );
        setError(message);
        showError(customerUiCopy.errors.loadCustomersFallback, message);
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
      idCustomers: currentRecord,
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

    void fetchCustomers({
      page: nextPageNumber,
      limit: pagination.limit,
      idCustomers: currentRecord,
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
    async (formData: CreateCustomerPayload, editing?: Customer | null) => {
      setSaving(true);
      setError(null);
      try {
        await saveCustomer({ formData, editing });
        showSuccess(
          editing
            ? customerUiCopy.success.updateCustomer
            : customerUiCopy.success.createCustomer,
        );
        await load({
          page: pagination.currentPage,
          limit: pagination.limit,
          idCustomers: currentRecord,
        });
        return true;
      } catch (err) {
        const message = getHttpErrorMessage(
          err,
          customerUiCopy.errors.saveCustomerFallback,
        );
        setError(message);
        showError(customerUiCopy.errors.saveCustomerFallback, message);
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
    customers,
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
    setCustomers,
  };
}
