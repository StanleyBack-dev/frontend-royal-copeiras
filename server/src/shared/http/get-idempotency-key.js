export function getIdempotencyKey(req) {
  const value = req.headers["idempotency-key"];

  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}
