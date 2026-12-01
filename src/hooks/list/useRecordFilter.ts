import { useCallback } from "react";
import { useSearchParams } from "react-router-dom";

/** The address parameter of a list filtered by one record. */
export const RECORD_FILTER_PARAM = "id";

/** The record a list is filtered by (kept in the address). */
export function useRecordFilter() {
  const [searchParams, setSearchParams] = useSearchParams();
  const recordId = searchParams.get(RECORD_FILTER_PARAM);

  const setRecordId = useCallback(
    (id: string | null) => {
      setSearchParams((previous) => {
        const next = new URLSearchParams(previous);
        if (id) {
          next.set(RECORD_FILTER_PARAM, id);
        } else {
          next.delete(RECORD_FILTER_PARAM);
        }
        next.delete("page");
        return next;
      });
    },
    [setSearchParams],
  );

  return { recordId, setRecordId };
}
