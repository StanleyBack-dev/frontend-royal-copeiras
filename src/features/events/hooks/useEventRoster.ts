import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  addEventRosterEntry,
  applyEventRoster,
  getEventRoster,
  sendEventRosterEmail,
  removeEventRosterEntry,
  updateEventRosterEntry,
} from "@/api/events/methods";
import type {
  AddEventRosterEntryPayload,
  ApplyEventRosterResult,
  SendEventRosterEmailPayload,
  SendEventRosterEmailResult,
  EventRosterEntry,
  UpdateEventRosterEntryPayload,
} from "@/api/events/schema";
import { getHttpErrorMessage } from "@/api/shared/http-error";
import { useToast } from "@/shared/toast/useToast";
import { eventUiCopy } from "../model/messages";
import { describeRosterApplication } from "../model/roster-apply";

const copy = eventUiCopy.detail.roster;

function applyPayload(
  entry: EventRosterEntry,
  payload: UpdateEventRosterEntryPayload,
): EventRosterEntry {
  return {
    ...entry,
    ...(payload.idBudgetItems ? { idBudgetItems: payload.idBudgetItems } : {}),
    ...(payload.status ? { status: payload.status } : {}),
    ...(payload.isReserve !== undefined
      ? { isReserve: payload.isReserve }
      : {}),
    ...(payload.notes !== undefined
      ? { notes: payload.notes.trim() || null }
      : {}),
  };
}

/**
 * The pre-event roster of one event. Every change is saved right away (apart
 * from the page's save button) and shown before the answer arrives: a failed
 * save puts the entry back as it was. Changes to one entry run one after the
 * other, so a fast second click never races the first.
 */
export function useEventRoster(idEvents: string | undefined) {
  const { showError, showSuccess } = useToast();
  const [entries, setEntries] = useState<EventRosterEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [busyEntryIds, setBusyEntryIds] = useState<Set<string>>(new Set());
  const [reloadKey, setReloadKey] = useState(0);
  const queues = useRef(new Map<string, Promise<void>>());

  useEffect(() => {
    if (!idEvents) return;

    let active = true;
    setLoading(true);
    setLoadError(null);
    getEventRoster(idEvents)
      .then((roster) => {
        if (active) setEntries(roster.entries);
      })
      .catch((error: unknown) => {
        if (!active) return;
        setEntries([]);
        setLoadError(getHttpErrorMessage(error, copy.loadError));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [idEvents, reloadKey]);

  const reload = useCallback(() => setReloadKey((key) => key + 1), []);

  const markBusy = useCallback((idEntry: string, busy: boolean) => {
    setBusyEntryIds((current) => {
      const next = new Set(current);
      if (busy) next.add(idEntry);
      else next.delete(idEntry);
      return next;
    });
  }, []);

  /** Runs `task` after the pending changes of the same entry. */
  const enqueue = useCallback(
    (idEntry: string, task: () => Promise<void>) => {
      const previous = queues.current.get(idEntry) ?? Promise.resolve();
      const next = previous.then(task, task);
      queues.current.set(idEntry, next);
      markBusy(idEntry, true);
      void next.finally(() => {
        if (queues.current.get(idEntry) === next) {
          queues.current.delete(idEntry);
          markBusy(idEntry, false);
        }
      });
      return next;
    },
    [markBusy],
  );

  const addEntry = useCallback(
    async (payload: AddEventRosterEntryPayload): Promise<boolean> => {
      if (!idEvents) return false;
      setAdding(true);
      try {
        const created = await addEventRosterEntry(idEvents, payload);
        setEntries((current) => [...current, created]);
        showSuccess(copy.added);
        return true;
      } catch (error) {
        showError(copy.saveError, getHttpErrorMessage(error, copy.saveError));
        return false;
      } finally {
        setAdding(false);
      }
    },
    [idEvents, showError, showSuccess],
  );

  const updateEntry = useCallback(
    (idEntry: string, payload: UpdateEventRosterEntryPayload) => {
      let previous: EventRosterEntry | undefined;
      setEntries((current) =>
        current.map((entry) => {
          if (entry.idEventRosterEntries !== idEntry) return entry;
          previous = entry;
          return applyPayload(entry, payload);
        }),
      );

      return enqueue(idEntry, async () => {
        try {
          const updated = await updateEventRosterEntry(idEntry, payload);
          setEntries((current) =>
            current.map((entry) =>
              entry.idEventRosterEntries === idEntry ? updated : entry,
            ),
          );
        } catch (error) {
          if (previous) {
            const restored = previous;
            setEntries((current) =>
              current.map((entry) =>
                entry.idEventRosterEntries === idEntry ? restored : entry,
              ),
            );
          }
          showError(copy.saveError, getHttpErrorMessage(error, copy.saveError));
        }
      });
    },
    [enqueue, showError],
  );

  const removeEntry = useCallback(
    (idEntry: string) =>
      enqueue(idEntry, async () => {
        try {
          await removeEventRosterEntry(idEntry);
          setEntries((current) =>
            current.filter((entry) => entry.idEventRosterEntries !== idEntry),
          );
          showSuccess(copy.removed);
        } catch (error) {
          showError(copy.saveError, getHttpErrorMessage(error, copy.saveError));
        }
      }),
    [enqueue, showError, showSuccess],
  );

  const [applying, setApplying] = useState(false);

  /** Puts the confirmed holders into the empty slots; null when it failed. */
  const applyToEvent =
    useCallback(async (): Promise<ApplyEventRosterResult | null> => {
      if (!idEvents) return null;
      setApplying(true);
      try {
        const result = await applyEventRoster(idEvents);
        showSuccess(copy.apply.done, describeRosterApplication(result));
        return result;
      } catch (error) {
        showError(
          copy.apply.failed,
          getHttpErrorMessage(error, copy.apply.failed),
        );
        return null;
      } finally {
        setApplying(false);
      }
    }, [idEvents, showError, showSuccess]);

  const [sendingEmail, setSendingEmail] = useState(false);

  /** E-mails the list; null when it failed (the error toast is shown). */
  const sendEmail = useCallback(
    async (
      payload: SendEventRosterEmailPayload,
    ): Promise<SendEventRosterEmailResult | null> => {
      if (!idEvents) return null;
      setSendingEmail(true);
      try {
        return await sendEventRosterEmail(idEvents, payload);
      } catch (error) {
        showError(
          copy.share.emailFailed,
          getHttpErrorMessage(error, copy.share.emailFailed),
        );
        return null;
      } finally {
        setSendingEmail(false);
      }
    },
    [idEvents, showError],
  );

  return useMemo(
    () => ({
      entries,
      loading,
      loadError,
      reload,
      adding,
      busyEntryIds,
      addEntry,
      updateEntry,
      removeEntry,
      applying,
      applyToEvent,
      sendingEmail,
      sendEmail,
    }),
    [
      entries,
      loading,
      loadError,
      reload,
      adding,
      busyEntryIds,
      addEntry,
      updateEntry,
      removeEntry,
      applying,
      applyToEvent,
      sendingEmail,
      sendEmail,
    ],
  );
}

export type EventRosterState = ReturnType<typeof useEventRoster>;
