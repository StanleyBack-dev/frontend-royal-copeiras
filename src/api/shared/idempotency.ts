const STORAGE_PREFIX = "royal:idempotency:";

// Long enough to cover a retry after a timeout (the server holds a running
// request for up to 5.5 min), short enough that a later, deliberate new
// request never reuses the key of an old one.
const KEY_MAX_AGE_MS = 10 * 60 * 1000;

const RETRIABLE_CLIENT_ERRORS = [401, 408, 409, 425, 429];

interface StoredKey {
  key: string;
  createdAt: number;
}

const memoryKeys = new Map<string, StoredKey>();
const inFlight = new Map<string, Promise<unknown>>();

function generateKey(): string {
  if (typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }

  // randomUUID only exists in secure contexts (https or localhost).
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}

function readStoredKey(operation: string): StoredKey | undefined {
  try {
    const raw = sessionStorage.getItem(STORAGE_PREFIX + operation);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoredKey>;
      if (
        typeof parsed.key === "string" &&
        typeof parsed.createdAt === "number"
      )
        return { key: parsed.key, createdAt: parsed.createdAt };
    }
  } catch {
    // storage unavailable or corrupted: the in-memory copy still applies
  }

  return memoryKeys.get(operation);
}

function getOrCreateKey(operation: string): string {
  const stored = readStoredKey(operation);
  if (stored && Date.now() - stored.createdAt < KEY_MAX_AGE_MS) {
    return stored.key;
  }

  const created = { key: generateKey(), createdAt: Date.now() };
  memoryKeys.set(operation, created);
  try {
    sessionStorage.setItem(STORAGE_PREFIX + operation, JSON.stringify(created));
  } catch {
    // kept in memory only
  }

  return created.key;
}

function releaseKey(operation: string): void {
  memoryKeys.delete(operation);
  try {
    sessionStorage.removeItem(STORAGE_PREFIX + operation);
  } catch {
    // nothing was stored
  }
}

/** True when the server refused the request for good, so nothing is running. */
function isDefinitiveRefusal(error: unknown): boolean {
  const status = (error as { response?: { status?: number } } | undefined)
    ?.response?.status;

  return (
    typeof status === "number" &&
    status >= 400 &&
    status < 500 &&
    !RETRIABLE_CLIENT_ERRORS.includes(status)
  );
}

/**
 * One key per user intent: it is reused while the outcome is unknown (timeout,
 * network failure, 5xx, page reload) and dropped once the outcome is final.
 */
export function withIdempotencyKey<T>(
  operation: string,
  send: (headers: { "Idempotency-Key": string }) => PromiseLike<T>,
): Promise<T> {
  const running = inFlight.get(operation);
  if (running) {
    return running as Promise<T>;
  }

  const request = (async () => {
    try {
      const result = await send({
        "Idempotency-Key": getOrCreateKey(operation),
      });
      releaseKey(operation);
      return result;
    } catch (error) {
      if (isDefinitiveRefusal(error)) {
        releaseKey(operation);
      }
      throw error;
    } finally {
      inFlight.delete(operation);
    }
  })();

  inFlight.set(operation, request);
  return request;
}
